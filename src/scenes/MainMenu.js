import * as Phaser from 'phaser'
import { generateSprites } from '../assets/sprites.js'

export default class MainMenu extends Phaser.Scene {
  constructor() { super('MainMenu') }

  create() {
    generateSprites(this)
    const { width, height } = this.scale

    // Background gradient-ish
    this.add.rectangle(0, 0, width, height, 0x1a2e1a).setOrigin(0)
    this.add.rectangle(0, height * 0.6, width, height * 0.4, 0x111111).setOrigin(0)

    // Decorative chickens
    this.add.image(80, height * 0.28, 'chicken_yellow').setDisplaySize(56, 56).setAngle(-15)
    this.add.image(width - 80, height * 0.28, 'chicken_red').setDisplaySize(56, 56).setAngle(15)

    this.add.text(width / 2, height * 0.14, 'CROSSY ROAD', {
      fontSize: '38px', color: '#ffe135', fontFamily: '"Press Start 2P", monospace',
      stroke: '#000', strokeThickness: 6
    }).setOrigin(0.5)

    this.add.text(width / 2, height * 0.22, 'MULTIPLAYER', {
      fontSize: '20px', color: '#90caf9', fontFamily: '"Press Start 2P", monospace',
      stroke: '#000', strokeThickness: 3
    }).setOrigin(0.5)

    const btnCreate = this.add.text(width / 2, height * 0.5, '[ CREATE ROOM ]', {
      fontSize: '24px', color: '#ffe135', fontFamily: '"Press Start 2P", monospace',
      backgroundColor: '#1a3a1a', padding: { x: 18, y: 12 },
      stroke: '#000', strokeThickness: 2
    }).setOrigin(0.5).setInteractive({ useHandCursor: true })

    const btnJoin = this.add.text(width / 2, height * 0.62, '[ JOIN ROOM ]', {
      fontSize: '24px', color: '#ffffff', fontFamily: '"Press Start 2P", monospace',
      backgroundColor: '#1a1a3a', padding: { x: 18, y: 12 },
      stroke: '#000', strokeThickness: 2
    }).setOrigin(0.5).setInteractive({ useHandCursor: true })

    const btnSolo = this.add.text(width / 2, height * 0.76, '[ SOLO PLAY ]', {
      fontSize: '18px', color: '#aaa', fontFamily: '"Press Start 2P", monospace',
      backgroundColor: '#222', padding: { x: 14, y: 8 }
    }).setOrigin(0.5).setInteractive({ useHandCursor: true })

    btnCreate.on('pointerover', () => btnCreate.setColor('#fff'))
    btnCreate.on('pointerout',  () => btnCreate.setColor('#ffe135'))
    btnCreate.on('pointerdown', () => this.scene.start('Lobby', { mode: 'create' }))

    btnJoin.on('pointerover', () => btnJoin.setColor('#ffe135'))
    btnJoin.on('pointerout',  () => btnJoin.setColor('#ffffff'))
    btnJoin.on('pointerdown', () => this.scene.start('Lobby', { mode: 'join' }))

    btnSolo.on('pointerdown', () => this.scene.start('Game', {
      seed: Math.floor(Math.random() * 0xFFFFFF),
      color: 'white', initials: 'YOU'
    }))

    // Version tag
    this.add.text(width / 2, height - 20, 'v0.1', {
      fontSize: '12px', color: '#444', fontFamily: '"Press Start 2P", monospace'
    }).setOrigin(0.5)
  }
}
