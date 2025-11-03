import React, { useState, useEffect, useCallback } from 'react';
import { GameProps } from '../types/Game';

interface Position {
  x: number;
  y: number;
}

const GRID_SIZE = 20;
const INITIAL_SPEED = 150;

const SnakeGame: React.FC<GameProps> = ({ onGameEnd, onScoreUpdate }) => {
  const [snake, setSnake] = useState<Position[]>([{ x: 10, y: 10 }]);
  const [food, setFood] = useState<Position>({ x: 15, y: 15 });
  const [direction, setDirection] = useState<Position>({ x: 0, y: 0 });
  const [gameOver, setGameOver] = useState(false);
  const [score, setScore] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  const generateFood = useCallback((): Position => {
    const newFood = {
      x: Math.floor(Math.random() * GRID_SIZE),
      y: Math.floor(Math.random() * GRID_SIZE)
    };
    
    // Make sure food doesn't spawn on snake
    const isOnSnake = snake.some(segment => 
      segment.x === newFood.x && segment.y === newFood.y
    );
    
    if (isOnSnake) {
      return generateFood();
    }
    
    return newFood;
  }, [snake]);

  const resetGame = () => {
    setSnake([{ x: 10, y: 10 }]);
    setFood(generateFood());
    setDirection({ x: 0, y: 0 });
    setGameOver(false);
    setScore(0);
    setIsPlaying(false);
  };

  const startGame = () => {
    setIsPlaying(true);
    setDirection({ x: 1, y: 0 });
  };

  const moveSnake = useCallback(() => {
    if (!isPlaying || gameOver) return;

    setSnake(prevSnake => {
      const newSnake = [...prevSnake];
      const head = { ...newSnake[0] };
      
      head.x += direction.x;
      head.y += direction.y;

      // Check wall collision
      if (head.x < 0 || head.x >= GRID_SIZE || head.y < 0 || head.y >= GRID_SIZE) {
        setGameOver(true);
        onGameEnd(score);
        return prevSnake;
      }

      // Check self collision
      if (newSnake.some(segment => segment.x === head.x && segment.y === head.y)) {
        setGameOver(true);
        onGameEnd(score);
        return prevSnake;
      }

      newSnake.unshift(head);

      // Check food collision
      if (head.x === food.x && head.y === food.y) {
        const newScore = score + 10;
        setScore(newScore);
        onScoreUpdate(newScore);
        setFood(generateFood());
      } else {
        newSnake.pop();
      }

      return newSnake;
    });
  }, [direction, isPlaying, gameOver, food, score, onGameEnd, onScoreUpdate, generateFood]);

  useEffect(() => {
    const interval = setInterval(moveSnake, INITIAL_SPEED);
    return () => clearInterval(interval);
  }, [moveSnake]);

  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (!isPlaying && e.code === 'KeyB') {
        startGame();
        return;
      }

      if (!isPlaying) return;

      switch (e.code) {
        case 'KeyW':
          if (direction.y === 0) setDirection({ x: 0, y: -1 });
          break;
        case 'KeyS':
          if (direction.y === 0) setDirection({ x: 0, y: 1 });
          break;
        case 'KeyA':
          if (direction.x === 0) setDirection({ x: -1, y: 0 });
          break;
        case 'KeyD':
          if (direction.x === 0) setDirection({ x: 1, y: 0 });
          break;
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [direction, isPlaying]);

  return (
    <div className="flex flex-col items-center space-y-6">
      <div className="text-center">
        <h3 className="text-2xl font-bold text-white mb-2">Snake Game</h3>
        <p className="text-gray-300 mb-4">
          {!isPlaying && !gameOver ? 'Press SPACE to start' : 'Use arrow keys to move'}
        </p>
        <div className="score-display">
          <span className="text-lg font-semibold">Score: {score}</span>
        </div>
      </div>

      <div className="relative">
        <div 
          className="bg-gray-900 border-2 border-white/30 rounded-lg"
          style={{ 
            width: `${GRID_SIZE * 20}px`, 
            height: `${GRID_SIZE * 20}px`,
            display: 'grid',
            gridTemplateColumns: `repeat(${GRID_SIZE}, 1fr)`,
            gridTemplateRows: `repeat(${GRID_SIZE}, 1fr)`
          }}
        >
          {/* Snake */}
          {snake.map((segment, index) => (
            <div
              key={index}
              className={`${index === 0 ? 'bg-game-primary' : 'bg-game-secondary'} rounded-sm`}
              style={{
                gridColumn: segment.x + 1,
                gridRow: segment.y + 1
              }}
            />
          ))}
          
          {/* Food */}
          <div
            className="bg-game-accent rounded-full animate-pulse"
            style={{
              gridColumn: food.x + 1,
              gridRow: food.y + 1
            }}
          />
        </div>

        {/* Game Over Overlay */}
        {gameOver && (
          <div className="absolute inset-0 bg-black/50 flex items-center justify-center rounded-lg">
            <div className="text-center text-white">
              <div className="text-4xl mb-2">💀</div>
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
      <div className="grid grid-cols-3 gap-2 w-40 sm:hidden">
        <div></div>
        <button
          className="game-button-secondary text-sm py-2"
          onClick={() => {
            if (isPlaying && direction.y === 0) setDirection({ x: 0, y: -1 });
          }}
          disabled={!isPlaying}
        >
          W
        </button>
        <div></div>
        <button
          className="game-button-secondary text-sm py-2"
          onClick={() => {
            if (isPlaying && direction.x === 0) setDirection({ x: -1, y: 0 });
          }}
          disabled={!isPlaying}
        >
          A
        </button>
        <button
          className="game-button text-sm py-2"
          onClick={() => {
            if (!isPlaying && !gameOver) startGame();
          }}
        >
          {!isPlaying ? 'Start' : 'B'}
        </button>
        <button
          className="game-button-secondary text-sm py-2"
          onClick={() => {
            if (isPlaying && direction.x === 0) setDirection({ x: 1, y: 0 });
          }}
          disabled={!isPlaying}
        >
          D
        </button>
        <div></div>
        <button
          className="game-button-secondary text-sm py-2"
          onClick={() => {
            if (isPlaying && direction.y === 0) setDirection({ x: 0, y: 1 });
          }}
          disabled={!isPlaying}
        >
          S
        </button>
        <div></div>
      </div>

      <div className="text-center text-sm text-gray-400 max-w-md">
        <p>🎮 Controls:</p>
        <p>• WASD: Move snake</p>
        <p>• B: Start game</p>
        <p>• Eat the yellow food to grow and score points!</p>
      </div>
    </div>
  );
};

export default SnakeGame;
