import React, { useState, useEffect, useCallback } from 'react';
import { GameProps } from '../types/Game';

interface Zombie {
  id: number;
  x: number;
  y: number;
  speed: number;
  health: number;
  maxHealth: number;
}

interface Bullet {
  id: number;
  x: number;
  y: number;
  dx: number;
  dy: number;
}

interface Player {
  x: number;
  y: number;
  health: number;
  maxHealth: number;
  ammo: number;
  maxAmmo: number;
}

const ZombieSurvivalGame: React.FC<GameProps> = ({ onGameEnd, onScoreUpdate }) => {
  const [gameState, setGameState] = useState<'menu' | 'playing' | 'gameOver'>('menu');
  const [score, setScore] = useState(0);
  const [wave, setWave] = useState(1);
  const [zombies, setZombies] = useState<Zombie[]>([]);
  const [bullets, setBullets] = useState<Bullet[]>([]);
  const [player, setPlayer] = useState<Player>({
    x: 400,
    y: 300,
    health: 100,
    maxHealth: 100,
    ammo: 30,
    maxAmmo: 30
  });
  const [lastShot, setLastShot] = useState(0);
  const [zombieIdCounter, setZombieIdCounter] = useState(0);
  const [bulletIdCounter, setBulletIdCounter] = useState(0);

  const CANVAS_WIDTH = 800;
  const CANVAS_HEIGHT = 600;
  const PLAYER_SIZE = 20;
  const ZOMBIE_SIZE = 15;
  const BULLET_SIZE = 3;
  const SHOT_COOLDOWN = 200;

  const spawnZombie = useCallback(() => {
    const side = Math.floor(Math.random() * 4);
    let x, y;
    
    switch (side) {
      case 0: // Top
        x = Math.random() * CANVAS_WIDTH;
        y = -ZOMBIE_SIZE;
        break;
      case 1: // Right
        x = CANVAS_WIDTH + ZOMBIE_SIZE;
        y = Math.random() * CANVAS_HEIGHT;
        break;
      case 2: // Bottom
        x = Math.random() * CANVAS_WIDTH;
        y = CANVAS_HEIGHT + ZOMBIE_SIZE;
        break;
      default: // Left
        x = -ZOMBIE_SIZE;
        y = Math.random() * CANVAS_HEIGHT;
        break;
    }

    const newZombie: Zombie = {
      id: zombieIdCounter,
      x,
      y,
      speed: 0.5 + Math.random() * 0.5,
      health: 50 + wave * 10,
      maxHealth: 50 + wave * 10
    };

    setZombies(prev => [...prev, newZombie]);
    setZombieIdCounter(prev => prev + 1);
  }, [zombieIdCounter, wave]);

  const shoot = useCallback((targetX: number, targetY: number) => {
    if (player.ammo <= 0 || Date.now() - lastShot < SHOT_COOLDOWN) return;

    const dx = targetX - player.x;
    const dy = targetY - player.y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    const speed = 8;

    const newBullet: Bullet = {
      id: bulletIdCounter,
      x: player.x,
      y: player.y,
      dx: (dx / distance) * speed,
      dy: (dy / distance) * speed
    };

    setBullets(prev => [...prev, newBullet]);
    setBulletIdCounter(prev => prev + 1);
    setPlayer(prev => ({ ...prev, ammo: prev.ammo - 1 }));
    setLastShot(Date.now());
  }, [player.x, player.y, player.ammo, lastShot, bulletIdCounter]);

  const updateGame = useCallback(() => {
    if (gameState !== 'playing') return;

    // Update bullets
    setBullets(prev => prev.filter(bullet => {
      bullet.x += bullet.dx;
      bullet.y += bullet.dy;
      return bullet.x >= 0 && bullet.x <= CANVAS_WIDTH && 
             bullet.y >= 0 && bullet.y <= CANVAS_HEIGHT;
    }));

    // Update zombies
    setZombies(prev => prev.map(zombie => {
      const dx = player.x - zombie.x;
      const dy = player.y - zombie.y;
      const distance = Math.sqrt(dx * dx + dy * dy);
      
      if (distance > 0) {
        zombie.x += (dx / distance) * zombie.speed;
        zombie.y += (dy / distance) * zombie.speed;
      }
      
      return zombie;
    }));

    // Check bullet-zombie collisions
    setBullets(prev => {
      const remainingBullets = [...prev];
      setZombies(prevZombies => {
        return prevZombies.filter(zombie => {
          const hitBullet = remainingBullets.findIndex(bullet => {
            const distance = Math.sqrt(
              (bullet.x - zombie.x) ** 2 + (bullet.y - zombie.y) ** 2
            );
            return distance < ZOMBIE_SIZE;
          });

          if (hitBullet !== -1) {
            remainingBullets.splice(hitBullet, 1);
            zombie.health -= 25;
            if (zombie.health <= 0) {
              setScore(prev => prev + 10);
              onScoreUpdate(10);
              return false;
            }
          }
          return true;
        });
      });
      return remainingBullets;
    });

    // Check zombie-player collisions
    setPlayer(prev => {
      const hitZombie = zombies.find(zombie => {
        const distance = Math.sqrt(
          (zombie.x - prev.x) ** 2 + (zombie.y - prev.y) ** 2
        );
        return distance < PLAYER_SIZE + ZOMBIE_SIZE;
      });

      if (hitZombie) {
        const newHealth = prev.health - 1;
        if (newHealth <= 0) {
          setGameState('gameOver');
          onGameEnd(score);
        }
        return { ...prev, health: newHealth };
      }
      return prev;
    });

    // Spawn zombies periodically
    if (Math.random() < 0.02 + wave * 0.005) {
      spawnZombie();
    }

    // Reload ammo
    if (player.ammo === 0 && Math.random() < 0.01) {
      setPlayer(prev => ({ ...prev, ammo: prev.maxAmmo }));
    }
  }, [gameState, player, zombies, score, spawnZombie, onGameEnd, onScoreUpdate]);

  const startGame = useCallback(() => {
    setGameState('playing');
    setScore(0);
    setWave(1);
    setZombies([]);
    setBullets([]);
    setPlayer({
      x: 400,
      y: 300,
      health: 100,
      maxHealth: 100,
      ammo: 30,
      maxAmmo: 30
    });
  }, []);

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (gameState !== 'playing') return;

    const moveSpeed = 5;
    setPlayer(prev => {
      let newX = prev.x;
      let newY = prev.y;

      switch (e.key.toLowerCase()) {
        case 'w':
          newY = Math.max(PLAYER_SIZE, prev.y - moveSpeed);
          break;
        case 's':
          newY = Math.min(CANVAS_HEIGHT - PLAYER_SIZE, prev.y + moveSpeed);
          break;
        case 'a':
          newX = Math.max(PLAYER_SIZE, prev.x - moveSpeed);
          break;
        case 'd':
          newX = Math.min(CANVAS_WIDTH - PLAYER_SIZE, prev.x + moveSpeed);
          break;
        case 'b':
          // Shoot towards mouse position (will be handled by mouse events)
          break;
      }

      return { ...prev, x: newX, y: newY };
    });
  }, [gameState]);

  const handleMouseDown = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
    if (gameState !== 'playing') return;
    
    const rect = e.currentTarget.getBoundingClientRect();
    const targetX = e.clientX - rect.left;
    const targetY = e.clientY - rect.top;
    shoot(targetX, targetY);
  }, [gameState, shoot]);

  const handleTouchStart = useCallback((e: React.TouchEvent<HTMLCanvasElement>) => {
    if (gameState !== 'playing') return;
    
    e.preventDefault();
    const rect = e.currentTarget.getBoundingClientRect();
    const touch = e.touches[0];
    const targetX = touch.clientX - rect.left;
    const targetY = touch.clientY - rect.top;
    shoot(targetX, targetY);
  }, [gameState, shoot]);

  useEffect(() => {
    const gameLoop = setInterval(updateGame, 16);
    return () => clearInterval(gameLoop);
  }, [updateGame]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  const draw = useCallback((ctx: CanvasRenderingContext2D) => {
    // Clear canvas
    ctx.fillStyle = '#1a1a2e';
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    // Draw player
    ctx.fillStyle = '#e53e3e';
    ctx.beginPath();
    ctx.arc(player.x, player.y, PLAYER_SIZE, 0, Math.PI * 2);
    ctx.fill();

    // Draw health bar
    ctx.fillStyle = '#2d3748';
    ctx.fillRect(10, 10, 200, 20);
    ctx.fillStyle = '#e53e3e';
    ctx.fillRect(10, 10, (player.health / player.maxHealth) * 200, 20);

    // Draw ammo
    ctx.fillStyle = '#ffffff';
    ctx.font = '16px Arial';
    ctx.fillText(`Ammo: ${player.ammo}`, 10, 50);

    // Draw score
    ctx.fillText(`Score: ${score}`, 10, 70);

    // Draw zombies
    zombies.forEach(zombie => {
      ctx.fillStyle = '#38a169';
      ctx.beginPath();
      ctx.arc(zombie.x, zombie.y, ZOMBIE_SIZE, 0, Math.PI * 2);
      ctx.fill();

      // Health bar
      ctx.fillStyle = '#2d3748';
      ctx.fillRect(zombie.x - 10, zombie.y - 20, 20, 4);
      ctx.fillStyle = '#38a169';
      ctx.fillRect(zombie.x - 10, zombie.y - 20, (zombie.health / zombie.maxHealth) * 20, 4);
    });

    // Draw bullets
    bullets.forEach(bullet => {
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.arc(bullet.x, bullet.y, BULLET_SIZE, 0, Math.PI * 2);
      ctx.fill();
    });
  }, [player, zombies, bullets, score]);

  useEffect(() => {
    const canvas = document.getElementById('zombie-canvas') as HTMLCanvasElement;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    draw(ctx);
  }, [draw]);

  if (gameState === 'menu') {
    return (
      <div className="text-center">
        <h2 className="text-2xl font-bold text-gradient mb-4">🩸 Zombie Survival</h2>
        <p className="text-red-200 mb-6">Survive the zombie apocalypse! Use WASD to move and B to shoot.</p>
        <button onClick={startGame} className="game-button">
          Start Survival
        </button>
      </div>
    );
  }

  if (gameState === 'gameOver') {
    return (
      <div className="text-center">
        <h2 className="text-2xl font-bold text-gradient mb-4">💀 Game Over!</h2>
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
        <h3 className="text-xl font-bold text-gradient">🩸 Zombie Survival</h3>
        <p className="text-red-200 text-sm">WASD: Move | B: Shoot | Survive!</p>
      </div>
      
      <canvas
        id="zombie-canvas"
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

export default ZombieSurvivalGame;
