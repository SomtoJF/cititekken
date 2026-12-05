const musicVolume = 0.3;

export class MatchMusic {
  downloads = new Map();
  buffers = new Map();
  context = null;
  enabled = false;
  playlist = null;
  request = null;
  playback = null;

  preload(tracks) {
    for (const { url } of tracks) {
      if (this.downloads.has(url)) continue;
      const download = fetch(url)
        .then((response) => response.ok ? response.arrayBuffer() : null)
        .catch(() => null);
      this.downloads.set(url, download);
    }
  }

  setOutput(context, enabled) {
    this.context = context;
    this.enabled = enabled;
    if (enabled) this.startPlayback();
    else this.stopPlayback();
  }

  play(tracks, fadeIn = 0) {
    this.stop();
    if (!tracks.length) return;
    this.preload(tracks);
    this.playlist = { tracks, index: 0, offset: 0, fadeIn, fadeOut: null };
    this.startPlayback();
  }

  fadeOut(duration, remaining = duration) {
    if (!this.playlist) return;
    const currentFade = this.playlist.fadeOut;
    if (currentFade && currentFade.remaining <= remaining) return;
    this.playlist.fadeOut = { duration, remaining };
    if (this.playback) this.scheduleFadeOut(this.playback);
  }

  advance(seconds) {
    const fade = this.playlist?.fadeOut;
    if (!fade) return;
    fade.remaining -= seconds;
    if (fade.remaining <= 0) this.stop();
  }

  stop() {
    this.stopPlayback();
    this.playlist = null;
  }

  stopPlayback() {
    this.request = null;
    if (!this.playback) return;
    const { source, gain, startedAt } = this.playback;
    this.playlist.offset += this.context.currentTime - startedAt;
    this.playback = null;
    source.onended = null;
    source.stop();
    source.disconnect();
    gain.disconnect();
  }

  getBuffer(url) {
    if (!this.buffers.has(url)) {
      const decoded = this.downloads.get(url)
        .then((data) => data && this.context.decodeAudioData(data.slice(0)))
        .catch(() => null);
      this.buffers.set(url, decoded);
    }
    return this.buffers.get(url);
  }

  async startPlayback() {
    const playlist = this.playlist;
    if (!this.enabled || !playlist || this.playback || this.request) return;
    const request = {};
    this.request = request;
    const { tracks } = playlist;
    for (let attempt = 0; attempt < tracks.length; attempt++) {
      const buffer = await this.getBuffer(tracks[playlist.index].url);
      if (this.request !== request) return;
      if (buffer?.duration) {
        this.request = null;
        this.startSource(buffer, playlist);
        return;
      }
      this.nextTrack(playlist);
    }
    this.request = null;
  }

  nextTrack(playlist) {
    playlist.index = (playlist.index + 1) % playlist.tracks.length;
    playlist.offset = 0;
  }

  startSource(buffer, playlist) {
    const context = this.context;
    const source = context.createBufferSource();
    const gain = context.createGain();
    const now = context.currentTime;
    const { fadeIn, offset, fadeOut, tracks } = playlist;
    source.buffer = buffer;
    source.loop = tracks.length === 1;
    source.connect(gain);
    gain.connect(context.destination);
    source.onended = () => {
      if (this.playback?.source !== source) return;
      this.playback = null;
      source.disconnect();
      gain.disconnect();
      if (!playlist.fadeOut) {
        playlist.fadeIn = 0;
        this.nextTrack(playlist);
        this.startPlayback();
      }
    };

    this.playback = { source, gain, startedAt: now };
    const position = source.loop ? offset % buffer.duration : Math.min(offset, buffer.duration);
    source.start(now, position);
    if (fadeOut) {
      this.scheduleFadeOut(this.playback);
    } else {
      const fadeRemaining = Math.max(0, fadeIn - offset);
      gain.gain.setValueAtTime(fadeRemaining ? musicVolume * offset / fadeIn : musicVolume, now);
      if (fadeRemaining) gain.gain.linearRampToValueAtTime(musicVolume, now + fadeRemaining);
    }
  }

  scheduleFadeOut({ source, gain }) {
    const { duration, remaining } = this.playlist.fadeOut;
    const now = this.context.currentTime;
    const fadeStart = now + Math.max(0, remaining - duration);
    gain.gain.cancelScheduledValues(now);
    gain.gain.setValueAtTime(musicVolume * Math.min(1, remaining / duration), now);
    if (fadeStart > now) gain.gain.setValueAtTime(musicVolume, fadeStart);
    gain.gain.linearRampToValueAtTime(0, now + remaining);
    source.stop(now + remaining);
  }
}
