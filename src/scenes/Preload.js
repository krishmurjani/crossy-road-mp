import * as Phaser from 'phaser'

export default class Preload extends Phaser.Scene {
  constructor() { super('Preload') }

  create() {
    const { width, height } = this.scale
    this.add.text(width / 2, height / 2, 'Loading...', {
      fontSize: '24px', color: '#ffffff', fontFamily: 'monospace'
    }).setOrigin(0.5)

    // Sprites will be generated here in Iteration 2
    this.time.delayedCall(300, () => this.scene.start('MainMenu'))
  }
}
