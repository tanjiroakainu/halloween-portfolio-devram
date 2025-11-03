import React, { useState, useEffect, useCallback } from 'react';
import { GameProps } from '../types/Game';

interface PuzzlePiece {
  id: number;
  x: number;
  y: number;
  correctX: number;
  correctY: number;
  color: string;
}

interface PuzzleState {
  pieces: PuzzlePiece[];
  emptyX: number;
  emptyY: number;
  moves: number;
  isComplete: boolean;
}

const PuzzleSolverGame: React.FC<GameProps> = ({ onGameEnd, onScoreUpdate }) => {
  const [gameState, setGameState] = useState<'menu' | 'playing' | 'gameOver' | 'victory'>('menu');
  const [score, setScore] = useState(0);
  const [level, setLevel] = useState(1);
  const [puzzle, setPuzzle] = useState<PuzzleState>({
    pieces: [],
    emptyX: 3,
    emptyY: 3,
    moves: 0,
    isComplete: false
  });
  const [timeLeft, setTimeLeft] = useState(120);

  const PUZZLE_SIZE = 4;
  const CELL_SIZE = 60;
  const CANVAS_WIDTH = PUZZLE_SIZE * CELL_SIZE;
  const CANVAS_HEIGHT = PUZZLE_SIZE * CELL_SIZE;

  const colors = [
    '#e53e3e', '#dd6b20', '#d69e2e', '#38a169',
    '#3182ce', '#805ad5', '#d53f8c', '#38b2ac',
    '#f56565', '#ed8936', '#ecc94b', '#48bb78',
    '#4299e1', '#9f7aea', '#ed64a6', '#4fd1c7'
  ];

  const generatePuzzle = useCallback(() => {
    const pieces: PuzzlePiece[] = [];
    let id = 0;

    for (let y = 0; y < PUZZLE_SIZE; y++) {
      for (let x = 0; x < PUZZLE_SIZE; x++) {
        if (x === PUZZLE_SIZE - 1 && y === PUZZLE_SIZE - 1) continue; // Empty space

        pieces.push({
          id: id++,
          x,
          y,
          correctX: x,
          correctY: y,
          color: colors[id - 1]
        });
      }
    }

    // Shuffle pieces
    for (let i = pieces.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pieces[i].x, pieces[j].x] = [pieces[j].x, pieces[i].x];
      [pieces[i].y, pieces[j].y] = [pieces[j].y, pieces[i].y];
    }

    return {
      pieces,
      emptyX: PUZZLE_SIZE - 1,
      emptyY: PUZZLE_SIZE - 1,
      moves: 0,
      isComplete: false
    };
  }, []);

  const movePiece = useCallback((pieceX: number, pieceY: number) => {
    const { emptyX, emptyY } = puzzle;
    
    // Check if piece is adjacent to empty space
    const isAdjacent = 
      (Math.abs(pieceX - emptyX) === 1 && pieceY === emptyY) ||
      (Math.abs(pieceY - emptyY) === 1 && pieceX === emptyX);

    if (!isAdjacent) return;

    setPuzzle(prev => {
      const newPieces = prev.pieces.map(piece => {
        if (piece.x === pieceX && piece.y === pieceY) {
          return { ...piece, x: emptyX, y: emptyY };
        }
        return piece;
      });

      // Check if puzzle is complete
      const isComplete = newPieces.every(piece => 
        piece.x === piece.correctX && piece.y === piece.correctY
      );

      if (isComplete) {
        const points = Math.max(1000 - prev.moves * 10, 100) + level * 200;
        setScore(prev => prev + points);
        onScoreUpdate(points);
        setGameState('victory');
      }

      return {
        ...prev,
        pieces: newPieces,
        emptyX: pieceX,
        emptyY: pieceY,
        moves: prev.moves + 1,
        isComplete
      };
    });
  }, [puzzle, level, onScoreUpdate]);

  const startGame = useCallback(() => {
    setGameState('playing');
    setScore(0);
    setLevel(1);
    setTimeLeft(120);
    setPuzzle(generatePuzzle());
  }, [generatePuzzle]);

  const nextLevel = useCallback(() => {
    setLevel(prev => prev + 1);
    setTimeLeft(prev => prev + 30); // Bonus time
    setPuzzle(generatePuzzle());
    setGameState('playing');
  }, [generatePuzzle]);

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (gameState !== 'playing') return;

    const { emptyX, emptyY } = puzzle;
    let targetX = emptyX;
    let targetY = emptyY;

    switch (e.key.toLowerCase()) {
      case 'w':
        targetY = Math.min(PUZZLE_SIZE - 1, emptyY + 1);
        break;
      case 's':
        targetY = Math.max(0, emptyY - 1);
        break;
      case 'a':
        targetX = Math.min(PUZZLE_SIZE - 1, emptyX + 1);
        break;
      case 'd':
        targetX = Math.max(0, emptyX - 1);
        break;
    }

    if (targetX !== emptyX || targetY !== emptyY) {
      movePiece(targetX, targetY);
    }
  }, [gameState, puzzle, movePiece]);

  const handleCanvasClick = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
    if (gameState !== 'playing') return;

    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.floor((e.clientX - rect.left) / CELL_SIZE);
    const y = Math.floor((e.clientY - rect.top) / CELL_SIZE);

    if (x >= 0 && x < PUZZLE_SIZE && y >= 0 && y < PUZZLE_SIZE) {
      movePiece(x, y);
    }
  }, [gameState, movePiece]);

  const handleTouchStart = useCallback((e: React.TouchEvent<HTMLCanvasElement>) => {
    if (gameState !== 'playing') return;

    e.preventDefault();
    const rect = e.currentTarget.getBoundingClientRect();
    const touch = e.touches[0];
    const x = Math.floor((touch.clientX - rect.left) / CELL_SIZE);
    const y = Math.floor((touch.clientY - rect.top) / CELL_SIZE);

    if (x >= 0 && x < PUZZLE_SIZE && y >= 0 && y < PUZZLE_SIZE) {
      movePiece(x, y);
    }
  }, [gameState, movePiece]);

  useEffect(() => {
    const timer = setInterval(() => {
      if (gameState === 'playing') {
        setTimeLeft(prev => {
          if (prev <= 1) {
            setGameState('gameOver');
            onGameEnd(score);
            return 0;
          }
          return prev - 1;
        });
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [gameState, score, onGameEnd]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  const draw = useCallback((ctx: CanvasRenderingContext2D) => {
    // Clear canvas
    ctx.fillStyle = '#1a1a2e';
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    // Draw grid
    ctx.strokeStyle = '#4a5568';
    ctx.lineWidth = 2;
    for (let i = 0; i <= PUZZLE_SIZE; i++) {
      ctx.beginPath();
      ctx.moveTo(i * CELL_SIZE, 0);
      ctx.lineTo(i * CELL_SIZE, CANVAS_HEIGHT);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(0, i * CELL_SIZE);
      ctx.lineTo(CANVAS_WIDTH, i * CELL_SIZE);
      ctx.stroke();
    }

    // Draw pieces
    puzzle.pieces.forEach(piece => {
      ctx.fillStyle = piece.color;
      ctx.fillRect(
        piece.x * CELL_SIZE + 2,
        piece.y * CELL_SIZE + 2,
        CELL_SIZE - 4,
        CELL_SIZE - 4
      );

      // Draw piece number
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 16px Arial';
      ctx.textAlign = 'center';
      ctx.fillText(
        (piece.correctY * PUZZLE_SIZE + piece.correctX + 1).toString(),
        piece.x * CELL_SIZE + CELL_SIZE / 2,
        piece.y * CELL_SIZE + CELL_SIZE / 2 + 6
      );
    });

    // Draw empty space
    ctx.fillStyle = '#2d3748';
    ctx.fillRect(
      puzzle.emptyX * CELL_SIZE + 2,
      puzzle.emptyY * CELL_SIZE + 2,
      CELL_SIZE - 4,
      CELL_SIZE - 4
    );

    // Draw UI
    ctx.fillStyle = '#ffffff';
    ctx.font = '16px Arial';
    ctx.textAlign = 'left';
    ctx.fillText(`Level: ${level}`, 10, CANVAS_HEIGHT + 25);
    ctx.fillText(`Moves: ${puzzle.moves}`, 10, CANVAS_HEIGHT + 45);
    ctx.fillText(`Time: ${timeLeft}`, 10, CANVAS_HEIGHT + 65);
    ctx.fillText(`Score: ${score}`, 10, CANVAS_HEIGHT + 85);
  }, [puzzle, level, timeLeft, score]);

  useEffect(() => {
    const canvas = document.getElementById('puzzle-canvas') as HTMLCanvasElement;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    draw(ctx);
  }, [draw]);

  if (gameState === 'menu') {
    return (
      <div className="text-center">
        <h2 className="text-2xl font-bold text-gradient mb-4">🧩 Puzzle Solver</h2>
        <p className="text-red-200 mb-6">Arrange the numbered pieces in order! Use WASD or click to move pieces.</p>
        <button onClick={startGame} className="game-button">
          Start Puzzle
        </button>
      </div>
    );
  }

  if (gameState === 'victory') {
    return (
      <div className="text-center">
        <h2 className="text-2xl font-bold text-gradient mb-4">🎉 Level Complete!</h2>
        <p className="text-red-200 mb-4">Moves: {puzzle.moves} | Score: {score}</p>
        <div className="space-x-4">
          <button onClick={nextLevel} className="game-button">
            Next Level
          </button>
          <button onClick={startGame} className="game-button-secondary">
            Restart
          </button>
        </div>
      </div>
    );
  }

  if (gameState === 'gameOver') {
    return (
      <div className="text-center">
        <h2 className="text-2xl font-bold text-gradient mb-4">⏰ Time's Up!</h2>
        <p className="text-red-200 mb-4">Final Score: {score}</p>
        <button onClick={startGame} className="game-button">
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="text-center">
      <div className="mb-4">
        <h3 className="text-xl font-bold text-gradient">🧩 Puzzle Solver</h3>
        <p className="text-red-200 text-sm">WASD: Move | Click pieces to slide them!</p>
      </div>
      
      <canvas
        id="puzzle-canvas"
        width={CANVAS_WIDTH}
        height={CANVAS_HEIGHT + 100}
        className="border-2 border-red-400/30 rounded-lg mx-auto"
        onClick={handleCanvasClick}
        onTouchStart={handleTouchStart}
        style={{ touchAction: 'none' }}
      />
      
      {/* Mobile Controls */}
      <div className="mt-4 flex justify-center space-x-2">
        <div className="flex flex-col space-y-2">
          <button className="w-12 h-12 bg-red-500/20 border border-red-400/30 rounded text-white font-bold">W</button>
          <div className="flex space-x-2">
            <button className="w-12 h-12 bg-red-500/20 border border-red-400/30 rounded text-white font-bold">A</button>
            <button className="w-12 h-12 bg-red-500/20 border border-red-400/30 rounded text-white font-bold">S</button>
            <button className="w-12 h-12 bg-red-500/20 border border-red-400/30 rounded text-white font-bold">D</button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PuzzleSolverGame;
