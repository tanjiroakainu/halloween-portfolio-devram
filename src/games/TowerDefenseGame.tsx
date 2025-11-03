import React, { useState, useEffect, useCallback } from 'react';
import { GameProps } from '../types/Game';

interface Enemy {
  id: number;
  x: number;
  y: number;
  health: number;
  maxHealth: number;
  speed: number;
  pathIndex: number;
  type: 'basic' | 'fast' | 'tank';
}

interface Tower {
  id: number;
  x: number;
  y: number;
  type: 'basic' | 'rapid' | 'heavy';
  damage: number;
  range: number;
  cooldown: number;
  lastShot: number;
}

interface Projectile {
  id: number;
  x: number;
  y: number;
  targetX: number;
  targetY: number;
  damage: number;
  speed: number;
}

const GAME_WIDTH = 400;
const GAME_HEIGHT = 500;
const TOWER_SIZE = 30;
const ENEMY_SIZE = 20;
const PROJECTILE_SIZE = 4;

const TowerDefenseGame: React.FC<GameProps> = ({ onGameEnd, onScoreUpdate }) => {
  const [enemies, setEnemies] = useState<Enemy[]>([]);
  const [towers, setTowers] = useState<Tower[]>([]);
  const [projectiles, setProjectiles] = useState<Projectile[]>([]);
  const [money, setMoney] = useState(100);
  const [lives, setLives] = useState(20);
  const [wave, setWave] = useState(1);
  const [score, setScore] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [selectedTowerType, setSelectedTowerType] = useState<'basic' | 'rapid' | 'heavy'>('basic');

  const path = [
    { x: 0, y: 250 },
    { x: 100, y: 250 },
    { x: 100, y: 150 },
    { x: 200, y: 150 },
    { x: 200, y: 350 },
    { x: 300, y: 350 },
    { x: 300, y: 100 },
    { x: 400, y: 100 }
  ];

  const createEnemy = useCallback((type: 'basic' | 'fast' | 'tank'): Enemy => {
    const stats = {
      basic: { health: 50, speed: 0.3 },
      fast: { health: 30, speed: 0.6 },
      tank: { health: 100, speed: 0.15 }
    };
    
    return {
      id: Date.now() + Math.random(),
      x: path[0].x,
      y: path[0].y,
      health: stats[type].health,
      maxHealth: stats[type].health,
      speed: stats[type].speed,
      pathIndex: 0,
      type
    };
  }, [path]);

  const createTower = useCallback((x: number, y: number, type: 'basic' | 'rapid' | 'heavy'): Tower => {
    const stats = {
      basic: { damage: 20, range: 80, cooldown: 1000 },
      rapid: { damage: 10, range: 60, cooldown: 500 },
      heavy: { damage: 50, range: 100, cooldown: 2000 }
    };
    
    return {
      id: Date.now() + Math.random(),
      x,
      y,
      type,
      damage: stats[type].damage,
      range: stats[type].range,
      cooldown: stats[type].cooldown,
      lastShot: 0
    };
  }, []);

  const resetGame = () => {
    setEnemies([]);
    setTowers([]);
    setProjectiles([]);
    setMoney(100);
    setLives(20);
    setWave(1);
    setScore(0);
    setIsPlaying(false);
    setGameOver(false);
  };

  const startGame = () => {
    setIsPlaying(true);
    setGameOver(false);
  };

  const placeTower = useCallback((x: number, y: number) => {
    if (!isPlaying) return;
    
    const towerCosts = { basic: 20, rapid: 30, heavy: 50 };
    const cost = towerCosts[selectedTowerType];
    
    if (money >= cost) {
      // Check if position is valid (not on path, not too close to other towers)
      const onPath = path.some(point => Math.abs(point.x - x) < 40 && Math.abs(point.y - y) < 40);
      const tooClose = towers.some(tower => Math.abs(tower.x - x) < 40 && Math.abs(tower.y - y) < 40);
      
      if (!onPath && !tooClose) {
        setTowers(prev => [...prev, createTower(x, y, selectedTowerType)]);
        setMoney(prev => prev - cost);
      }
    }
  }, [isPlaying, money, selectedTowerType, towers, createTower]);

  const updateGame = useCallback(() => {
    if (!isPlaying || gameOver) return;

    // Update enemies
    setEnemies(prevEnemies => {
      return prevEnemies.map(enemy => {
        if (enemy.pathIndex >= path.length - 1) {
          const newLives = lives - 1;
          setLives(newLives);
          if (newLives <= 0) {
            setGameOver(true);
            onGameEnd(score);
          }
          return null;
        }
        
        const nextPoint = path[enemy.pathIndex + 1];
        const dx = nextPoint.x - enemy.x;
        const dy = nextPoint.y - enemy.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        if (distance < enemy.speed) {
          return {
            ...enemy,
            x: nextPoint.x,
            y: nextPoint.y,
            pathIndex: enemy.pathIndex + 1
          };
        } else {
          return {
            ...enemy,
            x: enemy.x + (dx / distance) * enemy.speed,
            y: enemy.y + (dy / distance) * enemy.speed
          };
        }
      }).filter(enemy => enemy !== null) as Enemy[];
    });

    // Tower shooting
    setTowers(prevTowers => {
      const now = Date.now();
      return prevTowers.map(tower => {
        if (now - tower.lastShot < tower.cooldown) return tower;
        
        const target = enemies.find(enemy => {
          const distance = Math.sqrt((enemy.x - tower.x) ** 2 + (enemy.y - tower.y) ** 2);
          return distance <= tower.range;
        });
        
        if (target) {
          const projectile: Projectile = {
            id: Date.now() + Math.random(),
            x: tower.x,
            y: tower.y,
            targetX: target.x,
            targetY: target.y,
            damage: tower.damage,
            speed: 5
          };
          setProjectiles(prev => [...prev, projectile]);
          
          return { ...tower, lastShot: now };
        }
        
        return tower;
      });
    });

    // Update projectiles
    setProjectiles(prevProjectiles => {
      return prevProjectiles.map(projectile => {
        const dx = projectile.targetX - projectile.x;
        const dy = projectile.targetY - projectile.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        if (distance < projectile.speed) {
          // Hit target
          setEnemies(prevEnemies => {
            return prevEnemies.map(enemy => {
              const enemyDistance = Math.sqrt((enemy.x - projectile.targetX) ** 2 + (enemy.y - projectile.targetY) ** 2);
              if (enemyDistance < ENEMY_SIZE) {
                const newHealth = enemy.health - projectile.damage;
                if (newHealth <= 0) {
                  const newScore = score + (enemy.type === 'basic' ? 10 : enemy.type === 'fast' ? 15 : 20);
                  setScore(newScore);
                  onScoreUpdate(newScore);
                  setMoney(prev => prev + (enemy.type === 'basic' ? 5 : enemy.type === 'fast' ? 8 : 12));
                  return null;
                }
                return { ...enemy, health: newHealth };
              }
              return enemy;
            }).filter(enemy => enemy !== null) as Enemy[];
          });
          return null;
        }
        
        return {
          ...projectile,
          x: projectile.x + (dx / distance) * projectile.speed,
          y: projectile.y + (dy / distance) * projectile.speed
        };
      }).filter(projectile => projectile !== null) as Projectile[];
    });

    // Spawn new enemies
    if (Math.random() < 0.02) {
      const enemyTypes: ('basic' | 'fast' | 'tank')[] = ['basic', 'fast', 'tank'];
      const type = enemyTypes[Math.floor(Math.random() * enemyTypes.length)];
      setEnemies(prev => [...prev, createEnemy(type)]);
    }
  }, [isPlaying, gameOver, lives, score, onGameEnd, enemies, towers, createEnemy]);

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

      // Draw path
      ctx.strokeStyle = '#7f1d1d';
      ctx.lineWidth = 40;
      ctx.beginPath();
      ctx.moveTo(path[0].x, path[0].y);
      for (let i = 1; i < path.length; i++) {
        ctx.lineTo(path[i].x, path[i].y);
      }
      ctx.stroke();

      // Draw towers
      towers.forEach(tower => {
        const colors = { basic: '#e53e3e', rapid: '#9f7aea', heavy: '#dc2626' };
        ctx.fillStyle = colors[tower.type];
        ctx.beginPath();
        ctx.arc(tower.x, tower.y, TOWER_SIZE / 2, 0, Math.PI * 2);
        ctx.fill();
      });

      // Draw enemies
      enemies.forEach(enemy => {
        const colors = { basic: '#ef4444', fast: '#f97316', tank: '#dc2626' };
        ctx.fillStyle = colors[enemy.type];
        ctx.beginPath();
        ctx.arc(enemy.x, enemy.y, ENEMY_SIZE / 2, 0, Math.PI * 2);
        ctx.fill();
        
        // Health bar
        ctx.fillStyle = '#dc2626';
        ctx.fillRect(enemy.x - 15, enemy.y - 25, 30, 4);
        ctx.fillStyle = '#22c55e';
        ctx.fillRect(enemy.x - 15, enemy.y - 25, (enemy.health / enemy.maxHealth) * 30, 4);
      });

      // Draw projectiles
      ctx.fillStyle = '#fbbf24';
      projectiles.forEach(projectile => {
        ctx.beginPath();
        ctx.arc(projectile.x, projectile.y, PROJECTILE_SIZE, 0, Math.PI * 2);
        ctx.fill();
      });
    };

    draw();
  }, [towers, enemies, projectiles]);

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    placeTower(x, y);
  };

  return (
    <div className="flex flex-col items-center space-y-6">
      <div className="text-center">
        <h3 className="text-2xl font-bold text-white mb-2">Tower Defense</h3>
        <p className="text-gray-300 mb-4">
          {!isPlaying && !gameOver ? 'Press START to begin' : 'Place towers to defend!'}
        </p>
        <div className="flex justify-center space-x-6">
          <div className="score-display">
            <span className="text-lg font-semibold">Score: {score}</span>
          </div>
          <div className="score-display">
            <span className="text-lg font-semibold">Money: ${money}</span>
          </div>
          <div className="score-display">
            <span className="text-lg font-semibold">Lives: {lives}</span>
          </div>
        </div>
      </div>

      <div className="relative">
        <canvas
          width={GAME_WIDTH}
          height={GAME_HEIGHT}
          className="border-2 border-red-400/30 rounded-lg bg-gradient-to-br from-red-900/20 to-purple-900/20"
          onClick={handleCanvasClick}
        />

        {gameOver && (
          <div className="absolute inset-0 bg-black/50 flex items-center justify-center rounded-lg">
            <div className="text-center text-white">
              <div className="text-4xl mb-2">🏰</div>
              <div className="text-xl font-bold">Game Over!</div>
              <div className="text-sm text-gray-300">Final Score: {score}</div>
            </div>
          </div>
        )}

        {!isPlaying && !gameOver && (
          <div className="absolute inset-0 bg-black/50 flex items-center justify-center rounded-lg">
            <div className="text-center text-white">
              <div className="text-4xl mb-4">🏰</div>
              <div className="text-xl font-bold mb-4">Tower Defense</div>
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

      {/* Tower Selection */}
      <div className="flex space-x-4">
        <button
          onClick={() => setSelectedTowerType('basic')}
          className={`px-4 py-2 rounded ${
            selectedTowerType === 'basic' 
              ? 'bg-red-600 text-white' 
              : 'bg-red-500/20 text-red-200 border border-red-400/30'
          }`}
        >
          Basic ($20)
        </button>
        <button
          onClick={() => setSelectedTowerType('rapid')}
          className={`px-4 py-2 rounded ${
            selectedTowerType === 'rapid' 
              ? 'bg-purple-600 text-white' 
              : 'bg-purple-500/20 text-purple-200 border border-purple-400/30'
          }`}
        >
          Rapid ($30)
        </button>
        <button
          onClick={() => setSelectedTowerType('heavy')}
          className={`px-4 py-2 rounded ${
            selectedTowerType === 'heavy' 
              ? 'bg-red-700 text-white' 
              : 'bg-red-600/20 text-red-200 border border-red-500/30'
          }`}
        >
          Heavy ($50)
        </button>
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

      {/* Mobile Instructions */}
      <div className="text-center text-sm text-gray-400 max-w-md sm:hidden">
        <p>📱 Mobile: Tap to place towers</p>
        <p>Select tower type first!</p>
      </div>

      <div className="text-center text-sm text-gray-400 max-w-md">
        <p>🎮 How to Play:</p>
        <p>• Click to place towers</p>
        <p>• Red = Basic (20 damage)</p>
        <p>• Cyan = Rapid (10 damage, fast)</p>
        <p>• Blue = Heavy (50 damage, slow)</p>
        <p>• Don't let enemies reach the end!</p>
      </div>
    </div>
  );
};

export default TowerDefenseGame;
