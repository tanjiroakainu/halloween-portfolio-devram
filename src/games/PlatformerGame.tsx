import React, { useState, useEffect, useCallback } from 'react';
import { GameProps } from '../types/Game';

interface Player {
  x: number;
  y: number;
  width: number;
  height: number;
  velocityX: number;
  velocityY: number;
  onGround: boolean;
}

interface Platform {
  x: number;
  y: number;
  width: number;
  height: number;
}

interface Enemy {
  id: number;
  x: number;
  y: number;
  width: number;
  height: number;
  direction: number;
}

const GAME_WIDTH = 400;
const GAME_HEIGHT = 300;
const PLAYER_SIZE = 20;
const GRAVITY = 0.5;
const JUMP_FORCE = -10;
const MOVE_SPEED = 3;

const PlatformerGame: React.FC<GameProps> = ({ onGameEnd, onScoreUpdate }) => {
  const [player, setPlayer] = useState<Player>({
    x: 50,
    y: GAME_HEIGHT - 100,
    width: PLAYER_SIZE,
    height: PLAYER_SIZE,
    velocityX: 0,
    velocityY: 0,
    onGround: false
  });
  const [platforms, setPlatforms] = useState<Platform[]>([
    { x: 0, y: GAME_HEIGHT - 20, width: GAME_WIDTH, height: 20 },
    { x: 100, y: GAME_HEIGHT - 80, width: 80, height: 20 },
    { x: 200, y: GAME_HEIGHT - 140, width: 80, height: 20 },
    { x: 300, y: GAME_HEIGHT - 200, width: 80, height: 20 },
    { x: 150, y: GAME_HEIGHT - 260, width: 100, height: 20 }
  ]);
  const [enemies, setEnemies] = useState<Enemy[]>([]);
  const [score, setScore] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [gameOver, setGameOver] = useState(false);

  const resetGame = () => {
    setPlayer({
      x: 50,
      y: GAME_HEIGHT - 100,
      width: PLAYER_SIZE,
      height: PLAYER_SIZE,
      velocityX: 0,
      velocityY: 0,
      onGround: false
    });
    setEnemies([
      { id: 1, x: 120, y: GAME_HEIGHT - 100, width: 15, height: 15, direction: 1 },
      { id: 2, x: 220, y: GAME_HEIGHT - 160, width: 15, height: 15, direction: -1 },
      { id: 3, x: 320, y: GAME_HEIGHT - 220, width: 15, height: 15, direction: 1 }
    ]);
    setScore(0);
    setIsPlaying(false);
    setGameOver(false);
  };

  const startGame = () => {
    setIsPlaying(true);
    setGameOver(false);
  };

  const movePlayer = useCallback((direction: 'left' | 'right') => {
    if (!isPlaying) return;
    
    setPlayer(prev => ({
      ...prev,
      velocityX: direction === 'left' ? -MOVE_SPEED : MOVE_SPEED
    }));
  }, [isPlaying]);

  const jump = useCallback(() => {
    if (!isPlaying || !player.onGround) return;
    
    setPlayer(prev => ({
      ...prev,
      velocityY: JUMP_FORCE,
      onGround: false
    }));
  }, [isPlaying, player.onGround]);

  const updateGame = useCallback(() => {
    if (!isPlaying || gameOver) return;

    // Update player physics
    setPlayer(prev => {
      let newX = prev.x + prev.velocityX;
      let newY = prev.y + prev.velocityY;
      let newVelocityY = prev.velocityY + GRAVITY;
      let newVelocityX = prev.velocityX * 0.8; // Friction
      let newOnGround = false;

      // Keep player in bounds
      newX = Math.max(0, Math.min(GAME_WIDTH - PLAYER_SIZE, newX));

      // Check platform collisions
      platforms.forEach(platform => {
        if (newX < platform.x + platform.width &&
            newX + PLAYER_SIZE > platform.x &&
            newY < platform.y + platform.height &&
            newY + PLAYER_SIZE > platform.y) {
          
          // Landing on top of platform
          if (prev.velocityY > 0 && prev.y <= platform.y) {
            newY = platform.y - PLAYER_SIZE;
            newVelocityY = 0;
            newOnGround = true;
          }
          // Hitting platform from side
          else if (prev.velocityX > 0 && prev.x <= platform.x) {
            newX = platform.x - PLAYER_SIZE;
            newVelocityX = 0;
          }
          else if (prev.velocityX < 0 && prev.x >= platform.x + platform.width) {
            newX = platform.x + platform.width;
            newVelocityX = 0;
          }
        }
      });

      // Ground collision
      if (newY >= GAME_HEIGHT - PLAYER_SIZE) {
        newY = GAME_HEIGHT - PLAYER_SIZE;
        newVelocityY = 0;
        newOnGround = true;
      }

      return {
        ...prev,
        x: newX,
        y: newY,
        velocityX: newVelocityX,
        velocityY: newVelocityY,
        onGround: newOnGround
      };
    });

    // Update enemies
    setEnemies(prevEnemies => 
      prevEnemies.map(enemy => {
        const newX = enemy.x + enemy.direction * 1;
        
        // Check platform collisions for enemies
        let onPlatform = false;
        platforms.forEach(platform => {
          if (newX < platform.x + platform.width &&
              newX + enemy.width > platform.x &&
              enemy.y < platform.y + platform.height &&
              enemy.y + enemy.height > platform.y) {
            onPlatform = true;
          }
        });

        // Reverse direction if hitting edge or not on platform
        if (newX <= 0 || newX >= GAME_WIDTH - enemy.width || !onPlatform) {
          return { ...enemy, direction: -enemy.direction };
        }

        return { ...enemy, x: newX };
      })
    );

    // Check enemy collisions
    const playerRect = {
      x: player.x,
      y: player.y,
      width: player.width,
      height: player.height
    };

    const enemyCollision = enemies.some(enemy => {
      return (
        playerRect.x < enemy.x + enemy.width &&
        playerRect.x + playerRect.width > enemy.x &&
        playerRect.y < enemy.y + enemy.height &&
        playerRect.y + playerRect.height > enemy.y
      );
    });

    if (enemyCollision) {
      setGameOver(true);
      onGameEnd(score);
      return;
    }

    // Check if player fell off screen
    if (player.y > GAME_HEIGHT) {
      setGameOver(true);
      onGameEnd(score);
      return;
    }

    // Update score based on height
    const newScore = Math.max(score, Math.floor((GAME_HEIGHT - player.y) / 10));
    if (newScore > score) {
      setScore(newScore);
      onScoreUpdate(newScore);
    }
  }, [isPlaying, gameOver, player, platforms, enemies, score, onGameEnd, onScoreUpdate]);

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
      ctx.fillStyle = '#87CEEB';
      ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

      // Draw platforms
      ctx.fillStyle = '#8B4513';
      platforms.forEach(platform => {
        ctx.fillRect(platform.x, platform.y, platform.width, platform.height);
      });

      // Draw enemies
      ctx.fillStyle = '#FF0000';
      enemies.forEach(enemy => {
        ctx.fillRect(enemy.x, enemy.y, enemy.width, enemy.height);
      });

      // Draw player
      ctx.fillStyle = '#0066CC';
      ctx.fillRect(player.x, player.y, player.width, player.height);
      
      // Player eyes
      ctx.fillStyle = '#fff';
      ctx.fillRect(player.x + 3, player.y + 3, 4, 4);
      ctx.fillRect(player.x + 13, player.y + 3, 4, 4);
    };

    draw();
  }, [player, platforms, enemies]);

  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      switch (e.code) {
        case 'KeyA':
          e.preventDefault();
          movePlayer('left');
          break;
        case 'KeyD':
          e.preventDefault();
          movePlayer('right');
          break;
        case 'KeyB':
          e.preventDefault();
          if (!isPlaying && !gameOver) {
            startGame();
          } else if (isPlaying) {
            jump();
          }
          break;
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [movePlayer, jump, isPlaying, gameOver]);

  return (
    <div className="flex flex-col items-center space-y-6">
      <div className="text-center">
        <h3 className="text-2xl font-bold text-white mb-2">Platformer</h3>
        <p className="text-gray-300 mb-4">
          {!isPlaying && !gameOver ? 'Press SPACE to start' : 'Jump and avoid red enemies!'}
        </p>
        <div className="score-display">
          <span className="text-lg font-semibold">Score: {score}</span>
        </div>
      </div>

      <div className="relative">
        <canvas
          width={GAME_WIDTH}
          height={GAME_HEIGHT}
          className="border-2 border-white/30 rounded-lg bg-blue-400"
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
              <div className="text-4xl mb-4">🏃</div>
              <div className="text-xl font-bold mb-4">Platformer</div>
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
        <button
          className="game-button-secondary text-sm py-2"
          onClick={() => movePlayer('left')}
          disabled={!isPlaying}
        >
          A Left
        </button>
        <button
          className="game-button text-sm py-2"
          onClick={() => {
            if (!isPlaying && !gameOver) startGame();
            else if (isPlaying) jump();
          }}
        >
          {!isPlaying ? 'Start' : 'B'}
        </button>
        <button
          className="game-button-secondary text-sm py-2"
          onClick={() => movePlayer('right')}
          disabled={!isPlaying}
        >
          D Right
        </button>
      </div>

      <div className="text-center text-sm text-gray-400 max-w-md">
        <p>🎮 Controls:</p>
        <p>• AD: Move left/right</p>
        <p>• B: Jump / Start game</p>
        <p>• Avoid red enemies to survive!</p>
      </div>
    </div>
  );
};

export default PlatformerGame;
