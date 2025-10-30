import Phaser from 'phaser'

export default class GameScene extends Phaser.Scene {
  constructor() {
    super({ key: 'GameScene' })
    this.players = {}
    this.platforms = null
    this.doors = []
    this.switches = []
    this.pressurePlates = []
    this.goal = null
    this.switch1Active = false
    this.switch2Active = false
    this.cursors = null
    this.wasd = null
  }

  create() {
    this.socket = this.registry.get('socket')
    this.playerId = this.registry.get('playerId')
    const player1Info = this.registry.get('player1')
    const player2Info = this.registry.get('player2')

    // Determine if this client is player 1 or player 2
    this.isPlayer1 = this.playerId === player1Info.id

    // Add background
    this.add.rectangle(400, 300, 800, 600, 0x87CEEB)
    
    // Add ground and platforms
    this.createLevel()

    // Create players
    this.createPlayers(player1Info, player2Info)

    // Set up controls
    this.setupControls()

    // Set up multiplayer events
    this.setupMultiplayer()

    // Add UI
    this.createUI(player1Info, player2Info)
  }

  createLevel() {
    // Create platforms group
    this.platforms = this.physics.add.staticGroup()

    // Ground
    const ground = this.add.rectangle(400, 580, 800, 40, 0x4a4a4a)
    this.platforms.add(ground)

    // Platforms
    const platform1 = this.add.rectangle(150, 450, 200, 20, 0x6b8e23)
    this.platforms.add(platform1)

    const platform2 = this.add.rectangle(650, 350, 200, 20, 0x6b8e23)
    this.platforms.add(platform2)

    const platform3 = this.add.rectangle(400, 250, 150, 20, 0x6b8e23)
    this.platforms.add(platform3)

    // Create door (starts closed)
    this.door = this.add.rectangle(750, 480, 30, 120, 0x8b4513)
    this.physics.add.existing(this.door, true)
    this.doorClosed = true

    // Create switches
    this.switch1 = this.createSwitch(100, 540, 1)
    this.switch2 = this.createSwitch(700, 300, 2)

    // Create pressure plate
    this.pressurePlate = this.add.rectangle(400, 220, 60, 10, 0xffd700)
    this.physics.add.existing(this.pressurePlate, true)
    this.pressurePlateActive = false

    // Create goal (heart)
    this.goal = this.add.text(760, 440, '💖', { fontSize: '40px' })
    this.physics.add.existing(this.goal, true)
  }

  createSwitch(x, y, id) {
    const switchObj = this.add.circle(x, y, 15, 0xff6347)
    this.physics.add.existing(switchObj, true)
    switchObj.switchId = id
    switchObj.active = false
    return switchObj
  }

  createPlayers(player1Info, player2Info) {
    // Create player 1 (pink heart)
    const p1 = this.add.text(100, 500, '💗', { fontSize: '32px' })
    this.physics.add.existing(p1)
    p1.body.setBounce(0.1)
    p1.body.setCollideWorldBounds(true)
    p1.playerId = player1Info.id
    p1.playerName = player1Info.name
    
    // Add name label
    p1.nameLabel = this.add.text(100, 470, player1Info.name, {
      fontSize: '14px',
      color: '#fff',
      backgroundColor: '#000',
      padding: { x: 5, y: 2 }
    })
    p1.nameLabel.setOrigin(0.5)

    this.players[player1Info.id] = p1

    // Create player 2 (blue heart)
    const p2 = this.add.text(700, 500, '💙', { fontSize: '32px' })
    this.physics.add.existing(p2)
    p2.body.setBounce(0.1)
    p2.body.setCollideWorldBounds(true)
    p2.playerId = player2Info.id
    p2.playerName = player2Info.name
    
    // Add name label
    p2.nameLabel = this.add.text(700, 470, player2Info.name, {
      fontSize: '14px',
      color: '#fff',
      backgroundColor: '#000',
      padding: { x: 5, y: 2 }
    })
    p2.nameLabel.setOrigin(0.5)

    this.players[player2Info.id] = p2

    // Set up collisions
    Object.values(this.players).forEach(player => {
      this.physics.add.collider(player, this.platforms)
      this.physics.add.overlap(player, this.switch1, () => this.activateSwitch(1), null, this)
      this.physics.add.overlap(player, this.switch2, () => this.activateSwitch(2), null, this)
      this.physics.add.overlap(player, this.pressurePlate, () => this.activatePressurePlate(), null, this)
      this.physics.add.overlap(player, this.goal, () => this.reachGoal(player), null, this)
    })
  }

