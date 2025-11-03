import React, { useState, useEffect, useCallback } from 'react';
import { GameProps } from '../types/Game';

interface Position {
  x: number;
  y: number;
}

interface TetrisPiece {
  shape: number[][];
  color: string;
  position: Position;
}

const BOARD_WIDTH = 10;
const BOARD_HEIGHT = 20;

const PIECES = [
  {
    shape: [[1, 1, 1, 1]],
    color: 'bg-cyan-500'
  },
  {
    shape: [
      [1, 1],
      [1, 1]
    ],
    color: 'bg-yellow-500'
  },
  {
    shape: [
      [0, 1, 0],
      [1, 1, 1]
    ],
    color: 'bg-purple-500'
  },
  {
    shape: [
      [0, 1, 1],
      [1, 1, 0]
    ],
    color: 'bg-green-500'
  },
  {
    shape: [
      [1, 1, 0],
      [0, 1, 1]
    ],
    color: 'bg-red-500'
  },
  {
    shape: [
      [1, 0, 0],
      [1, 1, 1]
    ],
    color: 'bg-blue-500'
  },
  {
    shape: [
      [0, 0, 1],
      [1, 1, 1]
    ],
    color: 'bg-orange-500'
  }
];

const TetrisGame: React.FC<GameProps> = ({ onGameEnd, onScoreUpdate }) => {
  const [board, setBoard] = useState<number[][]>(() => 
    Array(BOARD_HEIGHT).fill(null).map(() => Array(BOARD_WIDTH).fill(0))
  );
  const [currentPiece, setCurrentPiece] = useState<TetrisPiece | null>(null);
  const [score, setScore] = useState(0);
  const [level, setLevel] = useState(1);
  const [lines, setLines] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);

  const createPiece = useCallback((): TetrisPiece => {
    const piece = PIECES[Math.floor(Math.random() * PIECES.length)];
    return {
      ...piece,
      position: { x: Math.floor(BOARD_WIDTH / 2) - Math.floor(piece.shape[0].length / 2), y: 0 }
    };
  }, []);

  const isValidPosition = useCallback((piece: TetrisPiece, newPosition: Position): boolean => {
    for (let y = 0; y < piece.shape.length; y++) {
      for (let x = 0; x < piece.shape[y].length; x++) {
        if (piece.shape[y][x]) {
          const newX = newPosition.x + x;
          const newY = newPosition.y + y;
          
          if (newX < 0 || newX >= BOARD_WIDTH || newY >= BOARD_HEIGHT) {
            return false;
          }
          
          if (newY >= 0 && board[newY][newX]) {
            return false;
          }
        }
      }
    }
    return true;
  }, [board]);

  const placePiece = useCallback((piece: TetrisPiece) => {
    const newBoard = board.map(row => [...row]);
    
    for (let y = 0; y < piece.shape.length; y++) {
      for (let x = 0; x < piece.shape[y].length; x++) {
        if (piece.shape[y][x]) {
          const boardY = piece.position.y + y;
          const boardX = piece.position.x + x;
          
          if (boardY >= 0) {
            newBoard[boardY][boardX] = 1;
          }
        }
      }
    }
    
    setBoard(newBoard);
    
    // Check for completed lines
    const completedLines: number[] = [];
    for (let y = 0; y < BOARD_HEIGHT; y++) {
      if (newBoard[y].every(cell => cell === 1)) {
        completedLines.push(y);
      }
    }
    
    if (completedLines.length > 0) {
      const newLines = lines + completedLines.length;
      const newScore = score + completedLines.length * 100 * level;
      const newLevel = Math.floor(newLines / 10) + 1;
      
      setLines(newLines);
      setScore(newScore);
      setLevel(newLevel);
      onScoreUpdate(newScore);
      
      // Remove completed lines
      const updatedBoard = newBoard.filter((_, index) => !completedLines.includes(index));
      const emptyLines = Array(completedLines.length).fill(null).map(() => Array(BOARD_WIDTH).fill(0));
      setBoard([...emptyLines, ...updatedBoard]);
    }
    
    // Check game over
    if (piece.position.y <= 0) {
      setGameOver(true);
      onGameEnd(score);
      return;
    }
    
    setCurrentPiece(createPiece());
  }, [board, lines, score, level, onGameEnd, onScoreUpdate, createPiece]);

  const movePiece = useCallback((dx: number, dy: number) => {
    if (!currentPiece || !isPlaying) return;
    
    const newPosition = {
      x: currentPiece.position.x + dx,
      y: currentPiece.position.y + dy
    };
    
    if (isValidPosition(currentPiece, newPosition)) {
      setCurrentPiece({ ...currentPiece, position: newPosition });
    } else if (dy > 0) {
      placePiece(currentPiece);
    }
  }, [currentPiece, isPlaying, placePiece, isValidPosition]);

  const rotatePiece = useCallback(() => {
    if (!currentPiece || !isPlaying) return;
    
    const rotatedShape = currentPiece.shape[0].map((_, index) =>
      currentPiece.shape.map(row => row[index]).reverse()
    );
    
    const rotatedPiece = { ...currentPiece, shape: rotatedShape };
    
    if (isValidPosition(rotatedPiece, currentPiece.position)) {
      setCurrentPiece(rotatedPiece);
    }
  }, [currentPiece, isPlaying, isValidPosition]);

  const dropPiece = useCallback(() => {
    if (!currentPiece || !isPlaying) return;
    
    let newY = currentPiece.position.y;
    while (isValidPosition(currentPiece, { ...currentPiece.position, y: newY + 1 })) {
      newY++;
    }
    
    setCurrentPiece({ ...currentPiece, position: { ...currentPiece.position, y: newY } });
    placePiece({ ...currentPiece, position: { ...currentPiece.position, y: newY } });
  }, [currentPiece, isPlaying, placePiece, isValidPosition]);

  const resetGame = () => {
    setBoard(Array(BOARD_HEIGHT).fill(null).map(() => Array(BOARD_WIDTH).fill(0)));
    setCurrentPiece(createPiece());
    setScore(0);
    setLevel(1);
    setLines(0);
    setGameOver(false);
    setIsPlaying(false);
  };

  const startGame = useCallback(() => {
    setIsPlaying(true);
    setCurrentPiece(createPiece());
  }, [createPiece]);

  useEffect(() => {
    if (!isPlaying || gameOver) return;
    
    const interval = setInterval(() => {
      movePiece(0, 1);
    }, Math.max(50, 500 - (level - 1) * 50));
    
    return () => clearInterval(interval);
  }, [isPlaying, gameOver, level, movePiece]);

  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (!isPlaying && e.code === 'KeyB') {
        startGame();
        return;
      }
      
      if (!isPlaying) return;
      
      switch (e.code) {
        case 'KeyA':
          movePiece(-1, 0);
          break;
        case 'KeyD':
          movePiece(1, 0);
          break;
        case 'KeyS':
          movePiece(0, 1);
          break;
        case 'KeyW':
          rotatePiece();
          break;
        case 'KeyB':
          dropPiece();
          break;
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [isPlaying, movePiece, rotatePiece, dropPiece, startGame]);

  const renderBoard = () => {
    const displayBoard = board.map(row => [...row]);
    
    if (currentPiece) {
      for (let y = 0; y < currentPiece.shape.length; y++) {
        for (let x = 0; x < currentPiece.shape[y].length; x++) {
          if (currentPiece.shape[y][x]) {
            const boardY = currentPiece.position.y + y;
            const boardX = currentPiece.position.x + x;
            
            if (boardY >= 0 && boardY < BOARD_HEIGHT && boardX >= 0 && boardX < BOARD_WIDTH) {
              displayBoard[boardY][boardX] = 2; // Mark current piece
            }
          }
        }
      }
    }
    
    return displayBoard;
  };

  return (
    <div className="flex flex-col items-center space-y-6">
      <div className="text-center">
        <h3 className="text-2xl font-bold text-white mb-2">Tetris</h3>
        <p className="text-gray-300 mb-4">
          {!isPlaying && !gameOver ? 'Press SPACE to start' : 'Use arrow keys to play'}
        </p>
        <div className="flex space-x-6 text-center">
          <div className="score-display">
            <div className="text-sm text-gray-300">Score</div>
            <div className="text-lg font-semibold">{score}</div>
          </div>
          <div className="score-display">
            <div className="text-sm text-gray-300">Level</div>
            <div className="text-lg font-semibold">{level}</div>
          </div>
          <div className="score-display">
            <div className="text-sm text-gray-300">Lines</div>
            <div className="text-lg font-semibold">{lines}</div>
          </div>
        </div>
      </div>

      <div className="relative">
        <div 
          className="bg-gray-900 border-2 border-white/30 rounded-lg p-2"
          style={{ 
            width: `${BOARD_WIDTH * 24 + 16}px`, 
            height: `${BOARD_HEIGHT * 24 + 16}px`,
            display: 'grid',
            gridTemplateColumns: `repeat(${BOARD_WIDTH}, 1fr)`,
            gridTemplateRows: `repeat(${BOARD_HEIGHT}, 1fr)`,
            gap: '2px'
          }}
        >
          {renderBoard().map((row, y) =>
            row.map((cell, x) => (
              <div
                key={`${y}-${x}`}
                className={`${
                  cell === 1 ? 'bg-gray-600' : 
                  cell === 2 ? 'bg-game-primary' : 
                  'bg-gray-800'
                } rounded-sm`}
              />
            ))
          )}
        </div>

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
            else if (isPlaying) dropPiece();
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
        <p>• B: Drop piece / Start game</p>
        <p>• Complete lines to score points!</p>
      </div>
    </div>
  );
};

export default TetrisGame;
