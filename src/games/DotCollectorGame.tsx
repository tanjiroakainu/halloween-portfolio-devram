import React, { useState, useEffect, useCallback } from 'react';
import { GameProps } from '../types/Game';

interface Position {
  x: number;
  y: number;
}

interface Dot {
  id: number;
  x: number;
  y: number;
  color: string;
  size: number;
}

interface PowerUp {
  id: number;
  x: number;
  y: number;
  type: 'speed' | 'multiplier' | 'shield';
}

const GAME_WIDTH = 400;
const GAME_HEIGHT = 500;
const PLAYER_SIZE = 20;
const DOT_SIZE = 8;

const DotCollectorGame: React.FC<GameProps> = ({ onGameEnd, onScoreUpdate }) => {
  const [player, setPlayer] = useState<Position>({ x: GAME_WIDTH / 2, y: GAME_HEIGHT / 2 });
  const [dots, setDots] = useState<Dot[]>([]);
  const [powerUps, setPowerUps] = useState<PowerUp[]>([]);
  const [score, setScore] = useState(0);
  const [multiplier, setMultiplier] = useState(1);
  const [speedBoost, setSpeedBoost] = useState(1);
  const [shield, setShield] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [keys, setKeys] = useState<{ [key: string]: boolean }>({});

  const createDot = useCallback((): Dot => {
    const colors = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7', '#DDA0DD'];
    return {
      id: Date.now() + Math.random(),
      x: Math.random() * (GAME_WIDTH - DOT_SIZE),
      y: Math.random() * (GAME_HEIGHT - DOT_SIZE),
      color: colors[Math.floor(Math.random() * colors.length)],
      size: DOT_SIZE + Math.random() * 4
    };
  }, []);

  const createPowerUp = useCallback((): PowerUp => {
    const types: ('speed' | 'multiplier' | 'shield')[] = ['speed', 'multiplier', 'shield'];
    return {
      id: Date.now() + Math.random(),
      x: Math.random() * (GAME_WIDTH - 20),
      y: Math.random() * (GAME_HEIGHT - 20),
      type: types[Math.floor(Math.random() * types.length)]
    };
  }, []);

  const resetGame = () => {
    setPlayer({ x: GAME_WIDTH / 2, y: GAME_HEIGHT / 2 });
    setDots([]);
    setPowerUps([]);
    setScore(0);
    setMultiplier(1);
    setSpeedBoost(1);
    setShield(false);
    setGameOver(false);
    setIsPlaying(false);
  };

  const startGame = () => {
    setIsPlaying(true);
    setDots(Array(20).fill(null).map(() => createDot()));
  };

  const updateGame = useCallback(() => {
    if (!isPlaying || gameOver) return;

    // Update player position
    setPlayer(prevPlayer => {
      let newX = prevPlayer.x;
      let newY = prevPlayer.y;
      const moveSpeed = 3 * speedBoost;
      
      if (keys['KeyA'] || keys['a'] || keys['A']) {
        newX = Math.max(PLAYER_SIZE / 2, newX - moveSpeed);
      }
      if (keys['KeyD'] || keys['d'] || keys['D']) {
        newX = Math.min(GAME_WIDTH - PLAYER_SIZE / 2, newX + moveSpeed);
      }
      if (keys['KeyW'] || keys['w'] || keys['W']) {
        newY = Math.max(PLAYER_SIZE / 2, newY - moveSpeed);
      }
      if (keys['KeyS'] || keys['s'] || keys['S']) {
        newY = Math.min(GAME_HEIGHT - PLAYER_SIZE / 2, newY + moveSpeed);
      }
      
      return { x: newX, y: newY };
    });

    // Check dot collisions
    setDots(prevDots => {
      const newDots = prevDots.filter(dot => {
        const dx = player.x - dot.x;
        const dy = player.y - dot.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        if (distance < (PLAYER_SIZE + dot.size) / 2) {
          const points = Math.floor(dot.size * multiplier);
          const newScore = score + points;
          setScore(newScore);
          onScoreUpdate(newScore);
          return false;
        }
        return true;
      });

      // Add new dots if needed
      if (newDots.length < 15) {
        newDots.push(createDot());
      }

      return newDots;
    });

    // Check power-up collisions
    setPowerUps(prevPowerUps => {
      const newPowerUps = prevPowerUps.filter(powerUp => {
        const dx = player.x - powerUp.x;
        const dy = player.y - powerUp.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        if (distance < PLAYER_SIZE) {
          switch (powerUp.type) {
            case 'speed':
              setSpeedBoost(2);
              setTimeout(() => setSpeedBoost(1), 5000);
              break;
            case 'multiplier':
              setMultiplier(2);
              setTimeout(() => setMultiplier(1), 8000);
              break;
            case 'shield':
              setShield(true);
              setTimeout(() => setShield(false), 10000);
              break;
          }
          return false;
        }
        return true;
      });

      // Add new power-ups occasionally
      if (Math.random() < 0.01 && newPowerUps.length < 3) {
        newPowerUps.push(createPowerUp());
      }

      return newPowerUps;
    });

    // Check win condition
    if (score >= 1000) {
      setGameOver(true);
      onGameEnd(score + 500);
    }
  }, [isPlaying, gameOver, keys, player, score, multiplier, speedBoost, onGameEnd, onScoreUpdate, createDot, createPowerUp]);

  useEffect(() => {
    const interval = setInterval(updateGame, 16);
    return () => clearInterval(interval);
  }, [updateGame]);

  useEffect(() => {
    const canvas = document.querySelector('canvas');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const draw = () => {
      // Clear canvas
      ctx.fillStyle = '#1a1a2e';
      ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

      // Draw player
      ctx.fillStyle = shield ? '#FFD700' : '#00ff00';
      ctx.beginPath();
      ctx.arc(player.x, player.y, PLAYER_SIZE / 2, 0, Math.PI * 2);
      ctx.fill();

      // Draw player outline
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Draw dots
      dots.forEach(dot => {
        ctx.fillStyle = dot.color;
        ctx.beginPath();
        ctx.arc(dot.x, dot.y, dot.size / 2, 0, Math.PI * 2);
        ctx.fill();
      });

      // Draw power-ups
      powerUps.forEach(powerUp => {
        let color = '#ff6b6b';
        let symbol = '⚡';
        
        switch (powerUp.type) {
          case 'speed':
            color = '#4ecdc4';
            symbol = '⚡';
            break;
          case 'multiplier':
            color = '#45b7d1';
            symbol = '✖';
            break;
          case 'shield':
            color = '#96ceb4';
            symbol = '🛡';
            break;
        }

        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(powerUp.x, powerUp.y, 15, 0, Math.PI * 2);
        ctx.fill();

        // Draw symbol
        ctx.fillStyle = '#ffffff';
        ctx.font = '16px Arial';
        ctx.textAlign = 'center';
        ctx.fillText(symbol, powerUp.x, powerUp.y + 5);
      });
    };

    draw();
  }, [player, dots, powerUps, shield]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      setKeys(prev => ({ ...prev, [e.key]: true }));
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      setKeys(prev => ({ ...prev, [e.key]: false }));
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, []);

  return (
    <div className="flex flex-col items-center space-y-6">
      <div className="text-center">
        <h3 className="text-2xl font-bold text-white mb-2">Dot Collector</h3>
        <p className="text-gray-300 mb-4">
          {!isPlaying && !gameOver ? 'Press B to start' : 'Collect colorful dots and power-ups!'}
        </p>
        <div className="flex space-x-6 text-center">
          <div className="score-display">
            <div className="text-sm text-gray-300">Score</div>
            <div className="text-lg font-semibold">{score}</div>
          </div>
          <div className="score-display">
            <div className="text-sm text-gray-300">Multiplier</div>
            <div className="text-lg font-semibold">x{multiplier}</div>
          </div>
        </div>
      </div>

      <div className="relative">
        <canvas
          width={GAME_WIDTH}
          height={GAME_HEIGHT}
          className="border-2 border-white/30 rounded-lg bg-gradient-to-br from-purple-900 to-pink-900"
        />

        {gameOver && (
          <div className="absolute inset-0 bg-black/50 flex items-center justify-center rounded-lg">
            <div className="text-center text-white">
              <div className="text-4xl mb-2">🎉</div>
              <div className="text-xl font-bold">You Win!</div>
              <div className="text-sm text-gray-300">Final Score: {score}</div>
            </div>
          </div>
        )}

        {!isPlaying && !gameOver && (
          <div className="absolute inset-0 bg-black/50 flex items-center justify-center rounded-lg">
            <div className="text-center text-white">
              <div className="text-4xl mb-4">🎯</div>
              <div className="text-xl font-bold mb-4">Dot Collector</div>
              <button
                onClick={startGame}
                className="game-button"
              >
                Start Game
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="flex space-x-4">
        <button
          onClick={resetGame}
          className="game-button-secondary"
        >
          Reset Game
        </button>
        {!isPlaying && !gameOver && (
          <button
            onClick={startGame}
            className="game-button"
          >
            Start Game
          </button>
        )}
      </div>

      {/* Mobile Touch Controls */}
      <div className="grid grid-cols-3 gap-2 w-40 sm:hidden">
        <div></div>
        <button
          className="game-button-secondary text-sm py-2"
          onClick={() => setKeys(prev => ({ ...prev, 'KeyW': true }))}
          onMouseUp={() => setKeys(prev => ({ ...prev, 'KeyW': false }))}
          onTouchEnd={() => setKeys(prev => ({ ...prev, 'KeyW': false }))}
          disabled={!isPlaying}
        >
          W
        </button>
        <div></div>
        <button
          className="game-button-secondary text-sm py-2"
          onClick={() => setKeys(prev => ({ ...prev, 'KeyA': true }))}
          onMouseUp={() => setKeys(prev => ({ ...prev, 'KeyA': false }))}
          onTouchEnd={() => setKeys(prev => ({ ...prev, 'KeyA': false }))}
          disabled={!isPlaying}
        >
          A
        </button>
        <button
          className="game-button text-sm py-2"
          onClick={() => {
            if (!isPlaying && !gameOver) startGame();
          }}
        >
          {!isPlaying ? 'Start' : 'B'}
        </button>
        <button
          className="game-button-secondary text-sm py-2"
          onClick={() => setKeys(prev => ({ ...prev, 'KeyD': true }))}
          onMouseUp={() => setKeys(prev => ({ ...prev, 'KeyD': false }))}
          onTouchEnd={() => setKeys(prev => ({ ...prev, 'KeyD': false }))}
          disabled={!isPlaying}
        >
          D
        </button>
        <div></div>
        <button
          className="game-button-secondary text-sm py-2"
          onClick={() => setKeys(prev => ({ ...prev, 'KeyS': true }))}
          onMouseUp={() => setKeys(prev => ({ ...prev, 'KeyS': false }))}
          onTouchEnd={() => setKeys(prev => ({ ...prev, 'KeyS': false }))}
          disabled={!isPlaying}
        >
          S
        </button>
        <div></div>
      </div>

      <div className="text-center text-sm text-gray-400 max-w-md">
        <p>🎮 Controls:</p>
        <p>• WASD: Move</p>
        <p>• B: Start game</p>
        <p>• Collect dots and power-ups!</p>
      </div>
    </div>
  );
};

export default DotCollectorGame;
