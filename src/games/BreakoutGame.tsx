import React, { useState, useEffect, useCallback, useRef } from 'react';
import { GameProps } from '../types/Game';

interface Position {
  x: number;
  y: number;
}

interface Velocity {
  dx: number;
  dy: number;
}

interface Brick {
  x: number;
  y: number;
  width: number;
  height: number;
  destroyed: boolean;
  color: string;
}

const GAME_WIDTH = 400;
const GAME_HEIGHT = 500;
const PADDLE_WIDTH = 80;
const PADDLE_HEIGHT = 15;
const BALL_SIZE = 10;
const BRICK_ROWS = 5;
const BRICK_COLS = 8;
const BRICK_WIDTH = 45;
const BRICK_HEIGHT = 20;
const BRICK_PADDING = 5;

const BreakoutGame: React.FC<GameProps> = ({ onGameEnd, onScoreUpdate }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [gameState, setGameState] = useState<'menu' | 'playing' | 'gameOver'>('menu');
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [paddle, setPaddle] = useState<Position>({ x: GAME_WIDTH / 2 - PADDLE_WIDTH / 2, y: GAME_HEIGHT - 30 });
  const [ball, setBall] = useState<Position>({ x: GAME_WIDTH / 2, y: GAME_HEIGHT - 50 });
  const [ballVelocity, setBallVelocity] = useState<Velocity>({ dx: 0, dy: 0 });
  const [bricks, setBricks] = useState<Brick[]>([]);
  const [keys, setKeys] = useState<{ [key: string]: boolean }>({});

  const createBricks = useCallback((): Brick[] => {
    const colors = ['#e53e3e', '#dc2626', '#b91c1c', '#991b1b', '#7f1d1d'];
    const newBricks: Brick[] = [];
    for (let row = 0; row < BRICK_ROWS; row++) {
      for (let col = 0; col < BRICK_COLS; col++) {
        newBricks.push({
          x: col * (BRICK_WIDTH + BRICK_PADDING) + BRICK_PADDING,
          y: row * (BRICK_HEIGHT + BRICK_PADDING) + BRICK_PADDING + 50,
          width: BRICK_WIDTH,
          height: BRICK_HEIGHT,
          destroyed: false,
          color: colors[row % colors.length]
        });
      }
    }
    return newBricks;
  }, []);

  const resetGame = () => {
    setGameState('menu');
    setScore(0);
    setLives(3);
    setPaddle({ x: GAME_WIDTH / 2 - PADDLE_WIDTH / 2, y: GAME_HEIGHT - 30 });
    setBall({ x: GAME_WIDTH / 2, y: GAME_HEIGHT - 50 });
    setBallVelocity({ dx: 0, dy: 0 });
    setBricks(createBricks());
  };

  const startGame = () => {
    setGameState('playing');
    setBallVelocity({ dx: 3, dy: -3 });
  };

  const checkCollision = (rect1: any, rect2: any) => {
    return rect1.x < rect2.x + rect2.width &&
           rect1.x + rect1.width > rect2.x &&
           rect1.y < rect2.y + rect2.height &&
           rect1.y + rect1.height > rect2.y;
  };

  const updateGame = useCallback(() => {
    if (gameState !== 'playing') return;

    setBall(prevBall => {
      const newBall = {
        x: prevBall.x + ballVelocity.dx,
        y: prevBall.y + ballVelocity.dy
      };

      // Wall collisions
      if (newBall.x <= 0 || newBall.x >= GAME_WIDTH - BALL_SIZE) {
        setBallVelocity(prev => ({ ...prev, dx: -prev.dx }));
        newBall.x = prevBall.x;
      }

      if (newBall.y <= 0) {
        setBallVelocity(prev => ({ ...prev, dy: -prev.dy }));
        newBall.y = prevBall.y;
      }

      // Paddle collision
      const paddleRect = { x: paddle.x, y: paddle.y, width: PADDLE_WIDTH, height: PADDLE_HEIGHT };
      const ballRect = { x: newBall.x, y: newBall.y, width: BALL_SIZE, height: BALL_SIZE };

      if (checkCollision(ballRect, paddleRect)) {
        const hitPos = (newBall.x - paddle.x) / PADDLE_WIDTH;
        const angle = (hitPos - 0.5) * Math.PI / 3; // -60 to 60 degrees
        const speed = Math.sqrt(ballVelocity.dx * ballVelocity.dx + ballVelocity.dy * ballVelocity.dy);
        
        setBallVelocity({
          dx: Math.sin(angle) * speed,
          dy: -Math.abs(Math.cos(angle) * speed)
        });
        newBall.y = paddle.y - BALL_SIZE;
      }

      // Ball out of bounds
      if (newBall.y >= GAME_HEIGHT) {
        const newLives = lives - 1;
        setLives(newLives);
        
        if (newLives <= 0) {
          setGameState('gameOver');
          onGameEnd(score);
        } else {
          setBall({ x: GAME_WIDTH / 2, y: GAME_HEIGHT - 50 });
          setBallVelocity({ dx: 0, dy: 0 });
          setPaddle({ x: GAME_WIDTH / 2 - PADDLE_WIDTH / 2, y: GAME_HEIGHT - 30 });
        }
        return prevBall;
      }

      return newBall;
    });

    // Update paddle position
    setPaddle(prevPaddle => {
      let newX = prevPaddle.x;
      
      if (keys['KeyA'] || keys['a'] || keys['A']) {
        newX = Math.max(0, prevPaddle.x - 8);
      }
      if (keys['KeyD'] || keys['d'] || keys['D']) {
        newX = Math.min(GAME_WIDTH - PADDLE_WIDTH, prevPaddle.x + 8);
      }
      
      return { ...prevPaddle, x: newX };
    });

    // Check brick collisions
    setBricks(prevBricks => {
      const ballRect = { x: ball.x, y: ball.y, width: BALL_SIZE, height: BALL_SIZE };
      
      return prevBricks.map(brick => {
        if (brick.destroyed) return brick;
        
        const brickRect = { x: brick.x, y: brick.y, width: brick.width, height: brick.height };
        
        if (checkCollision(ballRect, brickRect)) {
          setBallVelocity(prev => ({ ...prev, dy: -prev.dy }));
          const newScore = score + 10;
          setScore(newScore);
          onScoreUpdate(newScore);
          
          // Check if all bricks destroyed
          const remainingBricks = prevBricks.filter(b => !b.destroyed).length;
          if (remainingBricks === 1) {
            setGameState('gameOver');
            onGameEnd(newScore + 100); // Bonus for completing level
          }
          
          return { ...brick, destroyed: true };
        }
        
        return brick;
      });
    });
  }, [gameState, ballVelocity, paddle, lives, score, ball, keys, onGameEnd, onScoreUpdate]);

  useEffect(() => {
    const interval = setInterval(updateGame, 16); // ~60 FPS
    return () => clearInterval(interval);
  }, [updateGame]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'KeyB' && gameState === 'menu') {
        startGame();
        return;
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
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear canvas
    ctx.fillStyle = '#1a1a2e';
    ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    // Draw bricks
    bricks.forEach(brick => {
      if (!brick.destroyed) {
        ctx.fillStyle = brick.color;
        ctx.fillRect(brick.x, brick.y, brick.width, brick.height);
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.strokeRect(brick.x, brick.y, brick.width, brick.height);
      }
    });

    // Draw paddle
    ctx.fillStyle = '#9f7aea';
    ctx.fillRect(paddle.x, paddle.y, PADDLE_WIDTH, PADDLE_HEIGHT);

    // Draw ball
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath();
    ctx.arc(ball.x + BALL_SIZE / 2, ball.y + BALL_SIZE / 2, BALL_SIZE / 2, 0, Math.PI * 2);
    ctx.fill();

    // Draw lives
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '16px Arial';
    ctx.fillText(`Lives: ${lives}`, 10, 30);

    // Draw score
    ctx.fillText(`Score: ${score}`, GAME_WIDTH - 100, 30);
  }, [bricks, paddle, ball, lives, score]);

  useEffect(() => {
    setBricks(createBricks());
  }, [createBricks]);

  return (
    <div className="flex flex-col items-center space-y-6">
      <div className="text-center">
        <h3 className="text-2xl font-bold text-white mb-2">Breakout</h3>
        <p className="text-gray-300 mb-4">
          {gameState === 'menu' ? 'Press SPACE to start' : 
           gameState === 'playing' ? 'Break all the bricks!' : 
           'Game Over!'}
        </p>
      </div>

      <div className="relative">
        <canvas
          ref={canvasRef}
          width={GAME_WIDTH}
          height={GAME_HEIGHT}
          className="border-2 border-red-400/30 rounded-lg bg-gradient-to-br from-red-900/20 to-purple-900/20"
        />

        {gameState === 'menu' && (
          <div className="absolute inset-0 bg-black/50 flex items-center justify-center rounded-lg">
            <div className="text-center text-white">
              <div className="text-4xl mb-4">🏓</div>
              <div className="text-xl font-bold mb-4">Breakout</div>
              <button
                onClick={startGame}
                className="game-button"
              >
                Start Game
              </button>
            </div>
          </div>
        )}

        {gameState === 'gameOver' && (
          <div className="absolute inset-0 bg-black/50 flex items-center justify-center rounded-lg">
            <div className="text-center text-white">
              <div className="text-4xl mb-2">💥</div>
              <div className="text-xl font-bold">Game Over!</div>
              <div className="text-sm text-gray-300">Final Score: {score}</div>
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
        {gameState === 'menu' && (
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
          disabled={gameState !== 'playing'}
        >
          A Move
        </button>
        <button
          className="game-button-secondary text-sm py-2 px-4"
          onClick={() => setKeys(prev => ({ ...prev, 'KeyD': true }))}
          onMouseUp={() => setKeys(prev => ({ ...prev, 'KeyD': false }))}
          onTouchEnd={() => setKeys(prev => ({ ...prev, 'KeyD': false }))}
          disabled={gameState !== 'playing'}
        >
          D Move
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

export default BreakoutGame;