  setupControls() {
    this.cursors = this.input.keyboard.createCursorKeys()
    this.wasd = {
      up: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.W),
      left: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A),
      right: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D),
      down: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.S)
    }
  }

  setupMultiplayer() {
    this.socket.on('playerMoved', (data) => {
      if (data.playerId !== this.playerId && this.players[data.playerId]) {
        const player = this.players[data.playerId]
        player.setPosition(data.x, data.y)
        player.nameLabel.setPosition(data.x, data.y - 30)
      }
    })

    this.socket.on('switchActivated', (data) => {
      if (data.switchId === 1) {
        this.switch1Active = true
        this.switch1.setFillStyle(0x00ff00)
      } else if (data.switchId === 2) {
        this.switch2Active = true
        this.switch2.setFillStyle(0x00ff00)
      }
      this.checkDoor()
    })

    this.socket.on('pressurePlateActivated', () => {
      this.pressurePlateActive = true
      this.pressurePlate.setFillStyle(0x00ff00)
    })

    this.socket.on('goalReached', (data) => {
      this.showVictory(data.playerName)
    })
  }

  createUI(player1Info, player2Info) {
    this.add.text(10, 10, '🎮 Love Run', {
      fontSize: '24px',
      color: '#fff',
      fontStyle: 'bold'
    })

    this.objectiveText = this.add.text(10, 45, 'Objective: Work together to reach the goal! 💖', {
      fontSize: '14px',
      color: '#fff',
      backgroundColor: '#000',
      padding: { x: 5, y: 3 }
    })

    this.hintText = this.add.text(10, 70, 'Hint: Activate both switches to open the door', {
      fontSize: '12px',
      color: '#ffff00',
      backgroundColor: '#000',
      padding: { x: 5, y: 3 }
    })
  }

  activateSwitch(switchId) {
    if (switchId === 1 && !this.switch1Active) {
      this.switch1Active = true
      this.switch1.setFillStyle(0x00ff00)
      this.socket.emit('activateSwitch', { switchId: 1 })
    } else if (switchId === 2 && !this.switch2Active) {
      this.switch2Active = true
      this.switch2.setFillStyle(0x00ff00)
      this.socket.emit('activateSwitch', { switchId: 2 })
    }
    this.checkDoor()
  }

  activatePressurePlate() {
    if (!this.pressurePlateActive) {
      this.pressurePlateActive = true
      this.pressurePlate.setFillStyle(0x00ff00)
      this.socket.emit('activatePressurePlate')
    }
  }

  checkDoor() {
    if (this.switch1Active && this.switch2Active && this.doorClosed) {
      this.doorClosed = false
      this.tweens.add({
        targets: this.door,
        y: this.door.y - 130,
        duration: 1000,
        ease: 'Power2'
      })
      this.hintText.setText('Door opened! Now reach the goal together!')
    }
  }

  reachGoal(player) {
    if (!this.doorClosed) {
      this.socket.emit('reachGoal', { playerName: player.playerName })
    }
  }

  showVictory(playerName) {
    const victoryText = this.add.text(400, 300, `🎉 ${playerName} reached the goal!\n💖 You did it together! 💖`, {
      fontSize: '28px',
      color: '#fff',
      backgroundColor: '#000',
      padding: { x: 20, y: 15 },
      align: 'center'
    })
    victoryText.setOrigin(0.5)
    
    this.physics.pause()
  }

  update() {
    const myPlayer = this.players[this.playerId]
    if (!myPlayer) return

    let moved = false

    // Player 1 controls (WASD)
    if (this.isPlayer1) {
      if (this.wasd.left.isDown) {
        myPlayer.body.setVelocityX(-200)
        moved = true
      } else if (this.wasd.right.isDown) {
        myPlayer.body.setVelocityX(200)
        moved = true
      } else {
        myPlayer.body.setVelocityX(0)
      }

      if (this.wasd.up.isDown && myPlayer.body.touching.down) {
        myPlayer.body.setVelocityY(-400)
        moved = true
      }
    } 
    // Player 2 controls (Arrow Keys)
    else {
      if (this.cursors.left.isDown) {
        myPlayer.body.setVelocityX(-200)
        moved = true
      } else if (this.cursors.right.isDown) {
        myPlayer.body.setVelocityX(200)
        moved = true
      } else {
        myPlayer.body.setVelocityX(0)
      }

      if (this.cursors.up.isDown && myPlayer.body.touching.down) {
        myPlayer.body.setVelocityY(-400)
        moved = true
      }
    }

    // Update name label position
    myPlayer.nameLabel.setPosition(myPlayer.x, myPlayer.y - 30)

    // Send position to server
    if (moved || myPlayer.body.velocity.y !== 0) {
      this.socket.emit('playerMove', {
        x: myPlayer.x,
        y: myPlayer.y
      })
    }
  }
}
