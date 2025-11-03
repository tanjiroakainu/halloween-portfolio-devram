import React, { useState, useEffect, useCallback } from 'react';
import { GameProps } from '../types/Game';

interface Ball {
  x: number;
  y: number;
  dx: number;
  dy: number;
}

interface Paddle {
  x: number;
  y: number;
  width: number;
  height: number;
}

const GAME_WIDTH = 400;
const GAME_HEIGHT = 300;
const PADDLE_WIDTH = 15;
const PADDLE_HEIGHT = 80;
const BALL_SIZE = 10;
const BALL_SPEED = 3;

const PongGame: React.FC<GameProps> = ({ onGameEnd, onScoreUpdate }) => {
  const [playerPaddle, setPlayerPaddle] = useState<Paddle>({
    x: GAME_WIDTH - PADDLE_WIDTH - 10,
    y: GAME_HEIGHT / 2 - PADDLE_HEIGHT / 2,
    width: PADDLE_WIDTH,
    height: PADDLE_HEIGHT
  });
  const [aiPaddle, setAiPaddle] = useState<Paddle>({
    x: 10,
    y: GAME_HEIGHT / 2 - PADDLE_HEIGHT / 2,
    width: PADDLE_WIDTH,
    height: PADDLE_HEIGHT
  });
  const [ball, setBall] = useState<Ball>({
    x: GAME_WIDTH / 2,
    y: GAME_HEIGHT / 2,
    dx: BALL_SPEED,
    dy: BALL_SPEED
  });
  const [playerScore, setPlayerScore] = useState(0);
  const [aiScore, setAiScore] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [gameOver, setGameOver] = useState(false);

  const resetGame = () => {
    setPlayerPaddle({
      x: GAME_WIDTH - PADDLE_WIDTH - 10,
      y: GAME_HEIGHT / 2 - PADDLE_HEIGHT / 2,
      width: PADDLE_WIDTH,
      height: PADDLE_HEIGHT
    });
    setAiPaddle({
      x: 10,
      y: GAME_HEIGHT / 2 - PADDLE_HEIGHT / 2,
      width: PADDLE_WIDTH,
      height: PADDLE_HEIGHT
    });
    setBall({
      x: GAME_WIDTH / 2,
      y: GAME_HEIGHT / 2,
      dx: BALL_SPEED,
      dy: BALL_SPEED
    });
    setPlayerScore(0);
    setAiScore(0);
    setIsPlaying(false);
    setGameOver(false);
  };

  const startGame = () => {
    setIsPlaying(true);
    setGameOver(false);
  };

  const movePlayerPaddle = useCallback((direction: 'up' | 'down') => {
    if (!isPlaying) return;
    
    setPlayerPaddle(prev => {
      const newY = direction === 'up' 
        ? Math.max(0, prev.y - 20)
        : Math.min(GAME_HEIGHT - PADDLE_HEIGHT, prev.y + 20);
      return { ...prev, y: newY };
    });
  }, [isPlaying]);

  const updateGame = useCallback(() => {
    if (!isPlaying || gameOver) return;

    // Update ball position
    setBall(prevBall => {
      let newX = prevBall.x + prevBall.dx;
      let newY = prevBall.y + prevBall.dy;
      let newDx = prevBall.dx;
      let newDy = prevBall.dy;

      // Ball collision with top/bottom walls
      if (newY <= 0 || newY >= GAME_HEIGHT - BALL_SIZE) {
        newDy = -newDy;
        newY = newY <= 0 ? 0 : GAME_HEIGHT - BALL_SIZE;
      }

      // Ball collision with paddles
      const ballRect = { x: newX, y: newY, width: BALL_SIZE, height: BALL_SIZE };
      
      // Player paddle collision
      if (ballRect.x + ballRect.width >= playerPaddle.x &&
          ballRect.x <= playerPaddle.x + playerPaddle.width &&
          ballRect.y + ballRect.height >= playerPaddle.y &&
          ballRect.y <= playerPaddle.y + playerPaddle.height) {
        newDx = -Math.abs(newDx);
        newX = playerPaddle.x - BALL_SIZE;
      }

      // AI paddle collision
      if (ballRect.x <= aiPaddle.x + aiPaddle.width &&
          ballRect.x + ballRect.width >= aiPaddle.x &&
          ballRect.y + ballRect.height >= aiPaddle.y &&
          ballRect.y <= aiPaddle.y + aiPaddle.height) {
        newDx = Math.abs(newDx);
        newX = aiPaddle.x + aiPaddle.width;
      }

      // Score points
      if (newX < 0) {
        const newScore = playerScore + 1;
        setPlayerScore(newScore);
        onScoreUpdate(newScore);
        return {
          x: GAME_WIDTH / 2,
          y: GAME_HEIGHT / 2,
          dx: BALL_SPEED,
          dy: BALL_SPEED
        };
      } else if (newX > GAME_WIDTH) {
        const newScore = aiScore + 1;
        setAiScore(newScore);
        return {
          x: GAME_WIDTH / 2,
          y: GAME_HEIGHT / 2,
          dx: -BALL_SPEED,
          dy: BALL_SPEED
        };
      }

      return { x: newX, y: newY, dx: newDx, dy: newDy };
    });

    // AI paddle movement
    setAiPaddle(prev => {
      const ballCenter = ball.y + BALL_SIZE / 2;
      const paddleCenter = prev.y + PADDLE_HEIGHT / 2;
      const diff = ballCenter - paddleCenter;
      
      let newY = prev.y;
      if (Math.abs(diff) > 5) {
        newY = diff > 0 
          ? Math.min(GAME_HEIGHT - PADDLE_HEIGHT, prev.y + 3)
          : Math.max(0, prev.y - 3);
      }
      
      return { ...prev, y: newY };
    });

    // Check game over
    if (playerScore >= 5 || aiScore >= 5) {
      setGameOver(true);
      onGameEnd(Math.max(playerScore, aiScore));
    }
  }, [isPlaying, gameOver, ball, playerPaddle, aiPaddle, playerScore, aiScore, onGameEnd, onScoreUpdate]);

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

      // Draw center line
      ctx.setLineDash([5, 5]);
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(GAME_WIDTH / 2, 0);
      ctx.lineTo(GAME_WIDTH / 2, GAME_HEIGHT);
      ctx.stroke();
      ctx.setLineDash([]);

      // Draw paddles
      ctx.fillStyle = '#fff';
      ctx.fillRect(playerPaddle.x, playerPaddle.y, playerPaddle.width, playerPaddle.height);
      ctx.fillRect(aiPaddle.x, aiPaddle.y, aiPaddle.width, aiPaddle.height);

      // Draw ball
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(ball.x + BALL_SIZE / 2, ball.y + BALL_SIZE / 2, BALL_SIZE / 2, 0, Math.PI * 2);
      ctx.fill();
    };

    draw();
  }, [ball, playerPaddle, aiPaddle]);

  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (e.code === 'KeyW') {
        e.preventDefault();
        movePlayerPaddle('up');
      } else if (e.code === 'KeyS') {
        e.preventDefault();
        movePlayerPaddle('down');
      } else if (e.code === 'KeyB') {
        e.preventDefault();
        if (!isPlaying && !gameOver) startGame();
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [movePlayerPaddle, isPlaying, gameOver]);

  return (
    <div className="flex flex-col items-center space-y-6">
      <div className="text-center">
        <h3 className="text-2xl font-bold text-white mb-2">Pong</h3>
        <p className="text-gray-300 mb-4">
          {!isPlaying && !gameOver ? 'Press SPACE to start' : 'Use arrow keys to move!'}
        </p>
        <div className="flex justify-center space-x-8">
          <div className="score-display">
            <span className="text-lg font-semibold">AI: {aiScore}</span>
          </div>
          <div className="score-display">
            <span className="text-lg font-semibold">You: {playerScore}</span>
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
              <div className="text-4xl mb-2">🏓</div>
              <div className="text-xl font-bold">Game Over!</div>
              <div className="text-sm text-gray-300">
                {playerScore > aiScore ? 'You Win!' : 'AI Wins!'}
              </div>
            </div>
          </div>
        )}

        {!isPlaying && !gameOver && (
          <div className="absolute inset-0 bg-black/50 flex items-center justify-center rounded-lg">
            <div className="text-center text-white">
              <div className="text-4xl mb-4">🏓</div>
              <div className="text-xl font-bold mb-4">Pong</div>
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
      <div className="grid grid-cols-2 gap-4 w-40 sm:hidden">
        <button
          className="game-button-secondary text-sm py-2"
          onClick={() => movePlayerPaddle('up')}
          disabled={!isPlaying}
        >
          W Up
        </button>
        <button
          className="game-button-secondary text-sm py-2"
          onClick={() => movePlayerPaddle('down')}
          disabled={!isPlaying}
        >
          S Down
        </button>
      </div>

      <div className="text-center text-sm text-gray-400 max-w-md">
        <p>🎮 Controls:</p>
        <p>• WS: Move paddle up/down</p>
        <p>• B: Start game</p>
        <p>• First to 5 points wins!</p>
      </div>
    </div>
  );
};

export default PongGame;
