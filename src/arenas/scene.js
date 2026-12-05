export class Scene {
  constructor({ id, name, image, soundtracks = [] }) {
    this.id = id;
    this.name = name;
    this.image = image;
    this.soundtracks = soundtracks;
  }
}
