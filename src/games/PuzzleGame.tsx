import React, { useState, useEffect, useCallback } from 'react';
import { GameProps } from '../types/Game';

interface Block {
  x: number;
  y: number;
  color: string;
}

interface Piece {
  blocks: Block[];
  x: number;
  y: number;
}

const GAME_WIDTH = 300;
const GAME_HEIGHT = 400;
const BLOCK_SIZE = 30;
const BOARD_WIDTH = GAME_WIDTH / BLOCK_SIZE;
const BOARD_HEIGHT = GAME_HEIGHT / BLOCK_SIZE;

const PuzzleGame: React.FC<GameProps> = ({ onGameEnd, onScoreUpdate }) => {
  const [board, setBoard] = useState<string[][]>([]);
  const [currentPiece, setCurrentPiece] = useState<Piece | null>(null);
  const [nextPiece, setNextPiece] = useState<Piece | null>(null);
  const [score, setScore] = useState(0);
  const [lines, setLines] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [fallTime, setFallTime] = useState(0);

  const colors = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7', '#DDA0DD'];

  const createPiece = useCallback((): Piece => {
    const shapes = [
      // I piece
      [{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 2, y: 0 }, { x: 3, y: 0 }],
      // O piece
      [{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 0, y: 1 }, { x: 1, y: 1 }],
      // T piece
      [{ x: 1, y: 0 }, { x: 0, y: 1 }, { x: 1, y: 1 }, { x: 2, y: 1 }],
      // L piece
      [{ x: 0, y: 0 }, { x: 0, y: 1 }, { x: 0, y: 2 }, { x: 1, y: 2 }],
      // J piece
      [{ x: 1, y: 0 }, { x: 1, y: 1 }, { x: 1, y: 2 }, { x: 0, y: 2 }],
      // S piece
      [{ x: 1, y: 0 }, { x: 2, y: 0 }, { x: 0, y: 1 }, { x: 1, y: 1 }],
      // Z piece
      [{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 1, y: 1 }, { x: 2, y: 1 }]
    ];
    
    const shape = shapes[Math.floor(Math.random() * shapes.length)];
    const color = colors[Math.floor(Math.random() * colors.length)];
    
    return {
      blocks: shape.map(block => ({ ...block, color })),
      x: Math.floor(BOARD_WIDTH / 2) - 2,
      y: 0
    };
  }, [colors]);

  const initializeBoard = useCallback(() => {
    const newBoard: string[][] = [];
    for (let y = 0; y < BOARD_HEIGHT; y++) {
      newBoard[y] = [];
      for (let x = 0; x < BOARD_WIDTH; x++) {
        newBoard[y][x] = '';
      }
    }
    setBoard(newBoard);
  }, []);

  const resetGame = () => {
    initializeBoard();
    setCurrentPiece(null);
    setNextPiece(null);
    setScore(0);
    setLines(0);
    setIsPlaying(false);
    setGameOver(false);
    setFallTime(0);
  };

  const startGame = () => {
    initializeBoard();
    setCurrentPiece(createPiece());
    setNextPiece(createPiece());
    setIsPlaying(true);
    setGameOver(false);
    setScore(0);
    setLines(0);
    setFallTime(0);
  };

  const isValidPosition = useCallback((piece: Piece, dx: number = 0, dy: number = 0): boolean => {
    return piece.blocks.every(block => {
      const newX = piece.x + block.x + dx;
      const newY = piece.y + block.y + dy;
      
      if (newX < 0 || newX >= BOARD_WIDTH || newY >= BOARD_HEIGHT) {
        return false;
      }
      
      if (newY >= 0 && board[newY] && board[newY][newX]) {
        return false;
      }
      
      return true;
    });
  }, [board]);

  const placePiece = useCallback(() => {
    if (!currentPiece) return;
    
    const newBoard = board.map(row => [...row]);
    currentPiece.blocks.forEach(block => {
      const x = currentPiece.x + block.x;
      const y = currentPiece.y + block.y;
      if (y >= 0) {
        newBoard[y][x] = block.color;
      }
    });
    setBoard(newBoard);
    
    // Check for completed lines
    let completedLines = 0;
    for (let y = BOARD_HEIGHT - 1; y >= 0; y--) {
      if (newBoard[y].every(cell => cell !== '')) {
        newBoard.splice(y, 1);
        newBoard.unshift(new Array(BOARD_WIDTH).fill(''));
        completedLines++;
        y++; // Check the same line again
      }
    }
    
    if (completedLines > 0) {
      const newLines = lines + completedLines;
      const newScore = score + completedLines * 100 * (completedLines + 1);
      setLines(newLines);
      setScore(newScore);
      onScoreUpdate(newScore);
    }
    
    // Check game over
    if (currentPiece.y <= 0) {
      setGameOver(true);
      onGameEnd(score);
      return;
    }
    
    setCurrentPiece(nextPiece);
    setNextPiece(createPiece());
  }, [currentPiece, board, lines, score, onGameEnd, nextPiece, createPiece]);

  const movePiece = useCallback((dx: number, dy: number) => {
    if (!currentPiece || !isPlaying) return;
    
    if (isValidPosition(currentPiece, dx, dy)) {
      setCurrentPiece(prev => prev ? { ...prev, x: prev.x + dx, y: prev.y + dy } : null);
    } else if (dy > 0) {
      placePiece();
    }
  }, [currentPiece, isPlaying, isValidPosition, placePiece]);

  const rotatePiece = useCallback(() => {
    if (!currentPiece || !isPlaying) return;
    
    const rotatedBlocks = currentPiece.blocks.map(block => ({
      x: -block.y,
      y: block.x,
      color: block.color
    }));
    
    const rotatedPiece = {
      ...currentPiece,
      blocks: rotatedBlocks
    };
    
    if (isValidPosition(rotatedPiece)) {
      setCurrentPiece(rotatedPiece);
    }
  }, [currentPiece, isPlaying, isValidPosition]);

  const updateGame = useCallback(() => {
    if (!isPlaying || gameOver) return;
    
    setFallTime(prev => {
      if (prev >= 1000) {
        movePiece(0, 1);
        return 0;
      }
      return prev + 16;
    });
  }, [isPlaying, gameOver, movePiece]);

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

      // Draw board
      for (let y = 0; y < BOARD_HEIGHT; y++) {
        for (let x = 0; x < BOARD_WIDTH; x++) {
          if (board[y] && board[y][x]) {
            ctx.fillStyle = board[y][x];
            ctx.fillRect(x * BLOCK_SIZE, y * BLOCK_SIZE, BLOCK_SIZE, BLOCK_SIZE);
            ctx.strokeStyle = '#fff';
            ctx.lineWidth = 1;
            ctx.strokeRect(x * BLOCK_SIZE, y * BLOCK_SIZE, BLOCK_SIZE, BLOCK_SIZE);
          }
        }
      }

      // Draw current piece
      if (currentPiece) {
        currentPiece.blocks.forEach(block => {
          const x = (currentPiece.x + block.x) * BLOCK_SIZE;
          const y = (currentPiece.y + block.y) * BLOCK_SIZE;
          ctx.fillStyle = block.color;
          ctx.fillRect(x, y, BLOCK_SIZE, BLOCK_SIZE);
          ctx.strokeStyle = '#fff';
          ctx.lineWidth = 1;
          ctx.strokeRect(x, y, BLOCK_SIZE, BLOCK_SIZE);
        });
      }
    };

    draw();
  }, [board, currentPiece]);

  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      switch (e.code) {
        case 'KeyA':
          e.preventDefault();
          movePiece(-1, 0);
          break;
        case 'KeyD':
          e.preventDefault();
          movePiece(1, 0);
          break;
        case 'KeyS':
          e.preventDefault();
          movePiece(0, 1);
          break;
        case 'KeyW':
          e.preventDefault();
          rotatePiece();
          break;
        case 'KeyB':
          e.preventDefault();
          if (!isPlaying && !gameOver) startGame();
          break;
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [movePiece, rotatePiece, isPlaying, gameOver]);

  return (
    <div className="flex flex-col items-center space-y-6">
      <div className="text-center">
        <h3 className="text-2xl font-bold text-white mb-2">Puzzle Blocks</h3>
        <p className="text-gray-300 mb-4">
          {!isPlaying && !gameOver ? 'Press SPACE to start' : 'Arrange blocks to clear lines!'}
        </p>
        <div className="flex justify-center space-x-8">
          <div className="score-display">
            <span className="text-lg font-semibold">Score: {score}</span>
          </div>
          <div className="score-display">
            <span className="text-lg font-semibold">Lines: {lines}</span>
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
              <div className="text-4xl mb-2">🧩</div>
              <div className="text-xl font-bold">Game Over!</div>
              <div className="text-sm text-gray-300">Final Score: {score}</div>
            </div>
          </div>
        )}

        {!isPlaying && !gameOver && (
          <div className="absolute inset-0 bg-black/50 flex items-center justify-center rounded-lg">
            <div className="text-center text-white">
              <div className="text-4xl mb-4">🧩</div>
              <div className="text-xl font-bold mb-4">Puzzle Blocks</div>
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
      <div className="grid grid-cols-5 gap-2 w-60 sm:hidden">
        <button
          className="game-button-secondary text-sm py-2"
          onClick={() => movePiece(-1, 0)}
          disabled={!isPlaying}
        >
          A
        </button>
        <button
          className="game-button-secondary text-sm py-2"
          onClick={() => movePiece(0, 1)}
          disabled={!isPlaying}
        >
          S
        </button>
        <button
          className="game-button text-sm py-2"
          onClick={() => {
            if (!isPlaying && !gameOver) startGame();
            else if (isPlaying) movePiece(0, 1);
          }}
        >
          {!isPlaying ? 'Start' : 'B'}
        </button>
        <button
          className="game-button-secondary text-sm py-2"
          onClick={() => rotatePiece()}
          disabled={!isPlaying}
        >
          W
        </button>
        <button
          className="game-button-secondary text-sm py-2"
          onClick={() => movePiece(1, 0)}
          disabled={!isPlaying}
        >
          D
        </button>
      </div>

      <div className="text-center text-sm text-gray-400 max-w-md">
        <p>🎮 Controls:</p>
        <p>• WASD: Move/rotate</p>
        <p>• B: Start game</p>
        <p>• Complete lines to score points!</p>
      </div>
    </div>
  );
};

export default PuzzleGame;
