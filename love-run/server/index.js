import express from 'express'
import { createServer } from 'http'
import { Server } from 'socket.io'
import cors from 'cors'

const app = express()
app.use(cors())

const httpServer = createServer(app)
const io = new Server(httpServer, {
  cors: {
    origin: "http://localhost:3000",
    methods: ["GET", "POST"]
  }
})

// Store rooms and players
const rooms = new Map()

// Generate a random 6-character room code
function generateRoomCode() {
  return Math.random().toString(36).substring(2, 8).toUpperCase()
}

io.on('connection', (socket) => {
  console.log('User connected:', socket.id)

  socket.on('createRoom', ({ playerName }) => {
    const roomCode = generateRoomCode()
    
    const room = {
      code: roomCode,
      players: [
        { id: socket.id, name: playerName, number: 1 }
      ],
      gameStarted: false
    }
    
    rooms.set(roomCode, room)
    socket.join(roomCode)
    socket.roomCode = roomCode
    
    socket.emit('roomCreated', { roomCode })
    console.log(`Room ${roomCode} created by ${playerName}`)
  })

  socket.on('joinRoom', ({ roomCode, playerName }) => {
    console.log(`${playerName} (${socket.id}) attempting to join room ${roomCode}`)
    const room = rooms.get(roomCode)
    
    if (!room) {
      console.log(`Room ${roomCode} not found. Available rooms:`, Array.from(rooms.keys()))
      socket.emit('error', `Room ${roomCode} not found`)
      return
    }
    
    // Check if this socket is already in the room
    if (room.players.some(p => p.id === socket.id)) {
      console.log(`Socket ${socket.id} already in room ${roomCode}`)
      socket.emit('error', 'You are already in this room. Open a new browser window/tab.')
      return
    }
    
    if (room.players.length >= 2) {
      socket.emit('error', 'Room is full')
      return
    }
    
    if (room.gameStarted) {
      socket.emit('error', 'Game already started')
      return
    }
    
    room.players.push({ id: socket.id, name: playerName, number: 2 })
    socket.join(roomCode)
    socket.roomCode = roomCode
    
    socket.emit('roomJoined', { roomCode })
    console.log(`${playerName} joined room ${roomCode}`)
    
    // Start the game when 2 players are in the room
    if (room.players.length === 2) {
      room.gameStarted = true
      io.to(roomCode).emit('startGame', {
        player1: room.players[0],
        player2: room.players[1]
      })
      console.log(`Game started in room ${roomCode}`)
    }
  })

  socket.on('playerMove', (data) => {
    if (socket.roomCode) {
      socket.to(socket.roomCode).emit('playerMoved', {
        playerId: socket.id,
        x: data.x,
        y: data.y
      })
    }
  })

  socket.on('activateSwitch', (data) => {
    if (socket.roomCode) {
      io.to(socket.roomCode).emit('switchActivated', {
        switchId: data.switchId,
        playerId: socket.id
      })
    }
  })

  socket.on('activatePressurePlate', () => {
    if (socket.roomCode) {
      io.to(socket.roomCode).emit('pressurePlateActivated', {
        playerId: socket.id
      })
    }
  })

  socket.on('reachGoal', (data) => {
    if (socket.roomCode) {
      io.to(socket.roomCode).emit('goalReached', {
        playerId: socket.id,
        playerName: data.playerName
      })
    }
  })

  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id)
    
    if (socket.roomCode) {
      const room = rooms.get(socket.roomCode)
      if (room) {
        // Remove player from room
        room.players = room.players.filter(p => p.id !== socket.id)
        
        // Notify other player
        socket.to(socket.roomCode).emit('playerDisconnected')
        
        // Delete room if empty
        if (room.players.length === 0) {
          rooms.delete(socket.roomCode)
          console.log(`Room ${socket.roomCode} deleted`)
        }
      }
    }
  })
})

const PORT = process.env.PORT || 3001

httpServer.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`)
})
