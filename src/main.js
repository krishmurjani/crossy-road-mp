import * as Phaser from 'phaser'
import Boot from './scenes/Boot.js'
import Preload from './scenes/Preload.js'
import MainMenu from './scenes/MainMenu.js'
import Lobby from './scenes/Lobby.js'
import Game from './scenes/Game.js'
import GameOver from './scenes/GameOver.js'

const config = {
  type: Phaser.AUTO,
  width: 390,
  height: 844,
  backgroundColor: '#000000',
  scene: [Boot, Preload, MainMenu, Lobby, Game, GameOver],
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
  input: {
    activePointers: 3,
  },
}

new Phaser.Game(config)
