import * as Phaser from 'phaser'

export default class GameOver extends Phaser.Scene {
  constructor() { super('GameOver') }

  create(data) {
    const { width, height } = this.scale
    const score = data?.score ?? 0
    const opponentScore = data?.opponentScore ?? null
    const winner = opponentScore !== null
      ? (score > opponentScore ? 'YOU WIN!' : score < opponentScore ? 'YOU LOSE' : 'TIE!')
      : null

    this.add.rectangle(0, 0, width, height, 0x0d0d0d).setOrigin(0)

    // Pixel border
    this.add.rectangle(20, 20, width - 40, height - 40)
      .setStrokeStyle(3, 0xffe135).setFillStyle(0x1a1a2e).setOrigin(0)

    this.add.text(width / 2, height * 0.18, 'GAME OVER', {
      fontSize: '38px', color: '#ff4444', fontFamily: '"Press Start 2P", monospace',
      stroke: '#000', strokeThickness: 5
    }).setOrigin(0.5)

    this.add.text(width / 2, height * 0.35, `YOUR SCORE`, {
      fontSize: '16px', color: '#aaa', fontFamily: '"Press Start 2P", monospace'
    }).setOrigin(0.5)

    this.add.text(width / 2, height * 0.43, String(score), {
      fontSize: '64px', color: '#ffe135', fontFamily: '"Press Start 2P", monospace',
      stroke: '#000', strokeThickness: 6
    }).setOrigin(0.5)

    if (opponentScore !== null) {
      this.add.text(width / 2, height * 0.56, `OPPONENT: ${opponentScore}`, {
        fontSize: '20px', color: '#90caf9', fontFamily: '"Press Start 2P", monospace'
      }).setOrigin(0.5)

      const winColor = winner === 'YOU WIN!' ? '#4caf50' : winner === 'TIE!' ? '#ffe135' : '#ff5722'
      this.add.text(width / 2, height * 0.64, winner, {
        fontSize: '28px', color: winColor, fontFamily: '"Press Start 2P", monospace',
        stroke: '#000', strokeThickness: 4
      }).setOrigin(0.5)
    }

    const btn = this.add.text(width / 2, height * 0.8, '[ PLAY AGAIN ]', {
      fontSize: '22px', color: '#ffffff', fontFamily: '"Press Start 2P", monospace',
      backgroundColor: '#333333', padding: { x: 20, y: 12 }
    }).setOrigin(0.5).setInteractive({ useHandCursor: true })

    btn.on('pointerover', () => btn.setColor('#ffe135'))
    btn.on('pointerout',  () => btn.setColor('#ffffff'))
    btn.on('pointerdown', () => this.scene.start('MainMenu'))
  }
}
