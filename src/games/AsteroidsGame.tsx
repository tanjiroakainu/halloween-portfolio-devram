import React, { useState, useEffect, useCallback } from 'react';
import { GameProps } from '../types/Game';

interface Position {
  x: number;
  y: number;
}

interface Asteroid {
  id: number;
  x: number;
  y: number;
  size: number;
  velocity: { x: number; y: number };
  rotation: number;
}

const GAME_WIDTH = 400;
const GAME_HEIGHT = 500;
const SHIP_SIZE = 20;
const BULLET_SPEED = 8;
const ASTEROID_SPEED = 2;

const AsteroidsGame: React.FC<GameProps> = ({ onGameEnd, onScoreUpdate }) => {
  const [ship, setShip] = useState<Position>({ x: GAME_WIDTH / 2, y: GAME_HEIGHT - 50 });
  const [shipAngle, setShipAngle] = useState(0);
  const [bullets, setBullets] = useState<Position[]>([]);
  const [asteroids, setAsteroids] = useState<Asteroid[]>([]);
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [gameOver, setGameOver] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [keys, setKeys] = useState<{ [key: string]: boolean }>({});

  const createAsteroid = useCallback((): Asteroid => {
    const side = Math.floor(Math.random() * 4);
    let x, y, vx, vy;
    
    switch (side) {
      case 0: // Top
        x = Math.random() * GAME_WIDTH;
        y = -50;
        vx = (Math.random() - 0.5) * ASTEROID_SPEED;
        vy = Math.random() * ASTEROID_SPEED;
        break;
      case 1: // Right
        x = GAME_WIDTH + 50;
        y = Math.random() * GAME_HEIGHT;
        vx = -Math.random() * ASTEROID_SPEED;
        vy = (Math.random() - 0.5) * ASTEROID_SPEED;
        break;
      case 2: // Bottom
        x = Math.random() * GAME_WIDTH;
        y = GAME_HEIGHT + 50;
        vx = (Math.random() - 0.5) * ASTEROID_SPEED;
        vy = -Math.random() * ASTEROID_SPEED;
        break;
      default: // Left
        x = -50;
        y = Math.random() * GAME_HEIGHT;
        vx = Math.random() * ASTEROID_SPEED;
        vy = (Math.random() - 0.5) * ASTEROID_SPEED;
        break;
    }
    
    return {
      id: Date.now() + Math.random(),
      x,
      y,
      size: 30 + Math.random() * 20,
      velocity: { x: vx, y: vy },
      rotation: Math.random() * Math.PI * 2
    };
  }, []);

  const resetGame = () => {
    setShip({ x: GAME_WIDTH / 2, y: GAME_HEIGHT - 50 });
    setShipAngle(0);
    setBullets([]);
    setAsteroids([]);
    setScore(0);
    setLives(3);
    setGameOver(false);
    setIsPlaying(false);
  };

  const startGame = () => {
    setIsPlaying(true);
    setAsteroids(Array(5).fill(null).map(() => createAsteroid()));
  };

  const updateGame = useCallback(() => {
    if (!isPlaying || gameOver) return;

    // Update ship position
    setShip(prevShip => {
      let newX = prevShip.x;
      let newY = prevShip.y;
      
      if (keys['KeyA'] || keys['a'] || keys['A']) {
        newX = Math.max(SHIP_SIZE, newX - 5);
      }
      if (keys['KeyD'] || keys['d'] || keys['D']) {
        newX = Math.min(GAME_WIDTH - SHIP_SIZE, newX + 5);
      }
      if (keys['KeyW'] || keys['w'] || keys['W']) {
        newY = Math.max(SHIP_SIZE, newY - 5);
      }
      if (keys['KeyS'] || keys['s'] || keys['S']) {
        newY = Math.min(GAME_HEIGHT - SHIP_SIZE, newY + 5);
      }
      
      return { x: newX, y: newY };
    });

    // Update bullets
    setBullets(prevBullets => 
      prevBullets
        .map(bullet => ({ ...bullet, y: bullet.y - BULLET_SPEED }))
        .filter(bullet => bullet.y > 0)
    );

    // Update asteroids
    setAsteroids(prevAsteroids => 
      prevAsteroids.map(asteroid => ({
        ...asteroid,
        x: asteroid.x + asteroid.velocity.x,
        y: asteroid.y + asteroid.velocity.y,
        rotation: asteroid.rotation + 0.02
      }))
    );

    // Check bullet-asteroid collisions
    setBullets(prevBullets => {
      setAsteroids(prevAsteroids => {
        const newAsteroids = [...prevAsteroids];
        const newBullets = prevBullets.filter(bullet => {
          const hitAsteroid = newAsteroids.findIndex(asteroid => {
            const dx = bullet.x - asteroid.x;
            const dy = bullet.y - asteroid.y;
            const distance = Math.sqrt(dx * dx + dy * dy);
            return distance < asteroid.size;
          });
          
          if (hitAsteroid !== -1) {
            const asteroid = newAsteroids[hitAsteroid];
            const newScore = score + Math.floor(100 / asteroid.size);
            setScore(newScore);
            onScoreUpdate(newScore);
            newAsteroids.splice(hitAsteroid, 1);
            return false;
          }
          return true;
        });
        
        setBullets(newBullets);
        return newAsteroids;
      });
      return prevBullets;
    });

    // Check ship-asteroid collisions
    setAsteroids(prevAsteroids => {
      const collision = prevAsteroids.some(asteroid => {
        const dx = ship.x - asteroid.x;
        const dy = ship.y - asteroid.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        return distance < (SHIP_SIZE + asteroid.size) / 2;
      });
      
      if (collision) {
        const newLives = lives - 1;
        setLives(newLives);
        
        if (newLives <= 0) {
          setGameOver(true);
          onGameEnd(score);
        }
      }
      
      return prevAsteroids;
    });

    // Add new asteroids
    if (Math.random() < 0.02) {
      setAsteroids(prevAsteroids => [...prevAsteroids, createAsteroid()]);
    }
  }, [isPlaying, gameOver, keys, ship, lives, score, onGameEnd, onScoreUpdate, createAsteroid]);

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

      // Draw ship
      ctx.save();
      ctx.translate(ship.x, ship.y);
      ctx.rotate(shipAngle);
      ctx.fillStyle = '#00FF00';
      ctx.beginPath();
      ctx.moveTo(0, -SHIP_SIZE / 2);
      ctx.lineTo(-SHIP_SIZE / 2, SHIP_SIZE / 2);
      ctx.lineTo(SHIP_SIZE / 2, SHIP_SIZE / 2);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // Draw bullets
      ctx.fillStyle = '#FFFF00';
      bullets.forEach(bullet => {
        ctx.beginPath();
        ctx.arc(bullet.x, bullet.y, 2, 0, Math.PI * 2);
        ctx.fill();
      });

      // Draw asteroids
      ctx.fillStyle = '#8B4513';
      asteroids.forEach(asteroid => {
        ctx.beginPath();
        ctx.arc(asteroid.x, asteroid.y, asteroid.size, 0, Math.PI * 2);
        ctx.fill();
        
        // Asteroid details
        ctx.strokeStyle = '#654321';
        ctx.lineWidth = 2;
        ctx.stroke();
      });
    };

    draw();
  }, [ship, shipAngle, bullets, asteroids]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'KeyB' && isPlaying) {
        setBullets(prevBullets => [...prevBullets, { x: ship.x, y: ship.y }]);
      }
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
  }, [isPlaying, ship]);

  return (
    <div className="flex flex-col items-center space-y-6">
      <div className="text-center">
        <h3 className="text-2xl font-bold text-white mb-2">Asteroids</h3>
        <p className="text-gray-300 mb-4">
          {!isPlaying && !gameOver ? 'Press SPACE to start' : 'Destroy asteroids and survive!'}
        </p>
        <div className="flex space-x-6 text-center">
          <div className="score-display">
            <div className="text-sm text-gray-300">Score</div>
            <div className="text-lg font-semibold">{score}</div>
          </div>
          <div className="score-display">
            <div className="text-sm text-gray-300">Lives</div>
            <div className="text-lg font-semibold">{lives}</div>
          </div>
        </div>
      </div>

      <div className="relative">
        <canvas
          width={GAME_WIDTH}
          height={GAME_HEIGHT}
          className="border-2 border-white/30 rounded-lg bg-black"
          style={{ background: 'radial-gradient(circle, #1a1a2e, #16213e)' }}
        />

        {gameOver && (
          <div className="absolute inset-0 bg-black/50 flex items-center justify-center rounded-lg">
            <div className="text-center text-white">
              <div className="text-4xl mb-2">💥</div>
              <div className="text-xl font-bold">Game Over!</div>
              <div className="text-sm text-gray-300">Final Score: {score}</div>
            </div>
          </div>
        )}

        {!isPlaying && !gameOver && (
          <div className="absolute inset-0 bg-black/50 flex items-center justify-center rounded-lg">
            <div className="text-center text-white">
              <div className="text-4xl mb-4">🚀</div>
              <div className="text-xl font-bold mb-4">Asteroids</div>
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
      <div className="grid grid-cols-3 gap-2 w-48 sm:hidden">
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
        <button
          className="game-button text-sm py-2"
          onClick={() => {
            if (!isPlaying && !gameOver) startGame();
            else if (isPlaying) setBullets(prevBullets => [...prevBullets, { x: ship.x, y: ship.y }]);
          }}
        >
          {!isPlaying ? 'Start' : 'B'}
        </button>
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
          className="game-button-secondary text-sm py-2"
          onClick={() => setKeys(prev => ({ ...prev, 'KeyS': true }))}
          onMouseUp={() => setKeys(prev => ({ ...prev, 'KeyS': false }))}
          onTouchEnd={() => setKeys(prev => ({ ...prev, 'KeyS': false }))}
          disabled={!isPlaying}
        >
          S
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
      </div>

      <div className="text-center text-sm text-gray-400 max-w-md">
        <p>🎮 Controls:</p>
        <p>• WASD: Move ship</p>
        <p>• B: Shoot / Start game</p>
        <p>• Destroy asteroids to score points!</p>
      </div>
    </div>
  );
};

export default AsteroidsGame;
