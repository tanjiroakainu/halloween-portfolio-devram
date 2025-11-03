import React, { useState, useEffect, useCallback } from 'react';
import { GameProps } from '../types/Game';

interface Position {
  x: number;
  y: number;
}

interface Enemy {
  id: number;
  x: number;
  y: number;
  health: number;
  speed: number;
}

interface Projectile {
  id: number;
  x: number;
  y: number;
  direction: 'up' | 'down';
  speed: number;
}

const GAME_WIDTH = 400;
const GAME_HEIGHT = 500;
const PLAYER_SIZE = 40;
const ENEMY_SIZE = 30;

const SpaceInvadersGame: React.FC<GameProps> = ({ onGameEnd, onScoreUpdate }) => {
  const [player, setPlayer] = useState<Position>({ x: GAME_WIDTH / 2, y: GAME_HEIGHT - 50 });
  const [enemies, setEnemies] = useState<Enemy[]>([]);
  const [projectiles, setProjectiles] = useState<Projectile[]>([]);
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [gameOver, setGameOver] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [keys, setKeys] = useState<{ [key: string]: boolean }>({});

  const createEnemies = useCallback((): Enemy[] => {
    const enemyRows = 5;
    const enemiesPerRow = 8;
    const enemies: Enemy[] = [];
    
    for (let row = 0; row < enemyRows; row++) {
      for (let col = 0; col < enemiesPerRow; col++) {
        enemies.push({
          id: row * enemiesPerRow + col,
          x: 50 + col * 40,
          y: 50 + row * 40,
          health: 1,
          speed: 1
        });
      }
    }
    
    return enemies;
  }, []);

  const resetGame = () => {
    setPlayer({ x: GAME_WIDTH / 2, y: GAME_HEIGHT - 50 });
    setEnemies([]);
    setProjectiles([]);
    setScore(0);
    setLives(3);
    setGameOver(false);
    setIsPlaying(false);
  };

  const startGame = () => {
    setIsPlaying(true);
    setEnemies(createEnemies());
  };

  const updateGame = useCallback(() => {
    if (!isPlaying || gameOver) return;

    // Update player position
    setPlayer(prevPlayer => {
      let newX = prevPlayer.x;
      
      if (keys['KeyA'] || keys['a'] || keys['A']) {
        newX = Math.max(PLAYER_SIZE / 2, newX - 5);
      }
      if (keys['KeyD'] || keys['d'] || keys['D']) {
        newX = Math.min(GAME_WIDTH - PLAYER_SIZE / 2, newX + 5);
      }
      
      return { ...prevPlayer, x: newX };
    });

    // Update projectiles
    setProjectiles(prevProjectiles => 
      prevProjectiles
        .map(projectile => ({
          ...projectile,
          y: projectile.direction === 'up' 
            ? projectile.y - projectile.speed 
            : projectile.y + projectile.speed
        }))
        .filter(projectile => projectile.y > 0 && projectile.y < GAME_HEIGHT)
    );

    // Update enemies
    setEnemies(prevEnemies => {
      if (prevEnemies.length === 0) {
        setGameOver(true);
        onGameEnd(score + 1000);
        return prevEnemies;
      }

      // Check if any enemy hits the wall
      const hitWall = prevEnemies.some(enemy => 
        enemy.x <= ENEMY_SIZE / 2 || enemy.x >= GAME_WIDTH - ENEMY_SIZE / 2
      );

      return prevEnemies.map(enemy => {
        let newX = enemy.x + enemy.speed;
        let newY = enemy.y;
        
        // If hit wall, reverse direction and move down
        if (hitWall && (enemy.x <= ENEMY_SIZE / 2 || enemy.x >= GAME_WIDTH - ENEMY_SIZE / 2)) {
          return {
            ...enemy,
            x: enemy.x - enemy.speed,
            y: enemy.y + 20,
            speed: -enemy.speed
          };
        }
        
        return {
          ...enemy,
          x: newX,
          y: newY
        };
      });
    });

    // Check projectile-enemy collisions
    setProjectiles(prevProjectiles => {
      setEnemies(prevEnemies => {
        const newEnemies = [...prevEnemies];
        const newProjectiles = prevProjectiles.filter(projectile => {
          if (projectile.direction !== 'up') return true;
          
          const hitEnemy = newEnemies.findIndex(enemy => {
            const dx = projectile.x - enemy.x;
            const dy = projectile.y - enemy.y;
            const distance = Math.sqrt(dx * dx + dy * dy);
            return distance < ENEMY_SIZE;
          });
          
          if (hitEnemy !== -1) {
            const newScore = score + 10;
            setScore(newScore);
            onScoreUpdate(newScore);
            newEnemies.splice(hitEnemy, 1);
            return false;
          }
          return true;
        });
        
        setProjectiles(newProjectiles);
        return newEnemies;
      });
      return prevProjectiles;
    });

    // Check projectile-player collisions
    setProjectiles(prevProjectiles => {
      const hitPlayer = prevProjectiles.find(projectile => {
        if (projectile.direction !== 'down') return false;
        
        const dx = projectile.x - player.x;
        const dy = projectile.y - player.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        return distance < PLAYER_SIZE;
      });
      
      if (hitPlayer) {
        const newLives = lives - 1;
        setLives(newLives);
        
        if (newLives <= 0) {
          setGameOver(true);
          onGameEnd(score);
        }
        
        return prevProjectiles.filter(p => p.id !== hitPlayer.id);
      }
      
      return prevProjectiles;
    });

    // Enemy shooting
    if (Math.random() < 0.01 && enemies.length > 0) {
      const shootingEnemy = enemies[Math.floor(Math.random() * enemies.length)];
      setProjectiles(prevProjectiles => [...prevProjectiles, {
        id: Date.now() + Math.random(),
        x: shootingEnemy.x,
        y: shootingEnemy.y,
        direction: 'down',
        speed: 3
      }]);
    }
  }, [isPlaying, gameOver, keys, player, lives, score, enemies, onGameEnd, onScoreUpdate]);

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
      ctx.fillStyle = '#000428';
      ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

      // Draw player
      ctx.fillStyle = '#00FF00';
      ctx.fillRect(player.x - PLAYER_SIZE / 2, player.y - PLAYER_SIZE / 2, PLAYER_SIZE, PLAYER_SIZE);
      
      // Player details
      ctx.fillStyle = '#fff';
      ctx.fillRect(player.x - 5, player.y - 15, 10, 5);
      ctx.fillRect(player.x - 15, player.y - 5, 5, 10);
      ctx.fillRect(player.x + 10, player.y - 5, 5, 10);

      // Draw enemies
      ctx.fillStyle = '#FF0000';
      enemies.forEach(enemy => {
        ctx.fillRect(enemy.x - ENEMY_SIZE / 2, enemy.y - ENEMY_SIZE / 2, ENEMY_SIZE, ENEMY_SIZE);
        
        // Enemy details
        ctx.fillStyle = '#fff';
        ctx.fillRect(enemy.x - 5, enemy.y - 5, 3, 3);
        ctx.fillRect(enemy.x + 2, enemy.y - 5, 3, 3);
        ctx.fillRect(enemy.x - 2, enemy.y + 2, 4, 2);
        ctx.fillStyle = '#FF0000';
      });

      // Draw projectiles
      ctx.fillStyle = '#FFFF00';
      projectiles.forEach(projectile => {
        ctx.beginPath();
        ctx.arc(projectile.x, projectile.y, 3, 0, Math.PI * 2);
        ctx.fill();
      });
    };

    draw();
  }, [player, enemies, projectiles]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'KeyB' && isPlaying) {
        setProjectiles(prevProjectiles => [...prevProjectiles, {
          id: Date.now() + Math.random(),
          x: player.x,
          y: player.y,
          direction: 'up',
          speed: 5
        }]);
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
  }, [isPlaying, player]);

  return (
    <div className="flex flex-col items-center space-y-6">
      <div className="text-center">
        <h3 className="text-2xl font-bold text-white mb-2">Space Invaders</h3>
        <p className="text-gray-300 mb-4">
          {!isPlaying && !gameOver ? 'Press SPACE to start' : 'Defend Earth from alien invasion!'}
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
          style={{ background: 'linear-gradient(to bottom, #000428, #004e92)' }}
        />

        {gameOver && (
          <div className="absolute inset-0 bg-black/50 flex items-center justify-center rounded-lg">
            <div className="text-center text-white">
              <div className="text-4xl mb-2">👽</div>
              <div className="text-xl font-bold">Game Over!</div>
              <div className="text-sm text-gray-300">Final Score: {score}</div>
            </div>
          </div>
        )}

        {!isPlaying && !gameOver && (
          <div className="absolute inset-0 bg-black/50 flex items-center justify-center rounded-lg">
            <div className="text-center text-white">
              <div className="text-4xl mb-4">🛸</div>
              <div className="text-xl font-bold mb-4">Space Invaders</div>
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
      <div className="flex justify-center gap-4 w-60 sm:hidden">
        <button
          className="game-button-secondary text-sm py-2 px-4"
          onClick={() => setKeys(prev => ({ ...prev, 'KeyA': true }))}
          onMouseUp={() => setKeys(prev => ({ ...prev, 'KeyA': false }))}
          onTouchEnd={() => setKeys(prev => ({ ...prev, 'KeyA': false }))}
          disabled={!isPlaying}
        >
          A Move
        </button>
        <button
          className="game-button text-sm py-2 px-4"
          onClick={() => {
            if (!isPlaying && !gameOver) startGame();
            else if (isPlaying) setProjectiles(prevProjectiles => [...prevProjectiles, {
              id: Date.now() + Math.random(),
              x: player.x,
              y: player.y,
              direction: 'up',
              speed: 5
            }]);
          }}
        >
          {!isPlaying ? 'Start' : 'B'}
        </button>
        <button
          className="game-button-secondary text-sm py-2 px-4"
          onClick={() => setKeys(prev => ({ ...prev, 'KeyD': true }))}
          onMouseUp={() => setKeys(prev => ({ ...prev, 'KeyD': false }))}
          onTouchEnd={() => setKeys(prev => ({ ...prev, 'KeyD': false }))}
          disabled={!isPlaying}
        >
          D Move
        </button>
      </div>

      <div className="text-center text-sm text-gray-400 max-w-md">
        <p>🎮 Controls:</p>
        <p>• AD: Move ship</p>
        <p>• B: Shoot / Start game</p>
        <p>• Destroy all aliens to win!</p>
      </div>
    </div>
  );
};

export default SpaceInvadersGame;
