import React, { useState, useEffect, useCallback } from 'react';
import { GameProps } from '../types/Game';

interface Ball {
  x: number;
  y: number;
  dx: number;
  dy: number;
  radius: number;
}

interface Paddle {
  x: number;
  y: number;
  width: number;
  height: number;
}

interface Brick {
  x: number;
  y: number;
  width: number;
  height: number;
  color: string;
  destroyed: boolean;
}

const GAME_WIDTH = 400;
const GAME_HEIGHT = 500;
const PADDLE_WIDTH = 80;
const PADDLE_HEIGHT = 15;
const BALL_RADIUS = 8;
const BRICK_WIDTH = 60;
const BRICK_HEIGHT = 20;
const BRICK_ROWS = 6;
const BRICK_COLS = 6;

const BrickBreakerGame: React.FC<GameProps> = ({ onGameEnd, onScoreUpdate }) => {
  const [ball, setBall] = useState<Ball>({
    x: GAME_WIDTH / 2,
    y: GAME_HEIGHT - 100,
    dx: 3,
    dy: -3,
    radius: BALL_RADIUS
  });
  const [paddle, setPaddle] = useState<Paddle>({
    x: GAME_WIDTH / 2 - PADDLE_WIDTH / 2,
    y: GAME_HEIGHT - 30,
    width: PADDLE_WIDTH,
    height: PADDLE_HEIGHT
  });
  const [bricks, setBricks] = useState<Brick[]>([]);
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [isPlaying, setIsPlaying] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [gameWon, setGameWon] = useState(false);

  const createBricks = useCallback((): Brick[] => {
    const brickArray: Brick[] = [];
    const colors = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7', '#DDA0DD'];
    
    for (let row = 0; row < BRICK_ROWS; row++) {
      for (let col = 0; col < BRICK_COLS; col++) {
        brickArray.push({
          x: col * BRICK_WIDTH + (GAME_WIDTH - BRICK_COLS * BRICK_WIDTH) / 2,
          y: row * BRICK_HEIGHT + 50,
          width: BRICK_WIDTH,
          height: BRICK_HEIGHT,
          color: colors[row],
          destroyed: false
        });
      }
    }
    return brickArray;
  }, []);

  const resetGame = () => {
    setBall({
      x: GAME_WIDTH / 2,
      y: GAME_HEIGHT - 100,
      dx: 3,
      dy: -3,
      radius: BALL_RADIUS
    });
    setPaddle({
      x: GAME_WIDTH / 2 - PADDLE_WIDTH / 2,
      y: GAME_HEIGHT - 30,
      width: PADDLE_WIDTH,
      height: PADDLE_HEIGHT
    });
    setBricks(createBricks());
    setScore(0);
    setLives(3);
    setIsPlaying(false);
    setGameOver(false);
    setGameWon(false);
  };

  const startGame = () => {
    setIsPlaying(true);
    setGameOver(false);
    setGameWon(false);
  };

  const movePaddle = useCallback((direction: 'left' | 'right') => {
    if (!isPlaying) return;
    
    setPaddle(prev => {
      const newX = direction === 'left' 
        ? Math.max(0, prev.x - 20)
        : Math.min(GAME_WIDTH - PADDLE_WIDTH, prev.x + 20);
      return { ...prev, x: newX };
    });
  }, [isPlaying]);

  const updateGame = useCallback(() => {
    if (!isPlaying || gameOver || gameWon) return;

    // Update ball position
    setBall(prevBall => {
      let newX = prevBall.x + prevBall.dx;
      let newY = prevBall.y + prevBall.dy;
      let newDx = prevBall.dx;
      let newDy = prevBall.dy;

      // Ball collision with walls
      if (newX <= prevBall.radius || newX >= GAME_WIDTH - prevBall.radius) {
        newDx = -newDx;
        newX = newX <= prevBall.radius ? prevBall.radius : GAME_WIDTH - prevBall.radius;
      }
      if (newY <= prevBall.radius) {
        newDy = -newDy;
        newY = prevBall.radius;
      }

      // Ball collision with paddle
      if (newY + prevBall.radius >= paddle.y &&
          newY - prevBall.radius <= paddle.y + paddle.height &&
          newX >= paddle.x &&
          newX <= paddle.x + paddle.width) {
        newDy = -Math.abs(newDy);
        newY = paddle.y - prevBall.radius;
      }

      // Ball fell below paddle
      if (newY > GAME_HEIGHT) {
        const newLives = lives - 1;
        setLives(newLives);
        if (newLives <= 0) {
          setGameOver(true);
          onGameEnd(score);
          return prevBall;
        }
        return {
          x: GAME_WIDTH / 2,
          y: GAME_HEIGHT - 100,
          dx: 3,
          dy: -3,
          radius: BALL_RADIUS
        };
      }

      return { ...prevBall, x: newX, y: newY, dx: newDx, dy: newDy };
    });

    // Check brick collisions
    setBricks(prevBricks => {
      const ballRect = {
        x: ball.x - ball.radius,
        y: ball.y - ball.radius,
        width: ball.radius * 2,
        height: ball.radius * 2
      };

      return prevBricks.map(brick => {
        if (brick.destroyed) return brick;

        if (ballRect.x < brick.x + brick.width &&
            ballRect.x + ballRect.width > brick.x &&
            ballRect.y < brick.y + brick.height &&
            ballRect.y + ballRect.height > brick.y) {
          
          const newScore = score + 10;
          setScore(newScore);
          onScoreUpdate(newScore);
          
          // Check if all bricks are destroyed
          const remainingBricks = prevBricks.filter(b => !b.destroyed).length - 1;
          if (remainingBricks === 0) {
            setGameWon(true);
            onGameEnd(newScore + 100);
          }
          
          return { ...brick, destroyed: true };
        }
        return brick;
      });
    });
  }, [isPlaying, gameOver, gameWon, ball, paddle, lives, score, onGameEnd, onScoreUpdate]);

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
      ctx.fillStyle = '#000';
      ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

      // Draw bricks
      bricks.forEach(brick => {
        if (!brick.destroyed) {
          ctx.fillStyle = brick.color;
          ctx.fillRect(brick.x, brick.y, brick.width, brick.height);
          ctx.strokeStyle = '#fff';
          ctx.lineWidth = 1;
          ctx.strokeRect(brick.x, brick.y, brick.width, brick.height);
        }
      });

      // Draw paddle
      ctx.fillStyle = '#fff';
      ctx.fillRect(paddle.x, paddle.y, paddle.width, paddle.height);

      // Draw ball
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
      ctx.fill();
    };

    draw();
  }, [ball, paddle, bricks]);

  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (e.code === 'KeyA') {
        e.preventDefault();
        movePaddle('left');
      } else if (e.code === 'KeyD') {
        e.preventDefault();
        movePaddle('right');
      } else if (e.code === 'KeyB') {
        e.preventDefault();
        if (!isPlaying && !gameOver && !gameWon) startGame();
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [movePaddle, isPlaying, gameOver, gameWon]);

  return (
    <div className="flex flex-col items-center space-y-6">
      <div className="text-center">
        <h3 className="text-2xl font-bold text-white mb-2">Brick Breaker</h3>
        <p className="text-gray-300 mb-4">
          {!isPlaying && !gameOver && !gameWon ? 'Press SPACE to start' : 'Break all the bricks!'}
        </p>
        <div className="flex justify-center space-x-8">
          <div className="score-display">
            <span className="text-lg font-semibold">Score: {score}</span>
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
          className="border-2 border-white/30 rounded-lg bg-black"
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

        {gameWon && (
          <div className="absolute inset-0 bg-black/50 flex items-center justify-center rounded-lg">
            <div className="text-center text-white">
              <div className="text-4xl mb-2">🎉</div>
              <div className="text-xl font-bold">You Win!</div>
              <div className="text-sm text-gray-300">Final Score: {score + 100}</div>
            </div>
          </div>
        )}

        {!isPlaying && !gameOver && !gameWon && (
          <div className="absolute inset-0 bg-black/50 flex items-center justify-center rounded-lg">
            <div className="text-center text-white">
              <div className="text-4xl mb-4">🧱</div>
              <div className="text-xl font-bold mb-4">Brick Breaker</div>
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
        {!isPlaying && !gameOver && !gameWon && (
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
          onClick={() => movePaddle('left')}
          disabled={!isPlaying}
        >
          A Left
        </button>
        <button
          className="game-button-secondary text-sm py-2 px-4"
          onClick={() => movePaddle('right')}
          disabled={!isPlaying}
        >
          D Right
        </button>
      </div>

      <div className="text-center text-sm text-gray-400 max-w-md">
        <p>🎮 Controls:</p>
        <p>• AD: Move paddle</p>
        <p>• B: Start game</p>
        <p>• Break all bricks to win!</p>
      </div>
    </div>
  );
};

export default BrickBreakerGame;
