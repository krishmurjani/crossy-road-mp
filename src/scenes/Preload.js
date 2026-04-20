import * as Phaser from 'phaser'
import { generateSprites } from '../assets/sprites.js'

export default class Preload extends Phaser.Scene {
  constructor() { super('Preload') }

  create() {
    const { width, height } = this.scale

    this.add.rectangle(0, 0, width, height, 0x111111).setOrigin(0)
    const label = this.add.text(width / 2, height / 2, 'Loading...', {
      fontSize: '24px', color: '#ffffff', fontFamily: '"Press Start 2P", monospace'
    }).setOrigin(0.5)

    generateSprites(this)
    label.setText('Ready!')

    this.time.delayedCall(400, () => this.scene.start('MainMenu'))
  }
}
