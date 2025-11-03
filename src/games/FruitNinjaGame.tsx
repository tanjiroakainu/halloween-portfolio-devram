import React, { useState, useEffect, useCallback } from 'react';
import { GameProps } from '../types/Game';

interface Fruit {
  id: number;
  x: number;
  y: number;
  dx: number;
  dy: number;
  type: 'apple' | 'banana' | 'orange' | 'bomb';
  sliced: boolean;
}

interface Slice {
  id: number;
  x: number;
  y: number;
  dx: number;
  dy: number;
  rotation: number;
  life: number;
}

const GAME_WIDTH = 400;
const GAME_HEIGHT = 500;
const FRUIT_SIZE = 40;
const SLICE_LIFE = 30;

const FruitNinjaGame: React.FC<GameProps> = ({ onGameEnd, onScoreUpdate }) => {
  const [fruits, setFruits] = useState<Fruit[]>([]);
  const [slices, setSlices] = useState<Slice[]>([]);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [timeLeft, setTimeLeft] = useState(60);
  const [isPlaying, setIsPlaying] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [missed, setMissed] = useState(0);

  const createFruit = useCallback((): Fruit => {
    const types: ('apple' | 'banana' | 'orange' | 'bomb')[] = ['apple', 'banana', 'orange', 'bomb'];
    const type = types[Math.floor(Math.random() * types.length)];
    const x = Math.random() * (GAME_WIDTH - FRUIT_SIZE);
    const dy = -12 - Math.random() * 8; // Much higher initial velocity
    const dx = (Math.random() - 0.5) * 2; // Slightly more horizontal movement
    
    return {
      id: Date.now() + Math.random(),
      x,
      y: GAME_HEIGHT - 20, // Start slightly above bottom
      dx,
      dy,
      type,
      sliced: false
    };
  }, []);

  const resetGame = () => {
    setFruits([]);
    setSlices([]);
    setScore(0);
    setCombo(0);
    setTimeLeft(60);
    setIsPlaying(false);
    setGameOver(false);
    setMissed(0);
  };

  const startGame = () => {
    setIsPlaying(true);
    setGameOver(false);
    setTimeLeft(60);
    setScore(0);
    setCombo(0);
    setMissed(0);
  };

  const sliceFruit = useCallback((fruitId: number, x: number, y: number) => {
    if (!isPlaying) return;
    
    setFruits(prevFruits => {
      const fruit = prevFruits.find(f => f.id === fruitId);
      if (fruit && !fruit.sliced) {
        const points = fruit.type === 'bomb' ? -20 : 10 + combo * 2;
        const newScore = Math.max(0, score + points);
        setScore(newScore);
        onScoreUpdate(newScore);
        
        if (fruit.type === 'bomb') {
          setCombo(0);
          setMissed(prev => prev + 1);
        } else {
          setCombo(prev => prev + 1);
        }
        
        // Create slices
        const newSlices: Slice[] = [
          {
            id: Date.now() + Math.random(),
            x: fruit.x,
            y: fruit.y,
            dx: -2,
            dy: -3,
            rotation: 0,
            life: SLICE_LIFE
          },
          {
            id: Date.now() + Math.random() + 1,
            x: fruit.x,
            y: fruit.y,
            dx: 2,
            dy: -3,
            rotation: 0,
            life: SLICE_LIFE
          }
        ];
        setSlices(prevSlices => [...prevSlices, ...newSlices]);
        
        return prevFruits.filter(f => f.id !== fruitId);
      }
      return prevFruits;
    });
  }, [isPlaying, score, combo, onScoreUpdate]);

  const updateGame = useCallback(() => {
    if (!isPlaying || gameOver) return;

    // Update fruits
    setFruits(prevFruits => {
      let updatedFruits = prevFruits.map(fruit => ({
        ...fruit,
        x: fruit.x + fruit.dx,
        y: fruit.y + fruit.dy,
        dy: fruit.dy + 0.3 // gravity (slightly faster for better arc)
      })).filter(fruit => fruit.y < GAME_HEIGHT + FRUIT_SIZE);

      // Add new fruits (much slower)
      if (Math.random() < 0.02) {
        updatedFruits.push(createFruit());
      }

      return updatedFruits;
    });

    // Update slices
    setSlices(prevSlices => {
      return prevSlices.map(slice => ({
        ...slice,
        x: slice.x + slice.dx,
        y: slice.y + slice.dy,
        dy: slice.dy + 0.3,
        rotation: slice.rotation + 0.1,
        life: slice.life - 1
      })).filter(slice => slice.life > 0);
    });
  }, [isPlaying, gameOver, createFruit]);

  // Separate timer effect
  useEffect(() => {
    if (!isPlaying || gameOver) return;
    
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          setGameOver(true);
          onGameEnd(score);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isPlaying, gameOver, score, onGameEnd]);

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

      // Draw fruits
      fruits.forEach(fruit => {
        ctx.save();
        ctx.translate(fruit.x + FRUIT_SIZE / 2, fruit.y + FRUIT_SIZE / 2);
        
        switch (fruit.type) {
          case 'apple':
            ctx.fillStyle = '#FF0000';
            ctx.beginPath();
            ctx.arc(0, 0, FRUIT_SIZE / 2, 0, Math.PI * 2);
            ctx.fill();
            break;
          case 'banana':
            ctx.fillStyle = '#FFFF00';
            ctx.fillRect(-FRUIT_SIZE / 2, -FRUIT_SIZE / 4, FRUIT_SIZE, FRUIT_SIZE / 2);
            break;
          case 'orange':
            ctx.fillStyle = '#FFA500';
            ctx.beginPath();
            ctx.arc(0, 0, FRUIT_SIZE / 2, 0, Math.PI * 2);
            ctx.fill();
            break;
          case 'bomb':
            ctx.fillStyle = '#000';
            ctx.beginPath();
            ctx.arc(0, 0, FRUIT_SIZE / 2, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#FF0000';
            ctx.beginPath();
            ctx.arc(0, 0, FRUIT_SIZE / 4, 0, Math.PI * 2);
            ctx.fill();
            break;
        }
        ctx.restore();
      });

      // Draw slices
      slices.forEach(slice => {
        ctx.save();
        ctx.translate(slice.x, slice.y);
        ctx.rotate(slice.rotation);
        ctx.fillStyle = '#FFD700';
        ctx.fillRect(-10, -2, 20, 4);
        ctx.restore();
      });
    };

    draw();
  }, [fruits, slices]);

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isPlaying) return;
    
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    // Check all fruits for collision
    fruits.forEach(fruit => {
      const fruitCenterX = fruit.x + FRUIT_SIZE / 2;
      const fruitCenterY = fruit.y + FRUIT_SIZE / 2;
      const distance = Math.sqrt((x - fruitCenterX) ** 2 + (y - fruitCenterY) ** 2);
      
      // Larger hit area for easier slicing
      if (distance <= FRUIT_SIZE / 2 + 10) {
        sliceFruit(fruit.id, x, y);
      }
    });
  };

  return (
    <div className="flex flex-col items-center space-y-6">
      <div className="text-center">
        <h3 className="text-2xl font-bold text-white mb-2">Fruit Ninja</h3>
        <p className="text-gray-300 mb-4">
          {!isPlaying && !gameOver ? 'Press START to begin' : 'Slice fruits, avoid bombs!'}
        </p>
        <div className="flex justify-center space-x-6">
          <div className="score-display">
            <span className="text-lg font-semibold">Score: {score}</span>
          </div>
          <div className="score-display">
            <span className="text-lg font-semibold">Combo: {combo}</span>
          </div>
          <div className="score-display">
            <span className="text-lg font-semibold">Time: {timeLeft}s</span>
          </div>
        </div>
      </div>

      <div className="relative">
        <canvas
          width={GAME_WIDTH}
          height={GAME_HEIGHT}
          className="border-2 border-white/30 rounded-lg bg-blue-400"
          onClick={handleCanvasClick}
        />

        {gameOver && (
          <div className="absolute inset-0 bg-black/50 flex items-center justify-center rounded-lg">
            <div className="text-center text-white">
              <div className="text-4xl mb-2">🍎</div>
              <div className="text-xl font-bold">Game Over!</div>
              <div className="text-sm text-gray-300">Final Score: {score}</div>
            </div>
          </div>
        )}

        {!isPlaying && !gameOver && (
          <div className="absolute inset-0 bg-black/50 flex items-center justify-center rounded-lg">
            <div className="text-center text-white">
              <div className="text-4xl mb-4">🍎</div>
              <div className="text-xl font-bold mb-4">Fruit Ninja</div>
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

      {/* Mobile Instructions */}
      <div className="text-center text-sm text-gray-400 max-w-md sm:hidden">
        <p>📱 Mobile: Tap fruits to slice them</p>
        <p>Avoid black bombs!</p>
      </div>

      <div className="text-center text-sm text-gray-400 max-w-md">
        <p>🎮 How to Play:</p>
        <p>• Click/tap fruits to slice them</p>
        <p>• Red = Apple (10 points)</p>
        <p>• Yellow = Banana (10 points)</p>
        <p>• Orange = Orange (10 points)</p>
        <p>• Black = Bomb (-20 points)</p>
        <p>• Build combos for bonus points!</p>
      </div>
    </div>
  );
};

export default FruitNinjaGame;
