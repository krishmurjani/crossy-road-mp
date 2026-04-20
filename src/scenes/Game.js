import * as Phaser from 'phaser'

export default class Game extends Phaser.Scene {
  constructor() { super('Game') }

  create() {
    const { width, height } = this.scale

    this.add.rectangle(0, 0, width, height, 0x3a7d44).setOrigin(0)

    this.add.text(width / 2, height / 2, '[Game - coming soon]', {
      fontSize: '20px', color: '#fff', fontFamily: 'monospace'
    }).setOrigin(0.5)

    this.input.on('pointerdown', () => this.scene.start('GameOver', { score: 0 }))
  }
}
