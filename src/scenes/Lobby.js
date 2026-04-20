import * as Phaser from 'phaser'

export default class Lobby extends Phaser.Scene {
  constructor() { super('Lobby') }

  create(data) {
    const { width, height } = this.scale
    const mode = data?.mode || 'create'

    this.add.rectangle(0, 0, width, height, 0x1a1a2e).setOrigin(0)

    this.add.text(width / 2, height * 0.15, mode === 'create' ? 'CREATE ROOM' : 'JOIN ROOM', {
      fontSize: '28px', color: '#ffe135', fontFamily: 'monospace'
    }).setOrigin(0.5)

    this.add.text(width / 2, height * 0.5, '[Lobby - coming soon]', {
      fontSize: '18px', color: '#888', fontFamily: 'monospace'
    }).setOrigin(0.5)

    const back = this.add.text(width / 2, height * 0.85, '[ BACK ]', {
      fontSize: '20px', color: '#ffffff', fontFamily: 'monospace',
      backgroundColor: '#333', padding: { x: 16, y: 8 }
    }).setOrigin(0.5).setInteractive({ useHandCursor: true })

    back.on('pointerdown', () => this.scene.start('MainMenu'))
  }
}
