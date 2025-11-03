import React, { useState, useEffect, useCallback } from 'react';
import { GameProps } from '../types/Game';

type Board = number[][];

const Game2048: React.FC<GameProps> = ({ onGameEnd, onScoreUpdate }) => {
  const [board, setBoard] = useState<Board>(() => initializeBoard());
  const [score, setScore] = useState(0);
  const [bestScore, setBestScore] = useState(() => {
    const saved = localStorage.getItem('2048-best-score');
    return saved ? parseInt(saved) : 0;
  });
  const [gameOver, setGameOver] = useState(false);
  const [gameWon, setGameWon] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);

  function initializeBoard(): Board {
    const newBoard = Array(4).fill(null).map(() => Array(4).fill(0));
    addRandomTile(newBoard);
    addRandomTile(newBoard);
    return newBoard;
  }

  function addRandomTile(board: Board): void {
    const emptyCells: {row: number, col: number}[] = [];
    
    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 4; col++) {
        if (board[row][col] === 0) {
          emptyCells.push({ row, col });
        }
      }
    }
    
    if (emptyCells.length > 0) {
      const randomCell = emptyCells[Math.floor(Math.random() * emptyCells.length)];
      board[randomCell.row][randomCell.col] = Math.random() < 0.9 ? 2 : 4;
    }
  }

  const slideArray = (arr: number[]): { newArray: number[], points: number } => {
    const filtered = arr.filter(val => val !== 0);
    const missing = 4 - filtered.length;
    const zeros = Array(missing).fill(0);
    const newArray = filtered.concat(zeros);
    let points = 0;

    for (let i = 0; i < 3; i++) {
      if (newArray[i] !== 0 && newArray[i] === newArray[i + 1]) {
        newArray[i] *= 2;
        newArray[i + 1] = 0;
        points += newArray[i];
      }
    }

    const finalFiltered = newArray.filter(val => val !== 0);
    const finalMissing = 4 - finalFiltered.length;
    const finalZeros = Array(finalMissing).fill(0);
    
    return {
      newArray: finalFiltered.concat(finalZeros),
      points
    };
  };

  const moveLeft = useCallback((currentBoard: Board): { newBoard: Board, moved: boolean, points: number } => {
    const newBoard = currentBoard.map(row => [...row]);
    let moved = false;
    let totalPoints = 0;

    for (let row = 0; row < 4; row++) {
      const originalRow = [...newBoard[row]];
      const { newArray, points } = slideArray(newBoard[row]);
      newBoard[row] = newArray;
      totalPoints += points;
      
      if (JSON.stringify(originalRow) !== JSON.stringify(newArray)) {
        moved = true;
      }
    }

    return { newBoard, moved, points: totalPoints };
  }, []);

  const moveRight = useCallback((currentBoard: Board): { newBoard: Board, moved: boolean, points: number } => {
    const newBoard = currentBoard.map(row => [...row].reverse());
    const { newBoard: leftBoard, moved, points } = moveLeft(newBoard);
    const finalBoard = leftBoard.map(row => [...row].reverse());
    
    return { newBoard: finalBoard, moved, points };
  }, [moveLeft]);

  const moveUp = useCallback((currentBoard: Board): { newBoard: Board, moved: boolean, points: number } => {
    const transposed = Array(4).fill(null).map(() => Array(4).fill(0));
    
    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 4; col++) {
        transposed[col][row] = currentBoard[row][col];
      }
    }
    
    const { newBoard: leftBoard, moved, points } = moveLeft(transposed);
    
    const finalBoard = Array(4).fill(null).map(() => Array(4).fill(0));
    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 4; col++) {
        finalBoard[row][col] = leftBoard[col][row];
      }
    }
    
    return { newBoard: finalBoard, moved, points };
  }, [moveLeft]);

  const moveDown = useCallback((currentBoard: Board): { newBoard: Board, moved: boolean, points: number } => {
    const transposed = Array(4).fill(null).map(() => Array(4).fill(0));
    
    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 4; col++) {
        transposed[col][row] = currentBoard[row][col];
      }
    }
    
    const { newBoard: rightBoard, moved, points } = moveRight(transposed);
    
    const finalBoard = Array(4).fill(null).map(() => Array(4).fill(0));
    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 4; col++) {
        finalBoard[row][col] = rightBoard[col][row];
      }
    }
    
    return { newBoard: finalBoard, moved, points };
  }, [moveRight]);

  const canMove = useCallback((currentBoard: Board): boolean => {
    // Check for empty cells
    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 4; col++) {
        if (currentBoard[row][col] === 0) return true;
      }
    }

    // Check for possible merges
    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 4; col++) {
        const current = currentBoard[row][col];
        if (
          (row < 3 && current === currentBoard[row + 1][col]) ||
          (col < 3 && current === currentBoard[row][col + 1])
        ) {
          return true;
        }
      }
    }

    return false;
  }, []);

  const checkWin = useCallback((currentBoard: Board): boolean => {
    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 4; col++) {
        if (currentBoard[row][col] === 2048) {
          return true;
        }
      }
    }
    return false;
  }, []);

  const makeMove = useCallback((direction: 'left' | 'right' | 'up' | 'down') => {
    if (gameOver || gameWon || !isPlaying) return;

    let result;
    switch (direction) {
      case 'left':
        result = moveLeft(board);
        break;
      case 'right':
        result = moveRight(board);
        break;
      case 'up':
        result = moveUp(board);
        break;
      case 'down':
        result = moveDown(board);
        break;
      default:
        return;
    }

    if (!result.moved) return;

    const newBoard = [...result.newBoard];
    addRandomTile(newBoard);

    const newScore = score + result.points;
    setScore(newScore);
    onScoreUpdate(newScore);

    if (newScore > bestScore) {
      setBestScore(newScore);
      localStorage.setItem('2048-best-score', newScore.toString());
    }

    setBoard(newBoard);

    if (checkWin(newBoard) && !gameWon) {
      setGameWon(true);
      onGameEnd(newScore + 1000); // Bonus for winning
    } else if (!canMove(newBoard)) {
      setGameOver(true);
      onGameEnd(newScore);
    }
  }, [board, score, bestScore, gameOver, gameWon, isPlaying, moveLeft, moveRight, moveUp, moveDown, checkWin, canMove, onScoreUpdate, onGameEnd]);

  const resetGame = () => {
    setBoard(initializeBoard());
    setScore(0);
    setGameOver(false);
    setGameWon(false);
    setIsPlaying(false);
  };

  const startGame = () => {
    setIsPlaying(true);
  };

  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (!isPlaying && e.code === 'KeyB') {
        startGame();
        return;
      }

      if (!isPlaying) return;

      e.preventDefault();
      switch (e.code) {
        case 'KeyA':
          makeMove('left');
          break;
        case 'KeyD':
          makeMove('right');
          break;
        case 'KeyW':
          makeMove('up');
          break;
        case 'KeyS':
          makeMove('down');
          break;
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [isPlaying, makeMove]);

  const getTileColor = (value: number): string => {
    const colors: { [key: number]: string } = {
      2: 'bg-gray-200 text-gray-800',
      4: 'bg-gray-300 text-gray-800',
      8: 'bg-orange-300 text-white',
      16: 'bg-orange-400 text-white',
      32: 'bg-orange-500 text-white',
      64: 'bg-red-400 text-white',
      128: 'bg-yellow-400 text-white',
      256: 'bg-yellow-500 text-white',
      512: 'bg-yellow-600 text-white',
      1024: 'bg-yellow-700 text-white',
      2048: 'bg-yellow-800 text-white'
    };
    
    return colors[value] || 'bg-yellow-900 text-white';
  };

  return (
    <div className="flex flex-col items-center space-y-6">
      <div className="text-center">
        <h3 className="text-2xl font-bold text-white mb-2">2048</h3>
        <p className="text-gray-300 mb-4">
          {!isPlaying && !gameOver && !gameWon ? 'Press SPACE to start' :
           gameOver ? 'Game Over!' :
           gameWon ? 'You reached 2048!' :
           'Join numbers to get to 2048!'}
        </p>
        <div className="flex space-x-6 text-center">
          <div className="score-display">
            <div className="text-sm text-gray-300">Score</div>
            <div className="text-lg font-semibold">{score}</div>
          </div>
          <div className="score-display">
            <div className="text-sm text-gray-300">Best</div>
            <div className="text-lg font-semibold">{bestScore}</div>
          </div>
        </div>
      </div>

      <div className="relative">
        <div 
          className="bg-gray-700 border-2 border-white/30 rounded-lg p-2"
          style={{ 
            width: '320px',
            height: '320px',
            display: 'grid',
            gridTemplateColumns: 'repeat(4, 1fr)',
            gridTemplateRows: 'repeat(4, 1fr)',
            gap: '8px'
          }}
        >
          {board.map((row, rowIndex) =>
            row.map((cell, colIndex) => (
              <div
                key={`${rowIndex}-${colIndex}`}
                className={`rounded-lg flex items-center justify-center font-bold text-lg transition-all duration-150 ${
                  cell === 0 
                    ? 'bg-gray-600' 
                    : getTileColor(cell)
                }`}
              >
                {cell !== 0 && cell}
              </div>
            ))
          )}
        </div>

        {/* Game Over/Won Overlay */}
        {(gameOver || gameWon) && (
          <div className="absolute inset-0 bg-black/50 flex items-center justify-center rounded-lg">
            <div className="text-center text-white">
              <div className="text-4xl mb-2">
                {gameWon ? '🎉' : '💀'}
              </div>
              <div className="text-xl font-bold">
                {gameWon ? 'You Won!' : 'Game Over!'}
              </div>
              <div className="text-sm text-gray-300">Final Score: {score}</div>
            </div>
          </div>
        )}

        {/* Start Screen */}
        {!isPlaying && !gameOver && !gameWon && (
          <div className="absolute inset-0 bg-black/50 flex items-center justify-center rounded-lg">
            <div className="text-center text-white">
              <div className="text-4xl mb-4">🔢</div>
              <div className="text-xl font-bold mb-4">2048</div>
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

      {/* Touch controls for mobile */}
      <div className="grid grid-cols-3 gap-2 w-40 sm:hidden">
        <div></div>
        <button
          className="game-button-secondary text-sm py-2"
          onClick={() => makeMove('up')}
          disabled={!isPlaying}
        >
          W
        </button>
        <div></div>
        <button
          className="game-button-secondary text-sm py-2"
          onClick={() => makeMove('left')}
          disabled={!isPlaying}
        >
          A
        </button>
        <button
          className="game-button text-sm py-2"
          onClick={() => {
            if (!isPlaying) startGame();
          }}
        >
          {!isPlaying ? 'Start' : 'B'}
        </button>
        <button
          className="game-button-secondary text-sm py-2"
          onClick={() => makeMove('right')}
          disabled={!isPlaying}
        >
          D
        </button>
        <div></div>
        <button
          className="game-button-secondary text-sm py-2"
          onClick={() => makeMove('down')}
          disabled={!isPlaying}
        >
          S
        </button>
        <div></div>
      </div>

      <div className="flex space-x-4">
        <button
          onClick={resetGame}
          className="game-button-secondary"
        >
          New Game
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

      <div className="text-center text-sm text-gray-400 max-w-md">
        <p>🎮 Controls:</p>
        <p>• WASD: Move tiles</p>
        <p>• B: Start game</p>
        <p>• Join numbers and get to 2048!</p>
      </div>
    </div>
  );
};

export default Game2048;
