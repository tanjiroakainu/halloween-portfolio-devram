import React, { useState, useEffect, useCallback } from 'react';
import { GameProps } from '../types/Game';

interface Car {
  x: number;
  y: number;
  width: number;
  height: number;
}

interface Obstacle {
  id: number;
  x: number;
  y: number;
  width: number;
  height: number;
  speed: number;
}

const GAME_WIDTH = 300;
const GAME_HEIGHT = 500;
const ROAD_WIDTH = 200;
const CAR_WIDTH = 40;
const CAR_HEIGHT = 60;
const OBSTACLE_WIDTH = 40;
const OBSTACLE_HEIGHT = 60;
const CAR_SPEED = 5;
const OBSTACLE_SPEED = 3;

const RacingGame: React.FC<GameProps> = ({ onGameEnd, onScoreUpdate }) => {
  const [playerCar, setPlayerCar] = useState<Car>({
    x: GAME_WIDTH / 2 - CAR_WIDTH / 2,
    y: GAME_HEIGHT - CAR_HEIGHT - 20,
    width: CAR_WIDTH,
    height: CAR_HEIGHT
  });
  const [obstacles, setObstacles] = useState<Obstacle[]>([]);
  const [score, setScore] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [roadOffset, setRoadOffset] = useState(0);

  const createObstacle = useCallback((): Obstacle => {
    const lanes = [
      GAME_WIDTH / 2 - ROAD_WIDTH / 2 + 20,
      GAME_WIDTH / 2 - ROAD_WIDTH / 2 + 80,
      GAME_WIDTH / 2 - ROAD_WIDTH / 2 + 140
    ];
    return {
      id: Date.now() + Math.random(),
      x: lanes[Math.floor(Math.random() * lanes.length)],
      y: -OBSTACLE_HEIGHT,
      width: OBSTACLE_WIDTH,
      height: OBSTACLE_HEIGHT,
      speed: OBSTACLE_SPEED + Math.random() * 2
    };
  }, []);

  const resetGame = () => {
    setPlayerCar({
      x: GAME_WIDTH / 2 - CAR_WIDTH / 2,
      y: GAME_HEIGHT - CAR_HEIGHT - 20,
      width: CAR_WIDTH,
      height: CAR_HEIGHT
    });
    setObstacles([]);
    setScore(0);
    setIsPlaying(false);
    setGameOver(false);
    setRoadOffset(0);
  };

  const startGame = () => {
    setIsPlaying(true);
    setGameOver(false);
  };

  const moveCar = useCallback((direction: 'left' | 'right') => {
    if (!isPlaying) return;
    
    setPlayerCar(prev => {
      const roadLeft = GAME_WIDTH / 2 - ROAD_WIDTH / 2;
      const roadRight = GAME_WIDTH / 2 + ROAD_WIDTH / 2 - CAR_WIDTH;
      
      const newX = direction === 'left' 
        ? Math.max(roadLeft, prev.x - 30)
        : Math.min(roadRight, prev.x + 30);
      
      return { ...prev, x: newX };
    });
  }, [isPlaying]);

  const updateGame = useCallback(() => {
    if (!isPlaying || gameOver) return;

    // Update road animation
    setRoadOffset(prev => (prev + 2) % 40);

    // Update obstacles
    setObstacles(prevObstacles => {
      const updated = prevObstacles
        .map(obstacle => ({ ...obstacle, y: obstacle.y + obstacle.speed }))
        .filter(obstacle => obstacle.y < GAME_HEIGHT);

      // Add new obstacles
      if (Math.random() < 0.02) {
        updated.push(createObstacle());
      }

      return updated;
    });

    // Check collisions
    const playerRect = {
      x: playerCar.x,
      y: playerCar.y,
      width: playerCar.width,
      height: playerCar.height
    };

    const collision = obstacles.some(obstacle => {
      return (
        playerRect.x < obstacle.x + obstacle.width &&
        playerRect.x + playerRect.width > obstacle.x &&
        playerRect.y < obstacle.y + obstacle.height &&
        playerRect.y + playerRect.height > obstacle.y
      );
    });

    if (collision) {
      setGameOver(true);
      onGameEnd(score);
      return;
    }

    // Update score
    const newScore = score + 1;
    setScore(newScore);
    onScoreUpdate(newScore);
  }, [isPlaying, gameOver, playerCar, obstacles, score, onGameEnd, onScoreUpdate, createObstacle]);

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
      ctx.fillStyle = '#2D5016';
      ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

      // Draw road
      ctx.fillStyle = '#404040';
      ctx.fillRect(GAME_WIDTH / 2 - ROAD_WIDTH / 2, 0, ROAD_WIDTH, GAME_HEIGHT);

      // Draw road markings
      ctx.strokeStyle = '#FFFF00';
      ctx.lineWidth = 2;
      ctx.setLineDash([20, 20]);
      ctx.beginPath();
      ctx.moveTo(GAME_WIDTH / 2, roadOffset);
      ctx.lineTo(GAME_WIDTH / 2, GAME_HEIGHT);
      ctx.stroke();
      ctx.setLineDash([]);

      // Draw road edges
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(GAME_WIDTH / 2 - ROAD_WIDTH / 2, 0);
      ctx.lineTo(GAME_WIDTH / 2 - ROAD_WIDTH / 2, GAME_HEIGHT);
      ctx.moveTo(GAME_WIDTH / 2 + ROAD_WIDTH / 2, 0);
      ctx.lineTo(GAME_WIDTH / 2 + ROAD_WIDTH / 2, GAME_HEIGHT);
      ctx.stroke();

      // Draw obstacles
      ctx.fillStyle = '#FF0000';
      obstacles.forEach(obstacle => {
        ctx.fillRect(obstacle.x, obstacle.y, obstacle.width, obstacle.height);
      });

      // Draw player car
      ctx.fillStyle = '#0066CC';
      ctx.fillRect(playerCar.x, playerCar.y, playerCar.width, playerCar.height);
      
      // Car details
      ctx.fillStyle = '#fff';
      ctx.fillRect(playerCar.x + 5, playerCar.y + 10, 10, 5);
      ctx.fillRect(playerCar.x + 25, playerCar.y + 10, 10, 5);
      ctx.fillRect(playerCar.x + 5, playerCar.y + 40, 10, 5);
      ctx.fillRect(playerCar.x + 25, playerCar.y + 40, 10, 5);
    };

    draw();
  }, [playerCar, obstacles, roadOffset]);

  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (e.code === 'KeyA') {
        e.preventDefault();
        moveCar('left');
      } else if (e.code === 'KeyD') {
        e.preventDefault();
        moveCar('right');
      } else if (e.code === 'KeyB') {
        e.preventDefault();
        if (!isPlaying && !gameOver) startGame();
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [moveCar, isPlaying, gameOver]);

  return (
    <div className="flex flex-col items-center space-y-6">
      <div className="text-center">
        <h3 className="text-2xl font-bold text-white mb-2">Racing Game</h3>
        <p className="text-gray-300 mb-4">
          {!isPlaying && !gameOver ? 'Press SPACE to start' : 'Avoid red cars!'}
        </p>
        <div className="score-display">
          <span className="text-lg font-semibold">Score: {score}</span>
        </div>
      </div>

      <div className="relative">
        <canvas
          width={GAME_WIDTH}
          height={GAME_HEIGHT}
          className="border-2 border-white/30 rounded-lg bg-green-800"
        />

        {gameOver && (
          <div className="absolute inset-0 bg-black/50 flex items-center justify-center rounded-lg">
            <div className="text-center text-white">
              <div className="text-4xl mb-2">🏎️</div>
              <div className="text-xl font-bold">Crash!</div>
              <div className="text-sm text-gray-300">Final Score: {score}</div>
            </div>
          </div>
        )}

        {!isPlaying && !gameOver && (
          <div className="absolute inset-0 bg-black/50 flex items-center justify-center rounded-lg">
            <div className="text-center text-white">
              <div className="text-4xl mb-4">🏎️</div>
              <div className="text-xl font-bold mb-4">Racing Game</div>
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
          onClick={() => moveCar('left')}
          disabled={!isPlaying}
        >
          A Left
        </button>
        <button
          className="game-button-secondary text-sm py-2"
          onClick={() => moveCar('right')}
          disabled={!isPlaying}
        >
          D Right
        </button>
      </div>

      <div className="text-center text-sm text-gray-400 max-w-md">
        <p>🎮 Controls:</p>
        <p>• AD: Move left/right</p>
        <p>• B: Start game</p>
        <p>• Avoid red cars to survive!</p>
      </div>
    </div>
  );
};

export default RacingGame;
