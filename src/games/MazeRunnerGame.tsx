import React, { useState, useEffect, useCallback } from 'react';
import { GameProps } from '../types/Game';

interface Player {
  x: number;
  y: number;
}

interface Enemy {
  id: number;
  x: number;
  y: number;
  speed: number;
  direction: number;
}

interface Collectible {
  id: number;
  x: number;
  y: number;
  type: 'coin' | 'powerup';
}

const MazeRunnerGame: React.FC<GameProps> = ({ onGameEnd, onScoreUpdate }) => {
  const [gameState, setGameState] = useState<'menu' | 'playing' | 'gameOver' | 'victory'>('menu');
  const [score, setScore] = useState(0);
  const [level, setLevel] = useState(1);
  const [player, setPlayer] = useState<Player>({ x: 1, y: 1 });
  const [enemies, setEnemies] = useState<Enemy[]>([]);
  const [collectibles, setCollectibles] = useState<Collectible[]>([]);
  const [timeLeft, setTimeLeft] = useState(60);

  const MAZE_WIDTH = 20;
  const MAZE_HEIGHT = 15;
  const CELL_SIZE = 30;
  const CANVAS_WIDTH = MAZE_WIDTH * CELL_SIZE;
  const CANVAS_HEIGHT = MAZE_HEIGHT * CELL_SIZE;

  // Generate maze walls
  const generateMaze = useCallback(() => {
    const maze: boolean[][] = Array(MAZE_HEIGHT).fill(null).map(() => Array(MAZE_WIDTH).fill(false));
    
    // Create border walls
    for (let x = 0; x < MAZE_WIDTH; x++) {
      maze[0][x] = true;
      maze[MAZE_HEIGHT - 1][x] = true;
    }
    for (let y = 0; y < MAZE_HEIGHT; y++) {
      maze[y][0] = true;
      maze[y][MAZE_WIDTH - 1] = true;
    }

    // Add random walls
    for (let y = 2; y < MAZE_HEIGHT - 2; y += 2) {
      for (let x = 2; x < MAZE_WIDTH - 2; x += 2) {
        if (Math.random() < 0.7) {
          maze[y][x] = true;
          // Add adjacent walls
          if (Math.random() < 0.5 && x + 1 < MAZE_WIDTH - 1) maze[y][x + 1] = true;
          if (Math.random() < 0.5 && y + 1 < MAZE_HEIGHT - 1) maze[y + 1][x] = true;
        }
      }
    }

    return maze;
  }, []);

  const [maze, setMaze] = useState<boolean[][]>(generateMaze());

  const spawnEnemies = useCallback(() => {
    const newEnemies: Enemy[] = [];
    const enemyCount = 2 + level;

    for (let i = 0; i < enemyCount; i++) {
      let x, y;
      do {
        x = Math.floor(Math.random() * (MAZE_WIDTH - 2)) + 1;
        y = Math.floor(Math.random() * (MAZE_HEIGHT - 2)) + 1;
      } while (maze[y][x] || (x === player.x && y === player.y));

      newEnemies.push({
        id: i,
        x,
        y,
        speed: 0.02 + level * 0.01,
        direction: Math.random() * Math.PI * 2
      });
    }

    setEnemies(newEnemies);
  }, [level, maze, player]);

  const spawnCollectibles = useCallback(() => {
    const newCollectibles: Collectible[] = [];
    const coinCount = 5 + level * 2;
    const powerupCount = Math.floor(level / 2) + 1;

    // Spawn coins
    for (let i = 0; i < coinCount; i++) {
      let x, y;
      do {
        x = Math.floor(Math.random() * (MAZE_WIDTH - 2)) + 1;
        y = Math.floor(Math.random() * (MAZE_HEIGHT - 2)) + 1;
      } while (maze[y][x] || (x === player.x && y === player.y));

      newCollectibles.push({
        id: i,
        x,
        y,
        type: 'coin'
      });
    }

    // Spawn powerups
    for (let i = 0; i < powerupCount; i++) {
      let x, y;
      do {
        x = Math.floor(Math.random() * (MAZE_WIDTH - 2)) + 1;
        y = Math.floor(Math.random() * (MAZE_HEIGHT - 2)) + 1;
      } while (maze[y][x] || (x === player.x && y === player.y));

      newCollectibles.push({
        id: coinCount + i,
        x,
        y,
        type: 'powerup'
      });
    }

    setCollectibles(newCollectibles);
  }, [level, maze, player]);

  const movePlayer = useCallback((dx: number, dy: number) => {
    setPlayer(prev => {
      const newX = prev.x + dx;
      const newY = prev.y + dy;

      // Check bounds and walls
      if (newX < 0 || newX >= MAZE_WIDTH || newY < 0 || newY >= MAZE_HEIGHT) {
        return prev;
      }

      if (maze[newY][newX]) {
        return prev;
      }

      return { x: newX, y: newY };
    });
  }, [maze]);

  const updateEnemies = useCallback(() => {
    setEnemies(prev => prev.map(enemy => {
      const dx = Math.cos(enemy.direction) * enemy.speed;
      const dy = Math.sin(enemy.direction) * enemy.speed;

      let newX = enemy.x + dx;
      let newY = enemy.y + dy;

      // Bounce off walls
      if (newX < 1 || newX >= MAZE_WIDTH - 1 || maze[Math.floor(newY)][Math.floor(newX)]) {
        enemy.direction = Math.PI - enemy.direction;
        newX = enemy.x;
      }
      if (newY < 1 || newY >= MAZE_HEIGHT - 1 || maze[Math.floor(newY)][Math.floor(newX)]) {
        enemy.direction = -enemy.direction;
        newY = enemy.y;
      }

      // Random direction change
      if (Math.random() < 0.02) {
        enemy.direction = Math.random() * Math.PI * 2;
      }

      return { ...enemy, x: newX, y: newY };
    }));
  }, [maze]);

  const checkCollisions = useCallback(() => {
    // Check enemy collisions
    const hitEnemy = enemies.find(enemy => {
      const distance = Math.sqrt((enemy.x - player.x) ** 2 + (enemy.y - player.y) ** 2);
      return distance < 0.8;
    });

    if (hitEnemy) {
      setGameState('gameOver');
      onGameEnd(score);
      return;
    }

    // Check collectible collisions
    setCollectibles(prev => {
      const remaining = prev.filter(collectible => {
        const distance = Math.sqrt((collectible.x - player.x) ** 2 + (collectible.y - player.y) ** 2);
        if (distance < 0.8) {
          if (collectible.type === 'coin') {
            setScore(prev => prev + 10);
            onScoreUpdate(10);
          } else {
            setScore(prev => prev + 50);
            onScoreUpdate(50);
            setTimeLeft(prev => prev + 10); // Bonus time
          }
          return false;
        }
        return true;
      });

      // Check if all collectibles collected
      if (remaining.length === 0) {
        setLevel(prev => prev + 1);
        setTimeLeft(prev => prev + 30); // Bonus time for next level
        setMaze(generateMaze());
        setPlayer({ x: 1, y: 1 });
        spawnEnemies();
        spawnCollectibles();
      }

      return remaining;
    });
  }, [enemies, player, score, onGameEnd, onScoreUpdate, generateMaze, spawnEnemies, spawnCollectibles]);

  const startGame = useCallback(() => {
    setGameState('playing');
    setScore(0);
    setLevel(1);
    setTimeLeft(60);
    setPlayer({ x: 1, y: 1 });
    setMaze(generateMaze());
    spawnEnemies();
    spawnCollectibles();
  }, [generateMaze, spawnEnemies, spawnCollectibles]);

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (gameState !== 'playing') return;

    switch (e.key.toLowerCase()) {
      case 'w':
        movePlayer(0, -1);
        break;
      case 's':
        movePlayer(0, 1);
        break;
      case 'a':
        movePlayer(-1, 0);
        break;
      case 'd':
        movePlayer(1, 0);
        break;
    }
  }, [gameState, movePlayer]);

  useEffect(() => {
    const gameLoop = setInterval(() => {
      if (gameState === 'playing') {
        updateEnemies();
        checkCollisions();
      }
    }, 16);

    return () => clearInterval(gameLoop);
  }, [gameState, updateEnemies, checkCollisions]);

  useEffect(() => {
    const timer = setInterval(() => {
      if (gameState === 'playing') {
        setTimeLeft(prev => {
          if (prev <= 1) {
            setGameState('gameOver');
            onGameEnd(score);
            return 0;
          }
          return prev - 1;
        });
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [gameState, score, onGameEnd]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  const draw = useCallback((ctx: CanvasRenderingContext2D) => {
    // Clear canvas
    ctx.fillStyle = '#1a1a2e';
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    // Draw maze
    ctx.fillStyle = '#2d3748';
    for (let y = 0; y < MAZE_HEIGHT; y++) {
      for (let x = 0; x < MAZE_WIDTH; x++) {
        if (maze[y][x]) {
          ctx.fillRect(x * CELL_SIZE, y * CELL_SIZE, CELL_SIZE, CELL_SIZE);
        }
      }
    }

    // Draw collectibles
    collectibles.forEach(collectible => {
      if (collectible.type === 'coin') {
        ctx.fillStyle = '#fbbf24';
        ctx.beginPath();
        ctx.arc(
          collectible.x * CELL_SIZE + CELL_SIZE / 2,
          collectible.y * CELL_SIZE + CELL_SIZE / 2,
          CELL_SIZE / 3,
          0,
          Math.PI * 2
        );
        ctx.fill();
      } else {
        ctx.fillStyle = '#9f7aea';
        ctx.fillRect(
          collectible.x * CELL_SIZE + CELL_SIZE / 4,
          collectible.y * CELL_SIZE + CELL_SIZE / 4,
          CELL_SIZE / 2,
          CELL_SIZE / 2
        );
      }
    });

    // Draw enemies
    enemies.forEach(enemy => {
      ctx.fillStyle = '#e53e3e';
      ctx.beginPath();
      ctx.arc(
        enemy.x * CELL_SIZE + CELL_SIZE / 2,
        enemy.y * CELL_SIZE + CELL_SIZE / 2,
        CELL_SIZE / 3,
        0,
        Math.PI * 2
      );
      ctx.fill();
    });

    // Draw player
    ctx.fillStyle = '#38a169';
    ctx.beginPath();
    ctx.arc(
      player.x * CELL_SIZE + CELL_SIZE / 2,
      player.y * CELL_SIZE + CELL_SIZE / 2,
      CELL_SIZE / 3,
      0,
      Math.PI * 2
    );
    ctx.fill();

    // Draw UI
    ctx.fillStyle = '#ffffff';
    ctx.font = '16px Arial';
    ctx.fillText(`Score: ${score}`, 10, 25);
    ctx.fillText(`Level: ${level}`, 10, 45);
    ctx.fillText(`Time: ${timeLeft}`, 10, 65);
  }, [maze, collectibles, enemies, player, score, level, timeLeft]);

  useEffect(() => {
    const canvas = document.getElementById('maze-canvas') as HTMLCanvasElement;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    draw(ctx);
  }, [draw]);

  if (gameState === 'menu') {
    return (
      <div className="text-center">
        <h2 className="text-2xl font-bold text-gradient mb-4">🏃‍♂️ Maze Runner</h2>
        <p className="text-red-200 mb-6">Navigate the maze, collect coins, avoid enemies!</p>
        <button onClick={startGame} className="game-button">
          Start Running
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
        <h3 className="text-xl font-bold text-gradient">🏃‍♂️ Maze Runner</h3>
        <p className="text-red-200 text-sm">WASD: Move | Collect coins, avoid red enemies!</p>
      </div>
      
      <canvas
        id="maze-canvas"
        width={CANVAS_WIDTH}
        height={CANVAS_HEIGHT}
        className="border-2 border-red-400/30 rounded-lg mx-auto"
        style={{ touchAction: 'none' }}
      />
      
      {/* Mobile Controls */}
      <div className="mt-4 flex justify-center space-x-2">
        <div className="flex flex-col space-y-2">
          <button className="w-12 h-12 bg-red-500/20 border border-red-400/30 rounded text-white font-bold">W</button>
          <div className="flex space-x-2">
            <button className="w-12 h-12 bg-red-500/20 border border-red-400/30 rounded text-white font-bold">A</button>
            <button className="w-12 h-12 bg-red-500/20 border border-red-400/30 rounded text-white font-bold">S</button>
            <button className="w-12 h-12 bg-red-500/20 border border-red-400/30 rounded text-white font-bold">D</button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MazeRunnerGame;
