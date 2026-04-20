import * as Phaser from 'phaser'

export default class GameOver extends Phaser.Scene {
  constructor() { super('GameOver') }

  create(data) {
    const { width, height } = this.scale
    const score = data?.score ?? 0

    this.add.rectangle(0, 0, width, height, 0x0d0d0d).setOrigin(0)

    this.add.text(width / 2, height * 0.3, 'GAME OVER', {
      fontSize: '36px', color: '#ff4444', fontFamily: 'monospace',
      stroke: '#000', strokeThickness: 4
    }).setOrigin(0.5)

    this.add.text(width / 2, height * 0.45, `Score: ${score}`, {
      fontSize: '24px', color: '#ffe135', fontFamily: 'monospace'
    }).setOrigin(0.5)

    const btn = this.add.text(width / 2, height * 0.65, '[ PLAY AGAIN ]', {
      fontSize: '22px', color: '#ffffff', fontFamily: 'monospace',
      backgroundColor: '#333', padding: { x: 16, y: 10 }
    }).setOrigin(0.5).setInteractive({ useHandCursor: true })

    btn.on('pointerdown', () => this.scene.start('MainMenu'))
  }
}
