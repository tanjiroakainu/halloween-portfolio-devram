import React, { useState, useEffect, useCallback } from 'react';
import { GameProps } from '../types/Game';

interface Ship {
  x: number;
  y: number;
  health: number;
  maxHealth: number;
  speed: number;
}

interface Bullet {
  id: number;
  x: number;
  y: number;
  dx: number;
  dy: number;
  type: 'player' | 'enemy';
}

interface Enemy {
  id: number;
  x: number;
  y: number;
  health: number;
  maxHealth: number;
  speed: number;
  shootCooldown: number;
  lastShot: number;
}

interface PowerUp {
  id: number;
  x: number;
  y: number;
  type: 'health' | 'rapid' | 'shield';
  dy: number;
}

const SpaceShooterGame: React.FC<GameProps> = ({ onGameEnd, onScoreUpdate }) => {
  const [gameState, setGameState] = useState<'menu' | 'playing' | 'gameOver'>('menu');
  const [score, setScore] = useState(0);
  const [wave, setWave] = useState(1);
  const [player, setPlayer] = useState<Ship>({
    x: 400,
    y: 500,
    health: 100,
    maxHealth: 100,
    speed: 5
  });
  const [enemies, setEnemies] = useState<Enemy[]>([]);
  const [bullets, setBullets] = useState<Bullet[]>([]);
  const [powerUps, setPowerUps] = useState<PowerUp[]>([]);
  const [lastShot, setLastShot] = useState(0);
  const [rapidFire, setRapidFire] = useState(false);
  const [shield, setShield] = useState(false);
  const [shieldTime, setShieldTime] = useState(0);

  const CANVAS_WIDTH = 800;
  const CANVAS_HEIGHT = 600;
  const SHIP_SIZE = 20;
  const ENEMY_SIZE = 15;
  const BULLET_SIZE = 3;
  const SHOT_COOLDOWN = 200;
  const RAPID_FIRE_COOLDOWN = 100;

  const spawnEnemy = useCallback(() => {
    const newEnemy: Enemy = {
      id: Date.now() + Math.random(),
      x: Math.random() * (CANVAS_WIDTH - ENEMY_SIZE),
      y: -ENEMY_SIZE,
      health: 30 + wave * 10,
      maxHealth: 30 + wave * 10,
      speed: 1 + wave * 0.5,
      shootCooldown: 2000 - wave * 100,
      lastShot: 0
    };

    setEnemies(prev => [...prev, newEnemy]);
  }, [wave]);

  const spawnPowerUp = useCallback(() => {
    const types: ('health' | 'rapid' | 'shield')[] = ['health', 'rapid', 'shield'];
    const type = types[Math.floor(Math.random() * types.length)];

    const newPowerUp: PowerUp = {
      id: Date.now() + Math.random(),
      x: Math.random() * (CANVAS_WIDTH - 20),
      y: -20,
      type,
      dy: 2
    };

    setPowerUps(prev => [...prev, newPowerUp]);
  }, []);

  const shoot = useCallback((fromX: number, fromY: number, type: 'player' | 'enemy', targetX?: number, targetY?: number) => {
    const now = Date.now();
    
    if (type === 'player') {
      if (now - lastShot < (rapidFire ? RAPID_FIRE_COOLDOWN : SHOT_COOLDOWN)) return;
      setLastShot(now);
    }

    let dx = 0;
    let dy = type === 'player' ? -8 : 4;

    if (type === 'enemy' && targetX !== undefined && targetY !== undefined) {
      const distance = Math.sqrt((targetX - fromX) ** 2 + (targetY - fromY) ** 2);
      dx = ((targetX - fromX) / distance) * 4;
      dy = ((targetY - fromY) / distance) * 4;
    }

    const newBullet: Bullet = {
      id: Date.now() + Math.random(),
      x: fromX,
      y: fromY,
      dx,
      dy,
      type
    };

    setBullets(prev => [...prev, newBullet]);
  }, [lastShot, rapidFire]);

  const updateGame = useCallback(() => {
    if (gameState !== 'playing') return;

    // Update bullets
    setBullets(prev => prev.filter(bullet => {
      bullet.x += bullet.dx;
      bullet.y += bullet.dy;
      return bullet.x >= 0 && bullet.x <= CANVAS_WIDTH && 
             bullet.y >= 0 && bullet.y <= CANVAS_HEIGHT;
    }));

    // Update enemies
    setEnemies(prev => prev.map(enemy => {
      enemy.y += enemy.speed;

      // Enemy shooting
      if (Date.now() - enemy.lastShot > enemy.shootCooldown) {
        shoot(enemy.x + ENEMY_SIZE / 2, enemy.y + ENEMY_SIZE, 'enemy', player.x + SHIP_SIZE / 2, player.y + SHIP_SIZE / 2);
        enemy.lastShot = Date.now();
      }

      return enemy;
    }).filter(enemy => enemy.y < CANVAS_HEIGHT + ENEMY_SIZE));

    // Update power-ups
    setPowerUps(prev => prev.map(powerUp => {
      powerUp.y += powerUp.dy;
      return powerUp;
    }).filter(powerUp => powerUp.y < CANVAS_HEIGHT + 20));

    // Check bullet collisions
    setBullets(prev => {
      const remainingBullets = [...prev];
      
      // Player bullets vs enemies
      setEnemies(prevEnemies => {
        return prevEnemies.filter(enemy => {
          const hitBullet = remainingBullets.findIndex(bullet => 
            bullet.type === 'player' &&
            bullet.x >= enemy.x && bullet.x <= enemy.x + ENEMY_SIZE &&
            bullet.y >= enemy.y && bullet.y <= enemy.y + ENEMY_SIZE
          );

          if (hitBullet !== -1) {
            remainingBullets.splice(hitBullet, 1);
            enemy.health -= 25;
            if (enemy.health <= 0) {
              setScore(prev => prev + 20);
              onScoreUpdate(20);
              return false;
            }
          }
          return true;
        });
      });

      // Enemy bullets vs player
      const hitPlayer = remainingBullets.find(bullet => 
        bullet.type === 'enemy' &&
        bullet.x >= player.x && bullet.x <= player.x + SHIP_SIZE &&
        bullet.y >= player.y && bullet.y <= player.y + SHIP_SIZE
      );

      if (hitPlayer && !shield) {
        setPlayer(prev => {
          const newHealth = prev.health - 20;
          if (newHealth <= 0) {
            setGameState('gameOver');
            onGameEnd(score);
          }
          return { ...prev, health: newHealth };
        });
        remainingBullets.splice(remainingBullets.indexOf(hitPlayer), 1);
      }

      return remainingBullets;
    });

    // Check power-up collisions
    setPowerUps(prev => {
      return prev.filter(powerUp => {
        const distance = Math.sqrt(
          (powerUp.x - player.x) ** 2 + (powerUp.y - player.y) ** 2
        );

        if (distance < 30) {
          switch (powerUp.type) {
            case 'health':
              setPlayer(prev => ({ ...prev, health: Math.min(prev.maxHealth, prev.health + 30) }));
              break;
            case 'rapid':
              setRapidFire(true);
              setTimeout(() => setRapidFire(false), 10000);
              break;
            case 'shield':
              setShield(true);
              setShieldTime(10000);
              setTimeout(() => setShield(false), 10000);
              break;
          }
          setScore(prev => prev + 10);
          onScoreUpdate(10);
          return false;
        }
        return true;
      });
    });

    // Spawn enemies and power-ups
    if (Math.random() < 0.02 + wave * 0.005) {
      spawnEnemy();
    }
    if (Math.random() < 0.005) {
      spawnPowerUp();
    }

    // Update shield timer
    if (shield && shieldTime > 0) {
      setShieldTime(prev => prev - 16);
    }
  }, [gameState, player, score, shoot, spawnEnemy, spawnPowerUp, onGameEnd, onScoreUpdate, shield, shieldTime]);

  const startGame = useCallback(() => {
    setGameState('playing');
    setScore(0);
    setWave(1);
    setPlayer({
      x: 400,
      y: 500,
      health: 100,
      maxHealth: 100,
      speed: 5
    });
    setEnemies([]);
    setBullets([]);
    setPowerUps([]);
    setRapidFire(false);
    setShield(false);
    setShieldTime(0);
  }, []);

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (gameState !== 'playing') return;

    const moveSpeed = player.speed;
    setPlayer(prev => {
      let newX = prev.x;
      let newY = prev.y;

      switch (e.key.toLowerCase()) {
        case 'w':
          newY = Math.max(0, prev.y - moveSpeed);
          break;
        case 's':
          newY = Math.min(CANVAS_HEIGHT - SHIP_SIZE, prev.y + moveSpeed);
          break;
        case 'a':
          newX = Math.max(0, prev.x - moveSpeed);
          break;
        case 'd':
          newX = Math.min(CANVAS_WIDTH - SHIP_SIZE, prev.x + moveSpeed);
          break;
        case 'b':
          shoot(prev.x + SHIP_SIZE / 2, prev.y, 'player');
          break;
      }

      return { ...prev, x: newX, y: newY };
    });
  }, [gameState, player.speed, shoot]);

  const handleMouseDown = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
    if (gameState !== 'playing') return;
    shoot(player.x + SHIP_SIZE / 2, player.y, 'player');
  }, [gameState, player, shoot]);

  const handleTouchStart = useCallback((e: React.TouchEvent<HTMLCanvasElement>) => {
    if (gameState !== 'playing') return;
    e.preventDefault();
    shoot(player.x + SHIP_SIZE / 2, player.y, 'player');
  }, [gameState, player, shoot]);

  useEffect(() => {
    const gameLoop = setInterval(updateGame, 16);
    return () => clearInterval(gameLoop);
  }, [updateGame]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  const draw = useCallback((ctx: CanvasRenderingContext2D) => {
    // Clear canvas with starfield
    ctx.fillStyle = '#0f0f23';
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    // Draw stars
    ctx.fillStyle = '#ffffff';
    for (let i = 0; i < 100; i++) {
      const x = (i * 7) % CANVAS_WIDTH;
      const y = (i * 11) % CANVAS_HEIGHT;
      ctx.fillRect(x, y, 1, 1);
    }

    // Draw player ship
    ctx.fillStyle = shield ? '#9f7aea' : '#38a169';
    ctx.fillRect(player.x, player.y, SHIP_SIZE, SHIP_SIZE);

    // Draw shield effect
    if (shield) {
      ctx.strokeStyle = '#9f7aea';
      ctx.lineWidth = 3;
      ctx.strokeRect(player.x - 5, player.y - 5, SHIP_SIZE + 10, SHIP_SIZE + 10);
    }

    // Draw enemies
    enemies.forEach(enemy => {
      ctx.fillStyle = '#e53e3e';
      ctx.fillRect(enemy.x, enemy.y, ENEMY_SIZE, ENEMY_SIZE);

      // Health bar
      ctx.fillStyle = '#2d3748';
      ctx.fillRect(enemy.x, enemy.y - 8, ENEMY_SIZE, 4);
      ctx.fillStyle = '#e53e3e';
      ctx.fillRect(enemy.x, enemy.y - 8, (enemy.health / enemy.maxHealth) * ENEMY_SIZE, 4);
    });

    // Draw bullets
    bullets.forEach(bullet => {
      ctx.fillStyle = bullet.type === 'player' ? '#fbbf24' : '#e53e3e';
      ctx.beginPath();
      ctx.arc(bullet.x, bullet.y, BULLET_SIZE, 0, Math.PI * 2);
      ctx.fill();
    });

    // Draw power-ups
    powerUps.forEach(powerUp => {
      switch (powerUp.type) {
        case 'health':
          ctx.fillStyle = '#38a169';
          break;
        case 'rapid':
          ctx.fillStyle = '#fbbf24';
          break;
        case 'shield':
          ctx.fillStyle = '#9f7aea';
          break;
      }
      ctx.fillRect(powerUp.x, powerUp.y, 20, 20);
    });

    // Draw UI
    ctx.fillStyle = '#ffffff';
    ctx.font = '16px Arial';
    ctx.fillText(`Score: ${score}`, 10, 25);
    ctx.fillText(`Wave: ${wave}`, 10, 45);
    ctx.fillText(`Health: ${player.health}`, 10, 65);

    // Health bar
    ctx.fillStyle = '#2d3748';
    ctx.fillRect(10, 70, 200, 20);
    ctx.fillStyle = '#38a169';
    ctx.fillRect(10, 70, (player.health / player.maxHealth) * 200, 20);

    // Power-up indicators
    if (rapidFire) {
      ctx.fillStyle = '#fbbf24';
      ctx.fillText('RAPID FIRE!', CANVAS_WIDTH - 120, 25);
    }
    if (shield) {
      ctx.fillStyle = '#9f7aea';
      ctx.fillText(`SHIELD: ${Math.ceil(shieldTime / 1000)}s`, CANVAS_WIDTH - 120, 45);
    }
  }, [player, enemies, bullets, powerUps, score, wave, shield, shieldTime, rapidFire]);

  useEffect(() => {
    const canvas = document.getElementById('space-canvas') as HTMLCanvasElement;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    draw(ctx);
  }, [draw]);

  if (gameState === 'menu') {
    return (
      <div className="text-center">
        <h2 className="text-2xl font-bold text-gradient mb-4">🚀 Space Shooter</h2>
        <p className="text-red-200 mb-6">Defend against waves of enemies! Use WASD to move and B to shoot.</p>
        <button onClick={startGame} className="game-button">
          Start Mission
        </button>
      </div>
    );
  }

  if (gameState === 'gameOver') {
    return (
      <div className="text-center">
        <h2 className="text-2xl font-bold text-gradient mb-4">💥 Mission Failed!</h2>
        <p className="text-red-200 mb-4">Final Score: {score}</p>
        <button onClick={startGame} className="game-button">
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="text-center">
      <div className="mb-4">
        <h3 className="text-xl font-bold text-gradient">🚀 Space Shooter</h3>
        <p className="text-red-200 text-sm">WASD: Move | B: Shoot | Collect power-ups!</p>
      </div>
      
      <canvas
        id="space-canvas"
        width={CANVAS_WIDTH}
        height={CANVAS_HEIGHT}
        className="border-2 border-red-400/30 rounded-lg mx-auto"
        onMouseDown={handleMouseDown}
        onTouchStart={handleTouchStart}
        style={{ touchAction: 'none' }}
      />
      
      {/* Mobile Controls */}
      <div className="mt-4 flex justify-center space-x-4">
        <div className="flex flex-col space-y-2">
          <button className="w-12 h-12 bg-red-500/20 border border-red-400/30 rounded text-white font-bold">W</button>
          <div className="flex space-x-2">
            <button className="w-12 h-12 bg-red-500/20 border border-red-400/30 rounded text-white font-bold">A</button>
            <button className="w-12 h-12 bg-red-500/20 border border-red-400/30 rounded text-white font-bold">S</button>
            <button className="w-12 h-12 bg-red-500/20 border border-red-400/30 rounded text-white font-bold">D</button>
          </div>
        </div>
        <button className="w-16 h-16 bg-purple-500/20 border border-purple-400/30 rounded text-white font-bold text-lg">B</button>
      </div>
    </div>
  );
};

export default SpaceShooterGame;
