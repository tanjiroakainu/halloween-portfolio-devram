import React, { useState, useCallback } from 'react';
import { GameProps } from '../types/Game';

type SudokuBoard = (number | null)[][];

const SudokuGame: React.FC<GameProps> = ({ onGameEnd, onScoreUpdate }) => {
  const [board, setBoard] = useState<SudokuBoard>(() => generateSudoku());
  const [originalBoard, setOriginalBoard] = useState<SudokuBoard>(() => generateSudoku());
  const [selectedCell, setSelectedCell] = useState<{ row: number; col: number } | null>(null);
  const [mistakes, setMistakes] = useState(0);
  const [isComplete, setIsComplete] = useState(false);

  function generateSudoku(): SudokuBoard {
    // Simple Sudoku puzzle - in a real app, you'd use a proper generator
    const puzzle = [
      [5, 3, null, null, 7, null, null, null, null],
      [6, null, null, 1, 9, 5, null, null, null],
      [null, 9, 8, null, null, null, null, 6, null],
      [8, null, null, null, 6, null, null, null, 3],
      [4, null, null, 8, null, 3, null, null, 1],
      [7, null, null, null, 2, null, null, null, 6],
      [null, 6, null, null, null, null, 2, 8, null],
      [null, null, null, 4, 1, 9, null, null, 5],
      [null, null, null, null, 8, null, null, 7, 9]
    ];
    return puzzle;
  }

  const isValidMove = useCallback((board: SudokuBoard, row: number, col: number, num: number): boolean => {
    // Check row
    for (let x = 0; x < 9; x++) {
      if (x !== col && board[row][x] === num) return false;
    }

    // Check column
    for (let x = 0; x < 9; x++) {
      if (x !== row && board[x][col] === num) return false;
    }

    // Check 3x3 box
    const startRow = row - (row % 3);
    const startCol = col - (col % 3);
    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < 3; j++) {
        const currentRow = startRow + i;
        const currentCol = startCol + j;
        if ((currentRow !== row || currentCol !== col) && 
            board[currentRow][currentCol] === num) {
          return false;
        }
      }
    }

    return true;
  }, []);

  const isBoardComplete = useCallback((board: SudokuBoard): boolean => {
    for (let i = 0; i < 9; i++) {
      for (let j = 0; j < 9; j++) {
        if (board[i][j] === null) return false;
      }
    }
    return true;
  }, []);

  const handleCellClick = (row: number, col: number) => {
    if (originalBoard[row][col] !== null) return; // Can't modify original numbers
    setSelectedCell({ row, col });
  };

  const handleNumberInput = (num: number) => {
    if (!selectedCell || isComplete) return;
    
    const { row, col } = selectedCell;
    if (originalBoard[row][col] !== null) return;

    const newBoard = board.map(r => [...r]);
    
    if (board[row][col] === num) {
      // Remove number if clicking same number
      newBoard[row][col] = null;
    } else {
      newBoard[row][col] = num;
      
      // Check if move is valid
      if (!isValidMove(newBoard, row, col, num)) {
        const newMistakes = mistakes + 1;
        setMistakes(newMistakes);
        
        if (newMistakes >= 3) {
          onGameEnd(0);
          return;
        }
      }
    }
    
    setBoard(newBoard);
    
    // Check if puzzle is complete
    if (isBoardComplete(newBoard)) {
      const score = Math.max(0, 1000 - mistakes * 100);
      setIsComplete(true);
      onScoreUpdate(score);
      onGameEnd(score);
    }
  };

  const resetGame = () => {
    const newPuzzle = generateSudoku();
    setBoard(newPuzzle);
    setOriginalBoard(newPuzzle);
    setSelectedCell(null);
    setMistakes(0);
    setIsComplete(false);
  };

  const getCellStyle = (row: number, col: number) => {
    const isOriginal = originalBoard[row][col] !== null;
    const isSelected = selectedCell?.row === row && selectedCell?.col === col;
    const isInvalid = board[row][col] !== null && !isValidMove(board, row, col, board[row][col]!);
    
    let className = 'w-10 h-10 border border-gray-400 flex items-center justify-center text-lg font-semibold cursor-pointer transition-colors ';
    
    if (isOriginal) {
      className += 'bg-gray-700 text-white ';
    } else if (isSelected) {
      className += 'bg-game-primary text-white ';
    } else if (isInvalid) {
      className += 'bg-red-500/20 text-red-300 ';
    } else {
      className += 'bg-gray-800 text-blue-300 hover:bg-gray-700 ';
    }
    
    // Thick borders for 3x3 sections
    if (row % 3 === 0) className += 'border-t-2 border-t-white ';
    if (col % 3 === 0) className += 'border-l-2 border-l-white ';
    if (row === 8) className += 'border-b-2 border-b-white ';
    if (col === 8) className += 'border-r-2 border-r-white ';
    
    return className;
  };

  return (
    <div className="flex flex-col items-center space-y-6">
      <div className="text-center">
        <h3 className="text-2xl font-bold text-white mb-2">Sudoku</h3>
        <p className="text-gray-300 mb-4">
          {isComplete ? 'Puzzle Complete!' : 'Fill the grid with numbers 1-9'}
        </p>
        <div className="flex space-x-6 text-center">
          <div className="score-display">
            <div className="text-sm text-gray-300">Mistakes</div>
            <div className="text-lg font-semibold text-red-400">{mistakes}/3</div>
          </div>
        </div>
      </div>

      <div className="relative">
        <div className="bg-gray-900 border-2 border-white/30 rounded-lg p-4">
          <div className="grid grid-cols-9 gap-0">
            {board.map((row, rowIndex) =>
              row.map((cell, colIndex) => (
                <div
                  key={`${rowIndex}-${colIndex}`}
                  className={getCellStyle(rowIndex, colIndex)}
                  onClick={() => handleCellClick(rowIndex, colIndex)}
                >
                  {cell || ''}
                </div>
              ))
            )}
          </div>
        </div>

        {isComplete && (
          <div className="absolute inset-0 bg-black/50 flex items-center justify-center rounded-lg">
            <div className="text-center text-white">
              <div className="text-4xl mb-2">🎉</div>
              <div className="text-xl font-bold">Congratulations!</div>
              <div className="text-sm text-gray-300">Puzzle Complete!</div>
              <div className="text-sm text-gray-300 mt-2">
                Score: {Math.max(0, 1000 - mistakes * 100)}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Number input buttons */}
      <div className="grid grid-cols-5 gap-2">
        {[1, 2, 3, 4, 5, 6, 7, 8, 9].map(num => (
          <button
            key={num}
            className="game-button text-sm py-2 px-4"
            onClick={() => handleNumberInput(num)}
            disabled={!selectedCell || isComplete}
          >
            {num}
          </button>
        ))}
        <button
          className="game-button-secondary text-sm py-2 px-4 col-span-2"
          onClick={() => selectedCell && handleNumberInput(0)}
          disabled={!selectedCell || isComplete}
        >
          Clear
        </button>
      </div>

      <div className="flex space-x-4">
        <button
          onClick={resetGame}
          className="game-button-secondary"
        >
          New Puzzle
        </button>
      </div>

      {/* Mobile Instructions */}
      <div className="text-center text-sm text-gray-400 max-w-md sm:hidden">
        <p>📱 Mobile: Tap cells to select, tap numbers to fill</p>
        <p>Complete the puzzle to win!</p>
      </div>

      <div className="text-center text-sm text-gray-400 max-w-md">
        <p>🧩 How to Play:</p>
        <p>• Click a cell to select it</p>
        <p>• Click number buttons to fill cells</p>
        <p>• Each row, column, and 3×3 box must contain digits 1-9</p>
        <p>• 3 mistakes and you lose!</p>
      </div>
    </div>
  );
};

export default SudokuGame;
