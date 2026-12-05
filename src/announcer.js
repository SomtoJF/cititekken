export const fightAnnouncement = "/shared/fight.opus";

export class Announcer {
  context = null;
  downloads = new Map();
  buffers = new Map();
  playback = null;

  unlock() {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;
    try {
      this.context ??= new AudioContext();
      if (this.context.state !== "running") this.context.resume().catch(() => {});
    } catch {
      // Sound is optional if the browser cannot create an audio context.
    }
  }

  preload(urls) {
    for (const url of urls) {
      if (!this.downloads.has(url)) {
        this.downloads.set(url, fetch(url)
          .then((response) => response.ok ? response.arrayBuffer() : null)
          .catch(() => null));
      }
    }
  }

  getBuffer(url) {
    if (!this.buffers.has(url)) {
      this.preload([url]);
      this.buffers.set(url, this.downloads.get(url)
        .then((data) => data && this.context.decodeAudioData(data))
        .catch(() => null));
    }
    return this.buffers.get(url);
  }

  enqueue(urls) {
    if (!this.context) return;
    if (this.playback) {
      this.playback.queue.push(...urls);
      return;
    }
    const playback = { queue: [...urls], source: null };
    this.playback = playback;
    this.playNext(playback);
  }

  async playNext(playback) {
    while (this.playback === playback && playback.queue.length) {
      const buffer = await this.getBuffer(playback.queue.shift());
      if (this.playback !== playback) return;
      if (!buffer) continue;
      const source = this.context.createBufferSource();
      source.buffer = buffer;
      source.connect(this.context.destination);
      source.onended = () => {
        source.disconnect();
        playback.source = null;
        this.playNext(playback);
      };
      playback.source = source;
      source.start();
      return;
    }
    if (this.playback === playback) this.playback = null;
  }

  stop() {
    const source = this.playback?.source;
    this.playback = null;
    if (!source) return;
    source.onended = null;
    source.stop();
    source.disconnect();
  }
}
