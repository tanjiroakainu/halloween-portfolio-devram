import React, { useState, useCallback } from 'react';
import { GameProps } from '../types/Game';

type Player = 'X' | 'O' | null;
type GameStatus = 'playing' | 'won' | 'draw';

const TicTacToeGame: React.FC<GameProps> = ({ onGameEnd, onScoreUpdate }) => {
  const [board, setBoard] = useState<Player[]>(Array(9).fill(null));
  const [currentPlayer, setCurrentPlayer] = useState<Player>('X');
  const [gameStatus, setGameStatus] = useState<GameStatus>('playing');
  const [winner, setWinner] = useState<Player>(null);
  const [score, setScore] = useState({ player: 0, ai: 0, draws: 0 });

  const checkWinner = useCallback((currentBoard: Player[]): Player => {
    const winningCombinations = [
      [0, 1, 2], [3, 4, 5], [6, 7, 8], // Rows
      [0, 3, 6], [1, 4, 7], [2, 5, 8], // Columns
      [0, 4, 8], [2, 4, 6] // Diagonals
    ];
    
    for (const combination of winningCombinations) {
      const [a, b, c] = combination;
      if (currentBoard[a] && currentBoard[a] === currentBoard[b] && currentBoard[a] === currentBoard[c]) {
        return currentBoard[a];
      }
    }
    return null;
  }, []);

  const checkDraw = useCallback((currentBoard: Player[]): boolean => {
    return currentBoard.every(cell => cell !== null);
  }, []);

  const minimax = useCallback((currentBoard: Player[], depth: number, isMaximizing: boolean): number => {
    const winner = checkWinner(currentBoard);
    
    if (winner === 'O') return 10 - depth;
    if (winner === 'X') return depth - 10;
    if (checkDraw(currentBoard)) return 0;
    
    if (isMaximizing) {
      let bestScore = -Infinity;
      for (let i = 0; i < 9; i++) {
        if (currentBoard[i] === null) {
          currentBoard[i] = 'O';
          const score = minimax(currentBoard, depth + 1, false);
          currentBoard[i] = null;
          bestScore = Math.max(score, bestScore);
        }
      }
      return bestScore;
    } else {
      let bestScore = Infinity;
      for (let i = 0; i < 9; i++) {
        if (currentBoard[i] === null) {
          currentBoard[i] = 'X';
          const score = minimax(currentBoard, depth + 1, true);
          currentBoard[i] = null;
          bestScore = Math.min(score, bestScore);
        }
      }
      return bestScore;
    }
  }, [checkWinner, checkDraw]);

  const getBestMove = useCallback((currentBoard: Player[]): number => {
    let bestScore = -Infinity;
    let bestMove = -1;
    
    for (let i = 0; i < 9; i++) {
      if (currentBoard[i] === null) {
        currentBoard[i] = 'O';
        const score = minimax(currentBoard, 0, false);
        currentBoard[i] = null;
        
        if (score > bestScore) {
          bestScore = score;
          bestMove = i;
        }
      }
    }
    
    return bestMove;
  }, [minimax]);

  const makeMove = useCallback((index: number) => {
    if (board[index] !== null || gameStatus !== 'playing') return;
    
    const newBoard = [...board];
    newBoard[index] = currentPlayer;
    setBoard(newBoard);
    
    const gameWinner = checkWinner(newBoard);
    if (gameWinner) {
      setWinner(gameWinner);
      setGameStatus('won');
      
      const newScore = {
        ...score,
        player: gameWinner === 'X' ? score.player + 1 : score.player,
        ai: gameWinner === 'O' ? score.ai + 1 : score.ai
      };
      setScore(newScore);
      
      const points = gameWinner === 'X' ? 100 : 0;
      onScoreUpdate(points);
      onGameEnd(points);
    } else if (checkDraw(newBoard)) {
      setGameStatus('draw');
      const newScore = { ...score, draws: score.draws + 1 };
      setScore(newScore);
      onScoreUpdate(50);
      onGameEnd(50);
    } else {
      setCurrentPlayer('O');
    }
  }, [board, currentPlayer, gameStatus, checkWinner, checkDraw, score, onScoreUpdate, onGameEnd]);

  const makeAIMove = useCallback(() => {
    if (gameStatus !== 'playing' || currentPlayer !== 'O') return;
    
    setTimeout(() => {
      const bestMove = getBestMove([...board]);
      if (bestMove !== -1) {
        const newBoard = [...board];
        newBoard[bestMove] = 'O';
        setBoard(newBoard);
        
        const gameWinner = checkWinner(newBoard);
        if (gameWinner) {
          setWinner(gameWinner);
          setGameStatus('won');
          
          const newScore = {
            ...score,
            player: gameWinner === 'X' ? score.player + 1 : score.player,
            ai: gameWinner === 'O' ? score.ai + 1 : score.ai
          };
          setScore(newScore);
          
          const points = gameWinner === 'X' ? 100 : 0;
          onScoreUpdate(points);
          onGameEnd(points);
        } else if (checkDraw(newBoard)) {
          setGameStatus('draw');
          const newScore = { ...score, draws: score.draws + 1 };
          setScore(newScore);
          onScoreUpdate(50);
          onGameEnd(50);
        } else {
          setCurrentPlayer('X');
        }
      }
    }, 500);
  }, [board, currentPlayer, gameStatus, getBestMove, checkWinner, checkDraw, score, onScoreUpdate, onGameEnd]);

  React.useEffect(() => {
    if (currentPlayer === 'O' && gameStatus === 'playing') {
      makeAIMove();
    }
  }, [currentPlayer, gameStatus, makeAIMove]);

  const resetGame = () => {
    setBoard(Array(9).fill(null));
    setCurrentPlayer('X');
    setGameStatus('playing');
    setWinner(null);
  };

  const resetScore = () => {
    setScore({ player: 0, ai: 0, draws: 0 });
  };

  return (
    <div className="flex flex-col items-center space-y-6">
      <div className="text-center">
        <h3 className="text-2xl font-bold text-white mb-2">Tic Tac Toe</h3>
        <p className="text-gray-300 mb-4">
          {gameStatus === 'playing' 
            ? `Current Player: ${currentPlayer === 'X' ? 'You' : 'AI'}` 
            : gameStatus === 'won' 
              ? `Winner: ${winner === 'X' ? 'You Win!' : 'AI Wins!'}`
              : 'It\'s a Draw!'
          }
        </p>
        
        <div className="flex space-x-6 text-center">
          <div className="score-display">
            <div className="text-sm text-gray-300">You</div>
            <div className="text-lg font-semibold">{score.player}</div>
          </div>
          <div className="score-display">
            <div className="text-sm text-gray-300">Draws</div>
            <div className="text-lg font-semibold">{score.draws}</div>
          </div>
          <div className="score-display">
            <div className="text-sm text-gray-300">AI</div>
            <div className="text-lg font-semibold">{score.ai}</div>
          </div>
        </div>
      </div>

      <div className="relative">
        <div 
          className="bg-gray-900 border-2 border-white/30 rounded-lg p-4"
          style={{ 
            width: '300px',
            height: '300px',
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gridTemplateRows: 'repeat(3, 1fr)',
            gap: '4px'
          }}
        >
          {board.map((cell, index) => (
            <button
              key={index}
              className={`bg-gray-800 border-2 border-white/20 rounded-lg text-4xl font-bold transition-all duration-200 hover:bg-gray-700 ${
                cell === 'X' ? 'text-game-primary' : 
                cell === 'O' ? 'text-game-secondary' : 
                'text-transparent hover:text-white/30'
              }`}
              onClick={() => makeMove(index)}
              disabled={cell !== null || gameStatus !== 'playing'}
            >
              {cell || '?'}
            </button>
          ))}
        </div>

        {gameStatus !== 'playing' && (
          <div className="absolute inset-0 bg-black/50 flex items-center justify-center rounded-lg">
            <div className="text-center text-white">
              <div className="text-4xl mb-2">
                {gameStatus === 'won' ? (winner === 'X' ? '🎉' : '🤖') : '🤝'}
              </div>
              <div className="text-xl font-bold">
                {gameStatus === 'won' 
                  ? (winner === 'X' ? 'You Win!' : 'AI Wins!')
                  : 'It\'s a Draw!'
                }
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="flex space-x-4">
        <button
          onClick={resetGame}
          className="game-button-secondary"
        >
          New Game
        </button>
        <button
          onClick={resetScore}
          className="game-button-secondary"
        >
          Reset Score
        </button>
      </div>

      {/* Mobile Instructions */}
      <div className="text-center text-sm text-gray-400 max-w-md sm:hidden">
        <p>📱 Mobile: Tap empty squares to play</p>
        <p>Beat the AI to win!</p>
      </div>

      <div className="text-center text-sm text-gray-400 max-w-md">
        <p>🎯 How to Play:</p>
        <p>• Click empty squares to place X</p>
        <p>• Get 3 in a row to win</p>
        <p>• AI uses minimax algorithm</p>
      </div>
    </div>
  );
};

export default TicTacToeGame;
