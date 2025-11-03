import React, { useState, useEffect, useCallback } from 'react';
import { GameProps } from '../types/Game';

interface Tank {
  x: number;
  y: number;
  angle: number;
  health: number;
}

interface Bullet {
  id: number;
  x: number;
  y: number;
  dx: number;
  dy: number;
  owner: 'player' | 'enemy';
}

interface Enemy {
  id: number;
  x: number;
  y: number;
  angle: number;
  health: number;
  lastShot: number;
}

const GAME_WIDTH = 400;
const GAME_HEIGHT = 400;
const TANK_SIZE = 30;
const BULLET_SIZE = 4;
const BULLET_SPEED = 5;
const TANK_SPEED = 2;

const TankBattleGame: React.FC<GameProps> = ({ onGameEnd, onScoreUpdate }) => {
  const [playerTank, setPlayerTank] = useState<Tank>({
    x: 50,
    y: GAME_HEIGHT - 50,
    angle: 0,
    health: 100
  });
  const [enemies, setEnemies] = useState<Enemy[]>([]);
  const [bullets, setBullets] = useState<Bullet[]>([]);
  const [score, setScore] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [gameOver, setGameOver] = useState(false);

  const createEnemy = useCallback((id: number): Enemy => ({
    id,
    x: Math.random() * (GAME_WIDTH - TANK_SIZE),
    y: Math.random() * (GAME_HEIGHT / 2),
    angle: Math.random() * Math.PI * 2,
    health: 50,
    lastShot: 0
  }), []);

  const resetGame = () => {
    setPlayerTank({
      x: 50,
      y: GAME_HEIGHT - 50,
      angle: 0,
      health: 100
    });
    setEnemies([
      createEnemy(1),
      createEnemy(2),
      createEnemy(3)
    ]);
    setBullets([]);
    setScore(0);
    setIsPlaying(false);
    setGameOver(false);
  };

  const startGame = () => {
    setIsPlaying(true);
    setGameOver(false);
  };

  const movePlayerTank = useCallback((direction: 'up' | 'down' | 'left' | 'right') => {
    if (!isPlaying) return;
    
    setPlayerTank(prev => {
      let newX = prev.x;
      let newY = prev.y;
      let newAngle = prev.angle;

      switch (direction) {
        case 'up':
          newY = Math.max(TANK_SIZE / 2, prev.y - TANK_SPEED);
          newAngle = -Math.PI / 2;
          break;
        case 'down':
          newY = Math.min(GAME_HEIGHT - TANK_SIZE / 2, prev.y + TANK_SPEED);
          newAngle = Math.PI / 2;
          break;
        case 'left':
          newX = Math.max(TANK_SIZE / 2, prev.x - TANK_SPEED);
          newAngle = Math.PI;
          break;
        case 'right':
          newX = Math.min(GAME_WIDTH - TANK_SIZE / 2, prev.x + TANK_SPEED);
          newAngle = 0;
          break;
      }

      return { ...prev, x: newX, y: newY, angle: newAngle };
    });
  }, [isPlaying]);

  const shootBullet = useCallback((tank: Tank, owner: 'player' | 'enemy') => {
    const bullet: Bullet = {
      id: Date.now() + Math.random(),
      x: tank.x + Math.cos(tank.angle) * TANK_SIZE,
      y: tank.y + Math.sin(tank.angle) * TANK_SIZE,
      dx: Math.cos(tank.angle) * BULLET_SPEED,
      dy: Math.sin(tank.angle) * BULLET_SPEED,
      owner
    };
    
    setBullets(prev => [...prev, bullet]);
  }, []);

  const updateGame = useCallback(() => {
    if (!isPlaying || gameOver) return;

    // Update bullets
    setBullets(prevBullets => 
      prevBullets
        .map(bullet => ({
          ...bullet,
          x: bullet.x + bullet.dx,
          y: bullet.y + bullet.dy
        }))
        .filter(bullet => 
          bullet.x > 0 && bullet.x < GAME_WIDTH && 
          bullet.y > 0 && bullet.y < GAME_HEIGHT
        )
    );

    // Enemy AI
    setEnemies(prevEnemies => 
      prevEnemies.map(enemy => {
        const now = Date.now();
        const dx = playerTank.x - enemy.x;
        const dy = playerTank.y - enemy.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        // Move towards player
        const moveX = (dx / distance) * TANK_SPEED * 0.5;
        const moveY = (dy / distance) * TANK_SPEED * 0.5;
        
        const newX = Math.max(TANK_SIZE / 2, Math.min(GAME_WIDTH - TANK_SIZE / 2, enemy.x + moveX));
        const newY = Math.max(TANK_SIZE / 2, Math.min(GAME_HEIGHT - TANK_SIZE / 2, enemy.y + moveY));
        const newAngle = Math.atan2(dy, dx);
        
        // Shoot at player
        if (now - enemy.lastShot > 2000 && distance < 150) {
          shootBullet({ ...enemy, x: newX, y: newY, angle: newAngle }, 'enemy');
          return { ...enemy, x: newX, y: newY, angle: newAngle, lastShot: now };
        }
        
        return { ...enemy, x: newX, y: newY, angle: newAngle };
      })
    );

    // Check bullet collisions
    bullets.forEach(bullet => {
      const bulletRect = { x: bullet.x, y: bullet.y, width: BULLET_SIZE, height: BULLET_SIZE };
      
      if (bullet.owner === 'player') {
        // Check collision with enemies
        enemies.forEach(enemy => {
          const enemyRect = {
            x: enemy.x - TANK_SIZE / 2,
            y: enemy.y - TANK_SIZE / 2,
            width: TANK_SIZE,
            height: TANK_SIZE
          };
          
          if (bulletRect.x < enemyRect.x + enemyRect.width &&
              bulletRect.x + bulletRect.width > enemyRect.x &&
              bulletRect.y < enemyRect.y + enemyRect.height &&
              bulletRect.y + bulletRect.height > enemyRect.y) {
            
            const newScore = score + 10;
            setScore(newScore);
            onScoreUpdate(newScore);
            
            setEnemies(prev => prev.filter(e => e.id !== enemy.id));
            setBullets(prev => prev.filter(b => b.id !== bullet.id));
          }
        });
      } else {
        // Check collision with player
        const playerRect = {
          x: playerTank.x - TANK_SIZE / 2,
          y: playerTank.y - TANK_SIZE / 2,
          width: TANK_SIZE,
          height: TANK_SIZE
        };
        
        if (bulletRect.x < playerRect.x + playerRect.width &&
            bulletRect.x + bulletRect.width > playerRect.x &&
            bulletRect.y < playerRect.y + playerRect.height &&
            bulletRect.y + bulletRect.height > playerRect.y) {
          
          const newHealth = playerTank.health - 20;
          setPlayerTank(prev => ({ ...prev, health: newHealth }));
          setBullets(prev => prev.filter(b => b.id !== bullet.id));
          
          if (newHealth <= 0) {
            setGameOver(true);
            onGameEnd(score);
          }
        }
      }
    });

    // Check win condition
    if (enemies.length === 0) {
      const newScore = score + 100;
      setScore(newScore);
      onScoreUpdate(newScore);
      setEnemies([createEnemy(1), createEnemy(2), createEnemy(3)]);
    }
  }, [isPlaying, gameOver, bullets, enemies, playerTank, score, onGameEnd, onScoreUpdate, shootBullet, createEnemy]);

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
      ctx.fillStyle = '#2D5016';
      ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

      // Draw bullets
      ctx.fillStyle = '#FFFF00';
      bullets.forEach(bullet => {
        ctx.beginPath();
        ctx.arc(bullet.x, bullet.y, BULLET_SIZE / 2, 0, Math.PI * 2);
        ctx.fill();
      });

      // Draw enemies
      ctx.fillStyle = '#FF0000';
      enemies.forEach(enemy => {
        ctx.save();
        ctx.translate(enemy.x, enemy.y);
        ctx.rotate(enemy.angle);
        ctx.fillRect(-TANK_SIZE / 2, -TANK_SIZE / 2, TANK_SIZE, TANK_SIZE);
        ctx.fillRect(TANK_SIZE / 2 - 5, -2, 10, 4);
        ctx.restore();
      });

      // Draw player tank
      ctx.fillStyle = '#0066CC';
      ctx.save();
      ctx.translate(playerTank.x, playerTank.y);
      ctx.rotate(playerTank.angle);
      ctx.fillRect(-TANK_SIZE / 2, -TANK_SIZE / 2, TANK_SIZE, TANK_SIZE);
      ctx.fillRect(TANK_SIZE / 2 - 5, -2, 10, 4);
      ctx.restore();

      // Draw health bar
      ctx.fillStyle = '#FF0000';
      ctx.fillRect(10, 10, 100, 10);
      ctx.fillStyle = '#00FF00';
      ctx.fillRect(10, 10, playerTank.health, 10);
    };

    draw();
  }, [bullets, enemies, playerTank]);

  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      switch (e.code) {
        case 'KeyW':
          e.preventDefault();
          movePlayerTank('up');
          break;
        case 'KeyS':
          e.preventDefault();
          movePlayerTank('down');
          break;
        case 'KeyA':
          e.preventDefault();
          movePlayerTank('left');
          break;
        case 'KeyD':
          e.preventDefault();
          movePlayerTank('right');
          break;
        case 'KeyB':
          e.preventDefault();
          if (!isPlaying && !gameOver) {
            startGame();
          } else if (isPlaying) {
            shootBullet(playerTank, 'player');
          }
          break;
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [movePlayerTank, isPlaying, gameOver, shootBullet, playerTank]);

  return (
    <div className="flex flex-col items-center space-y-6">
      <div className="text-center">
        <h3 className="text-2xl font-bold text-white mb-2">Tank Battle</h3>
        <p className="text-gray-300 mb-4">
          {!isPlaying && !gameOver ? 'Press SPACE to start' : 'Destroy red tanks!'}
        </p>
        <div className="score-display">
          <span className="text-lg font-semibold">Score: {score}</span>
        </div>
        <div className="text-sm text-gray-300 mt-2">
          Health: {playerTank.health}/100
        </div>
      </div>

      <div className="relative">
        <canvas
          width={GAME_WIDTH}
          height={GAME_HEIGHT}
          className="border-2 border-white/30 rounded-lg bg-green-800"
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
              <div className="text-4xl mb-4">🚗</div>
              <div className="text-xl font-bold mb-4">Tank Battle</div>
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
      <div className="grid grid-cols-3 gap-2 w-60 sm:hidden">
        <div></div>
        <button
          className="game-button-secondary text-sm py-2"
          onClick={() => movePlayerTank('up')}
          disabled={!isPlaying}
        >
          W
        </button>
        <div></div>
        <button
          className="game-button-secondary text-sm py-2"
          onClick={() => movePlayerTank('left')}
          disabled={!isPlaying}
        >
          A
        </button>
        <button
          className="game-button text-sm py-2"
          onClick={() => {
            if (!isPlaying && !gameOver) startGame();
            else if (isPlaying) shootBullet(playerTank, 'player');
          }}
        >
          {!isPlaying ? 'Start' : 'B'}
        </button>
        <button
          className="game-button-secondary text-sm py-2"
          onClick={() => movePlayerTank('right')}
          disabled={!isPlaying}
        >
          D
        </button>
        <div></div>
        <button
          className="game-button-secondary text-sm py-2"
          onClick={() => movePlayerTank('down')}
          disabled={!isPlaying}
        >
          S
        </button>
        <div></div>
      </div>

      <div className="text-center text-sm text-gray-400 max-w-md">
        <p>🎮 Controls:</p>
        <p>• WASD: Move tank</p>
        <p>• B: Shoot / Start game</p>
        <p>• Destroy all red tanks to win!</p>
      </div>
    </div>
  );
};

export default TankBattleGame;
