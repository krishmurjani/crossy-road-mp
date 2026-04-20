import * as Phaser from 'phaser'

export default class MainMenu extends Phaser.Scene {
  constructor() { super('MainMenu') }

  create() {
    const { width, height } = this.scale

    this.add.rectangle(0, 0, width, height, 0x2d5a27).setOrigin(0)

    this.add.text(width / 2, height * 0.3, 'CROSSY ROAD', {
      fontSize: '36px', color: '#ffe135', fontFamily: 'monospace',
      stroke: '#000', strokeThickness: 4
    }).setOrigin(0.5)

    this.add.text(width / 2, height * 0.4, 'MULTIPLAYER', {
      fontSize: '18px', color: '#ffffff', fontFamily: 'monospace'
    }).setOrigin(0.5)

    const btnCreate = this.add.text(width / 2, height * 0.58, '[ CREATE ROOM ]', {
      fontSize: '22px', color: '#ffe135', fontFamily: 'monospace',
      backgroundColor: '#333', padding: { x: 16, y: 10 }
    }).setOrigin(0.5).setInteractive({ useHandCursor: true })

    const btnJoin = this.add.text(width / 2, height * 0.72, '[ JOIN ROOM ]', {
      fontSize: '22px', color: '#ffffff', fontFamily: 'monospace',
      backgroundColor: '#333', padding: { x: 16, y: 10 }
    }).setOrigin(0.5).setInteractive({ useHandCursor: true })

    btnCreate.on('pointerdown', () => this.scene.start('Lobby', { mode: 'create' }))
    btnJoin.on('pointerdown', () => this.scene.start('Lobby', { mode: 'join' }))
  }
}
