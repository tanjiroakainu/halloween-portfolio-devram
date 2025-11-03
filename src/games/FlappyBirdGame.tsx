import React, { useState, useEffect, useCallback } from 'react';
import { GameProps } from '../types/Game';

interface Position {
  x: number;
  y: number;
}

interface Pipe {
  id: number;
  x: number;
  topHeight: number;
  bottomHeight: number;
  gap: number;
  scored?: boolean;
}

const GAME_WIDTH = 400;
const GAME_HEIGHT = 500;
const BIRD_SIZE = 30;
const PIPE_WIDTH = 60;
const PIPE_GAP = 150;
const GRAVITY = 0.5;
const JUMP_FORCE = -8;

const FlappyBirdGame: React.FC<GameProps> = ({ onGameEnd, onScoreUpdate }) => {
  const [bird, setBird] = useState<Position>({ x: 80, y: GAME_HEIGHT / 2 });
  const [birdVelocity, setBirdVelocity] = useState(0);
  const [pipes, setPipes] = useState<Pipe[]>([]);
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);

  const createPipe = useCallback((x: number): Pipe => {
    const topHeight = Math.random() * (GAME_HEIGHT - PIPE_GAP - 100) + 50;
    return {
      id: Date.now() + Math.random(),
      x,
      topHeight,
      bottomHeight: GAME_HEIGHT - topHeight - PIPE_GAP,
      gap: PIPE_GAP
    };
  }, []);

  const resetGame = () => {
    setBird({ x: 80, y: GAME_HEIGHT / 2 });
    setBirdVelocity(0);
    setPipes([]);
    setScore(0);
    setGameOver(false);
    setIsPlaying(false);
  };

  const startGame = useCallback(() => {
    setIsPlaying(true);
    setBirdVelocity(JUMP_FORCE);
    setPipes([createPipe(GAME_WIDTH)]);
  }, [createPipe]);

  const jump = useCallback(() => {
    if (isPlaying && !gameOver) {
      setBirdVelocity(JUMP_FORCE);
    }
  }, [isPlaying, gameOver]);

  const updateGame = useCallback(() => {
    if (!isPlaying || gameOver) return;

    // Update bird physics
    setBird(prevBird => {
      const newVelocity = birdVelocity + GRAVITY;
      setBirdVelocity(newVelocity);
      
      return {
        ...prevBird,
        y: prevBird.y + newVelocity
      };
    });

    // Update pipes
    setPipes(prevPipes => 
      prevPipes
        .map(pipe => ({ ...pipe, x: pipe.x - 2 }))
        .filter(pipe => pipe.x > -PIPE_WIDTH)
    );

    // Add new pipes
    if (pipes.length === 0 || pipes[pipes.length - 1].x < GAME_WIDTH - 200) {
      setPipes(prevPipes => [...prevPipes, createPipe(GAME_WIDTH)]);
    }

    // Check collisions
    const birdRect = {
      x: bird.x - BIRD_SIZE / 2,
      y: bird.y - BIRD_SIZE / 2,
      width: BIRD_SIZE,
      height: BIRD_SIZE
    };

    // Ground collision
    if (bird.y > GAME_HEIGHT - BIRD_SIZE / 2) {
      setGameOver(true);
      onGameEnd(score);
      return;
    }

    // Pipe collisions
    const collision = pipes.some(pipe => {
      const pipeRect = {
        x: pipe.x,
        y: 0,
        width: PIPE_WIDTH,
        height: pipe.topHeight
      };
      
      const bottomPipeRect = {
        x: pipe.x,
        y: GAME_HEIGHT - pipe.bottomHeight,
        width: PIPE_WIDTH,
        height: pipe.bottomHeight
      };

      return (
        birdRect.x < pipeRect.x + pipeRect.width &&
        birdRect.x + birdRect.width > pipeRect.x &&
        (birdRect.y < pipeRect.height || birdRect.y + birdRect.height > bottomPipeRect.y)
      );
    });

    if (collision) {
      setGameOver(true);
      onGameEnd(score);
      return;
    }

    // Score update
    pipes.forEach(pipe => {
      if (pipe.x + PIPE_WIDTH < bird.x && !pipe.scored) {
        const newScore = score + 1;
        setScore(newScore);
        onScoreUpdate(newScore);
        pipe.scored = true;
      }
    });
  }, [isPlaying, gameOver, bird, birdVelocity, pipes, score, onGameEnd, onScoreUpdate, createPipe]);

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

      // Draw bird
      ctx.fillStyle = '#FFD700';
      ctx.beginPath();
      ctx.arc(bird.x, bird.y, BIRD_SIZE / 2, 0, Math.PI * 2);
      ctx.fill();

      // Draw bird eye
      ctx.fillStyle = '#000';
      ctx.beginPath();
      ctx.arc(bird.x + 5, bird.y - 5, 3, 0, Math.PI * 2);
      ctx.fill();

      // Draw pipes
      ctx.fillStyle = '#228B22';
      pipes.forEach(pipe => {
        // Top pipe
        ctx.fillRect(pipe.x, 0, PIPE_WIDTH, pipe.topHeight);
        // Bottom pipe
        ctx.fillRect(pipe.x, GAME_HEIGHT - pipe.bottomHeight, PIPE_WIDTH, pipe.bottomHeight);
      });

      // Draw ground
      ctx.fillStyle = '#8B4513';
      ctx.fillRect(0, GAME_HEIGHT - 20, GAME_WIDTH, 20);
    };

    draw();
  }, [bird, pipes]);

  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (e.code === 'KeyB') {
        e.preventDefault();
        if (!isPlaying && !gameOver) {
          startGame();
        } else {
          jump();
        }
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [isPlaying, gameOver, jump, startGame]);

  return (
    <div className="flex flex-col items-center space-y-6">
      <div className="text-center">
        <h3 className="text-2xl font-bold text-white mb-2">Flappy Bird</h3>
        <p className="text-gray-300 mb-4">
          {!isPlaying && !gameOver ? 'Press B to start' : 'Navigate through pipes!'}
        </p>
        <div className="score-display">
          <span className="text-lg font-semibold">Score: {score}</span>
        </div>
      </div>

      <div className="relative">
        <canvas
          width={GAME_WIDTH}
          height={GAME_HEIGHT}
          className="border-2 border-white/30 rounded-lg bg-gradient-to-b from-blue-400 to-blue-600"
          onTouchStart={(e) => {
            e.preventDefault();
            if (!isPlaying && !gameOver) {
              startGame();
            } else if (isPlaying) {
              jump();
            }
          }}
          onClick={(e) => {
            e.preventDefault();
            if (!isPlaying && !gameOver) {
              startGame();
            } else if (isPlaying) {
              jump();
            }
          }}
        />

        {gameOver && (
          <div className="absolute inset-0 bg-black/50 flex items-center justify-center rounded-lg">
            <div className="text-center text-white">
              <div className="text-4xl mb-2">🐦</div>
              <div className="text-xl font-bold">Game Over!</div>
              <div className="text-sm text-gray-300">Final Score: {score}</div>
            </div>
          </div>
        )}

        {!isPlaying && !gameOver && (
          <div className="absolute inset-0 bg-black/50 flex items-center justify-center rounded-lg">
            <div className="text-center text-white">
              <div className="text-4xl mb-4">🐦</div>
              <div className="text-xl font-bold mb-4">Flappy Bird</div>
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
      <div className="flex justify-center sm:hidden">
        <button
          className="game-button text-sm py-3 px-8"
          onTouchStart={(e) => {
            e.preventDefault();
            if (!isPlaying && !gameOver) {
              startGame();
            } else if (isPlaying) {
              jump();
            }
          }}
          onClick={(e) => {
            e.preventDefault();
            if (!isPlaying && !gameOver) {
              startGame();
            } else if (isPlaying) {
              jump();
            }
          }}
        >
          {!isPlaying ? 'Start Game' : 'Jump'}
        </button>
      </div>

      {/* Mobile Instructions */}
      <div className="text-center text-sm text-gray-400 max-w-md sm:hidden">
        <p>📱 Mobile: Tap anywhere to jump</p>
        <p>Tap the button or canvas!</p>
      </div>

      <div className="text-center text-sm text-gray-400 max-w-md">
        <p>🎮 Controls:</p>
        <p>• B: Jump / Start game</p>
        <p>• Tap: Jump / Start game (mobile)</p>
        <p>• Navigate through pipes</p>
        <p>• Don't hit the ground or pipes!</p>
      </div>
    </div>
  );
};

export default FlappyBirdGame;
