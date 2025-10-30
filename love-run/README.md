# 💖 Love Run - Co-op Platformer Game

A romantic cooperative 2D platformer where two players work together to solve puzzles and reach the goal!

## 🎮 Features

- **Real-time Multiplayer**: Play with a partner using Socket.io
- **Cooperative Gameplay**: Solve puzzles together that require teamwork
- **Beautiful Cozy Aesthetic**: Pastel colors and cute heart characters
- **Room-based System**: Create or join rooms with unique codes
- **Puzzle Mechanics**: Switches, pressure plates, and doors that need cooperation

## 🛠️ Tech Stack

- **Frontend**: React + Vite
- **Game Engine**: Phaser.js
- **Real-time Communication**: Socket.io
- **Backend**: Express.js + Node.js
- **Styling**: Vanilla CSS with cozy pink gradient theme

## 🚀 Getting Started

### Prerequisites

- Node.js (v16 or higher)
- npm or yarn

### Installation

1. Navigate to the project directory:
```bash
cd love-run
```

2. Install dependencies:
```bash
npm install
```

### Running the Game

You need to run both the frontend and backend:

1. **Start the Backend Server** (in one terminal):
```bash
npm run server
```
The server will run on `http://localhost:3001`

2. **Start the Frontend** (in another terminal):
```bash
npm run dev
```
The game will run on `http://localhost:3000`

3. **Play the Game**:
   - Open `http://localhost:3000` in two different browser windows (or devices on the same network)
   - Player 1: Click "Create New Room" and share the room code
   - Player 2: Enter the room code and click "Join Room"
   - Game starts automatically when both players join!

## 🎯 How to Play

### Controls

- **Player 1**: WASD keys
  - W: Jump
  - A: Move left
  - D: Move right

- **Player 2**: Arrow keys
  - ↑: Jump
  - ←: Move left
  - →: Move right

### Objective

Work together to:
1. Activate both switches (one player each)
2. This opens the door
3. Both players reach the goal (💖)

## 🎨 Game Mechanics

- **Switches**: Step on them to activate (turns green)
- **Door**: Opens when both switches are activated
- **Pressure Plates**: Can be used for additional puzzles
- **Goal**: The heart at the end - reach it together!

## 📁 Project Structure

```
love-run/
├── src/
│   ├── game/
│   │   ├── game.js           # Phaser game configuration
│   │   └── scenes/
│   │       └── GameScene.js  # Main game scene with all logic
│   ├── App.jsx               # Main React component
│   ├── main.jsx             # React entry point
│   ├── index.css            # Global styles
│   └── App.css              # App-specific styles
├── server/
│   └── index.js             # Socket.io server
├── index.html               # HTML template
├── package.json             # Dependencies
└── vite.config.js          # Vite configuration
```

## 🔧 Customization Ideas

- Add more levels with increasing difficulty
- Create different puzzle types (levers, moving platforms)
- Add collectibles or power-ups
- Implement a timer or scoring system
- Add sound effects and background music
- Create character selection screen
- Add animations for player movements

## 🐛 Troubleshooting

- **Cannot connect to server**: Make sure the backend is running on port 3001
- **Game doesn't start**: Ensure both players have joined the room
- **Lag issues**: Check your network connection; consider deploying to a server for better performance

## 🌐 Deployment

### Frontend (Vercel)
```bash
npm run build
# Deploy the 'dist' folder to Vercel
```

### Backend (Render/Railway)
- Push your code to GitHub
- Connect your repository to Render or Railway
- Set the start command to `node server/index.js`
- Update the Socket.io connection URL in `App.jsx`

## 📝 License

MIT License - Feel free to use this project for learning and fun!

## 💝 Credits

Created with love for cooperative gaming experiences!

---

**Enjoy playing Love Run! 💖**
