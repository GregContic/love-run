import Phaser from 'phaser'
import GameScene from './scenes/GameScene'

export function initGame(socket, playerId, player1, player2) {
  const config = {
    type: Phaser.AUTO,
    width: 800,
    height: 600,
    parent: 'game-canvas',
    backgroundColor: '#87CEEB',
    physics: {
      default: 'arcade',
      arcade: {
        gravity: { y: 800 },
        debug: false
      }
    },
    scene: [GameScene]
  }

  const game = new Phaser.Game(config)
  
  // Pass socket and player info to the game scene
  game.registry.set('socket', socket)
  game.registry.set('playerId', playerId)
  game.registry.set('player1', player1)
  game.registry.set('player2', player2)

  return game
}
