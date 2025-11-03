import React, { useState, useEffect, useCallback } from 'react';
import { GameProps } from '../types/Game';

interface Mole {
  id: number;
  x: number;
  y: number;
  active: boolean;
  duration: number;
  startTime: number;
}

const GAME_WIDTH = 400;
const GAME_HEIGHT = 400;
const MOLE_SIZE = 60;
const GRID_COLS = 3;
const GRID_ROWS = 3;
const CELL_WIDTH = GAME_WIDTH / GRID_COLS;
const CELL_HEIGHT = GAME_HEIGHT / GRID_ROWS;

const WhackAMoleGame: React.FC<GameProps> = ({ onGameEnd, onScoreUpdate }) => {
  const [moles, setMoles] = useState<Mole[]>([]);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(60);
  const [isPlaying, setIsPlaying] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [misses, setMisses] = useState(0);

  const createMole = useCallback((id: number): Mole => {
    const col = Math.floor(Math.random() * GRID_COLS);
    const row = Math.floor(Math.random() * GRID_ROWS);
    const duration = 2000 + Math.random() * 2000; // 2-4 seconds
    
    return {
      id,
      x: col * CELL_WIDTH + CELL_WIDTH / 2,
      y: row * CELL_HEIGHT + CELL_HEIGHT / 2,
      active: true,
      duration,
      startTime: Date.now()
    };
  }, []);

  const resetGame = () => {
    setMoles([]);
    setScore(0);
    setTimeLeft(60);
    setIsPlaying(false);
    setGameOver(false);
    setMisses(0);
  };

  const startGame = () => {
    setIsPlaying(true);
    setGameOver(false);
    setTimeLeft(60);
    setScore(0);
    setMisses(0);
  };

  const whackMole = useCallback((moleId: number) => {
    if (!isPlaying) return;
    
    setMoles(prevMoles => {
      const mole = prevMoles.find(m => m.id === moleId);
      if (mole && mole.active) {
        const newScore = score + 10;
        setScore(newScore);
        onScoreUpdate(newScore);
        return prevMoles.filter(m => m.id !== moleId);
      }
      return prevMoles;
    });
  }, [isPlaying, score, onScoreUpdate]);

  const missMole = useCallback(() => {
    if (!isPlaying) return;
    const newMisses = misses + 1;
    setMisses(newMisses);
    if (newMisses >= 10) {
      setGameOver(true);
      onGameEnd(score);
    }
  }, [isPlaying, misses, score, onGameEnd]);

  const updateGame = useCallback(() => {
    if (!isPlaying || gameOver) return;

    // Update timer
    setTimeLeft(prev => {
      if (prev <= 1) {
        setGameOver(true);
        onGameEnd(score);
        return 0;
      }
      return prev - 1;
    });

    // Update moles
    setMoles(prevMoles => {
      const now = Date.now();
      let updatedMoles = prevMoles.filter(mole => {
        const elapsed = now - mole.startTime;
        if (elapsed >= mole.duration) {
          missMole();
          return false;
        }
        return true;
      });

      // Add new moles
      if (Math.random() < 0.3 && updatedMoles.length < 3) {
        const newMole = createMole(Date.now() + Math.random());
        updatedMoles.push(newMole);
      }

      return updatedMoles;
    });
  }, [isPlaying, gameOver, score, onGameEnd, missMole, createMole]);

  useEffect(() => {
    const interval = setInterval(updateGame, 100);
    return () => clearInterval(interval);
  }, [updateGame]);

  useEffect(() => {
    const canvas = document.querySelector('canvas');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const draw = () => {
      // Clear canvas
      ctx.fillStyle = '#8B4513';
      ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

      // Draw grid
      ctx.strokeStyle = '#654321';
      ctx.lineWidth = 2;
      for (let i = 1; i < GRID_COLS; i++) {
        ctx.beginPath();
        ctx.moveTo(i * CELL_WIDTH, 0);
        ctx.lineTo(i * CELL_WIDTH, GAME_HEIGHT);
        ctx.stroke();
      }
      for (let i = 1; i < GRID_ROWS; i++) {
        ctx.beginPath();
        ctx.moveTo(0, i * CELL_HEIGHT);
        ctx.lineTo(GAME_WIDTH, i * CELL_HEIGHT);
        ctx.stroke();
      }

      // Draw moles
      moles.forEach(mole => {
        ctx.fillStyle = '#8B4513';
        ctx.beginPath();
        ctx.arc(mole.x, mole.y, MOLE_SIZE / 2, 0, Math.PI * 2);
        ctx.fill();
        
        // Mole face
        ctx.fillStyle = '#000';
        ctx.beginPath();
        ctx.arc(mole.x - 10, mole.y - 10, 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(mole.x + 10, mole.y - 10, 3, 0, Math.PI * 2);
        ctx.fill();
        
        // Mole nose
        ctx.fillStyle = '#FF69B4';
        ctx.beginPath();
        ctx.arc(mole.x, mole.y + 5, 2, 0, Math.PI * 2);
        ctx.fill();
      });
    };

    draw();
  }, [moles]);

  return (
    <div className="flex flex-col items-center space-y-6">
      <div className="text-center">
        <h3 className="text-2xl font-bold text-white mb-2">Whack-a-Mole</h3>
        <p className="text-gray-300 mb-4">
          {!isPlaying && !gameOver ? 'Press START to begin' : 'Whack the moles before they disappear!'}
        </p>
        <div className="flex justify-center space-x-8">
          <div className="score-display">
            <span className="text-lg font-semibold">Score: {score}</span>
          </div>
          <div className="score-display">
            <span className="text-lg font-semibold">Time: {timeLeft}s</span>
          </div>
          <div className="score-display">
            <span className="text-lg font-semibold">Misses: {misses}/10</span>
          </div>
        </div>
      </div>

      <div className="relative">
        <canvas
          width={GAME_WIDTH}
          height={GAME_HEIGHT}
          className="border-2 border-white/30 rounded-lg bg-amber-800"
          onClick={(e) => {
            if (!isPlaying) return;
            const rect = e.currentTarget.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            
            moles.forEach(mole => {
              const distance = Math.sqrt((x - mole.x) ** 2 + (y - mole.y) ** 2);
              if (distance <= MOLE_SIZE / 2) {
                whackMole(mole.id);
              }
            });
          }}
        />

        {gameOver && (
          <div className="absolute inset-0 bg-black/50 flex items-center justify-center rounded-lg">
            <div className="text-center text-white">
              <div className="text-4xl mb-2">🎯</div>
              <div className="text-xl font-bold">Game Over!</div>
              <div className="text-sm text-gray-300">Final Score: {score}</div>
            </div>
          </div>
        )}

        {!isPlaying && !gameOver && (
          <div className="absolute inset-0 bg-black/50 flex items-center justify-center rounded-lg">
            <div className="text-center text-white">
              <div className="text-4xl mb-4">🐹</div>
              <div className="text-xl font-bold mb-4">Whack-a-Mole</div>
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
        <p>📱 Mobile: Tap moles to whack them</p>
        <p>Don't let them escape!</p>
      </div>

      <div className="text-center text-sm text-gray-400 max-w-md">
        <p>🎮 How to Play:</p>
        <p>• Click/tap moles to whack them</p>
        <p>• Score 10 points per mole</p>
        <p>• Don't miss more than 10 moles</p>
        <p>• Survive for 60 seconds!</p>
      </div>
    </div>
  );
};

export default WhackAMoleGame;
