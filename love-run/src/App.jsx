import { useState, useEffect, useRef } from 'react'
import { io } from 'socket.io-client'
import { initGame } from './game/game'
import './App.css'

function App() {
  const [gameState, setGameState] = useState('menu') // menu, waiting, playing
  const [roomCode, setRoomCode] = useState('')
  const [playerName, setPlayerName] = useState('')
  const [inputRoomCode, setInputRoomCode] = useState('')
  const [socket, setSocket] = useState(null)
  const [playerId, setPlayerId] = useState(null)
  const gameRef = useRef(null)

  useEffect(() => {
    // Connect to Socket.io server
    const newSocket = io('http://localhost:3001')
    setSocket(newSocket)

    newSocket.on('connect', () => {
      console.log('Connected to server')
      setPlayerId(newSocket.id)
    })

    newSocket.on('roomCreated', ({ roomCode }) => {
      setRoomCode(roomCode)
      setGameState('waiting')
    })

    newSocket.on('roomJoined', ({ roomCode }) => {
      setRoomCode(roomCode)
      setGameState('waiting')
    })

    newSocket.on('startGame', ({ player1, player2 }) => {
      setGameState('playing')
      // Initialize Phaser game
      setTimeout(() => {
        gameRef.current = initGame(newSocket, newSocket.id, player1, player2)
      }, 100)
    })

    newSocket.on('error', (message) => {
      console.error('Socket error:', message)
      alert(`Error: ${message}`)
    })

    newSocket.on('playerDisconnected', () => {
      alert('Your partner disconnected!')
      window.location.reload()
    })

    return () => {
      newSocket.close()
      if (gameRef.current) {
        gameRef.current.destroy(true)
      }
    }
  }, [])

  const createRoom = () => {
    if (playerName.trim() && socket) {
      socket.emit('createRoom', { playerName: playerName.trim() })
    }
  }

  const joinRoom = () => {
    console.log('Join room clicked')
    console.log('Player name:', playerName)
    console.log('Room code:', inputRoomCode)
    console.log('Socket connected:', !!socket)
    
    if (playerName.trim() && inputRoomCode.trim() && socket) {
      console.log('Emitting joinRoom event')
      socket.emit('joinRoom', { 
        roomCode: inputRoomCode.trim().toUpperCase(), 
        playerName: playerName.trim() 
      })
    } else {
      alert('Please enter both your name and room code')
    }
  }

  return (
    <div className="app-container">
      {gameState === 'menu' && (
        <>
          <h1 className="title">💖 Love Run</h1>
          <p className="subtitle">A Cooperative Platformer Adventure</p>
          
          <div className="menu">
            <h2>Join the Adventure!</h2>
            <input
              type="text"
              placeholder="Enter your name"
              value={playerName}
              onChange={(e) => setPlayerName(e.target.value)}
              maxLength={15}
            />
            
            <button onClick={createRoom} disabled={!playerName.trim()}>
              Create New Room
            </button>
            
            <div style={{ margin: '20px 0', color: '#999' }}>OR</div>
            
            <input
              type="text"
              placeholder="Enter room code (e.g., ABC123)"
              value={inputRoomCode}
              onChange={(e) => setInputRoomCode(e.target.value.toUpperCase())}
              maxLength={6}
            />
            
            <button 
              onClick={joinRoom} 
              disabled={!playerName.trim() || !inputRoomCode.trim() || !socket}
              title={!playerName.trim() ? 'Enter your name first' : !inputRoomCode.trim() ? 'Enter room code' : !socket ? 'Connecting to server...' : 'Click to join'}
            >
              Join Room
            </button>
            
            {playerName.trim() && inputRoomCode.trim() && (
              <div style={{ fontSize: '12px', color: '#666', marginTop: '10px' }}>
                Ready to join as <strong>{playerName}</strong> → Room <strong>{inputRoomCode}</strong>
              </div>
            )}
          </div>

          <div className="controls-info">
            <h3>🎮 How to Play</h3>
            <p>Player 1: Use WASD to move and jump</p>
            <p>Player 2: Use Arrow Keys to move and jump</p>
            <p>Work together to solve puzzles and reach the goal!</p>
          </div>
        </>
      )}

      {gameState === 'waiting' && (
        <div className="menu">
          <h2>Waiting for Partner...</h2>
          <div className="room-code">
            Room Code: {roomCode}
          </div>
          <div className="status">
            Share this code with your partner to start playing!
          </div>
        </div>
      )}

      {gameState === 'playing' && (
        <div className="game-container">
          <div id="game-canvas"></div>
        </div>
      )}
    </div>
  )
}

export default App
