import React, { useState, useEffect, useCallback } from 'react';
import { GameProps } from '../types/Game';

interface Position {
  x: number;
  y: number;
}


const GRID_SIZE = 19;
const CELL_SIZE = 20;

// Simple maze layout (1 = wall, 0 = dot, 2 = empty)
const MAZE = [
  [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
  [1,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,1],
  [1,0,1,1,0,1,1,1,0,1,0,1,1,1,0,1,1,0,1],
  [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
  [1,0,1,1,0,1,0,1,1,1,1,1,0,1,0,1,1,0,1],
  [1,0,0,0,0,1,0,0,0,1,0,0,0,1,0,0,0,0,1],
  [1,1,1,1,0,1,1,1,2,1,2,1,1,1,0,1,1,1,1],
  [2,2,2,1,0,1,2,2,2,2,2,2,2,1,0,1,2,2,2],
  [1,1,1,1,0,1,2,1,2,2,2,1,2,1,0,1,1,1,1],
  [0,0,0,0,0,0,2,1,2,2,2,1,2,0,0,0,0,0,0],
  [1,1,1,1,0,1,2,1,1,1,1,1,2,1,0,1,1,1,1],
  [2,2,2,1,0,1,2,2,2,2,2,2,2,1,0,1,2,2,2],
  [1,1,1,1,0,1,1,1,2,1,2,1,1,1,0,1,1,1,1],
  [1,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,1],
  [1,0,1,1,0,1,1,1,0,1,0,1,1,1,0,1,1,0,1],
  [1,0,0,1,0,0,0,0,0,0,0,0,0,0,0,1,0,0,1],
  [1,1,0,1,0,1,0,1,1,1,1,1,0,1,0,1,0,1,1],
  [1,0,0,0,0,1,0,0,0,1,0,0,0,1,0,0,0,0,1],
  [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1]
];

const PacmanGame: React.FC<GameProps> = ({ onGameEnd, onScoreUpdate }) => {
  const [pacman, setPacman] = useState<Position>({ x: 9, y: 15 });
  const [ghosts, setGhosts] = useState<Position[]>([
    { x: 9, y: 9 },
    { x: 8, y: 9 },
    { x: 10, y: 9 }
  ]);
  const [direction, setDirection] = useState<Position>({ x: 0, y: 0 });
  const [score, setScore] = useState(0);
  const [dots, setDots] = useState<boolean[][]>(() => 
    MAZE.map(row => row.map(cell => cell === 0))
  );
  const [gameOver, setGameOver] = useState(false);
  const [gameWon, setGameWon] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);

  const isValidMove = (pos: Position): boolean => {
    if (pos.x < 0 || pos.x >= GRID_SIZE || pos.y < 0 || pos.y >= GRID_SIZE) {
      return false;
    }
    return MAZE[pos.y][pos.x] !== 1;
  };

  const resetGame = () => {
    setPacman({ x: 9, y: 15 });
    setGhosts([
      { x: 9, y: 9 },
      { x: 8, y: 9 },
      { x: 10, y: 9 }
    ]);
    setDirection({ x: 0, y: 0 });
    setScore(0);
    setDots(MAZE.map(row => row.map(cell => cell === 0)));
    setGameOver(false);
    setGameWon(false);
    setIsPlaying(false);
  };

  const startGame = () => {
    setIsPlaying(true);
  };

  const moveGhosts = useCallback(() => {
    setGhosts(prevGhosts => 
      prevGhosts.map(ghost => {
        const directions = [
          { x: 0, y: -1 }, // up
          { x: 0, y: 1 },  // down
          { x: -1, y: 0 }, // left
          { x: 1, y: 0 }   // right
        ];

        const validMoves = directions.filter(dir => 
          isValidMove({ x: ghost.x + dir.x, y: ghost.y + dir.y })
        );

        if (validMoves.length === 0) return ghost;

        const randomMove = validMoves[Math.floor(Math.random() * validMoves.length)];
        return {
          x: ghost.x + randomMove.x,
          y: ghost.y + randomMove.y
        };
      })
    );
  }, []);

  const movePacman = useCallback(() => {
    if (!isPlaying || gameOver || gameWon) return;

    setPacman(prevPacman => {
      const newPos = {
        x: prevPacman.x + direction.x,
        y: prevPacman.y + direction.y
      };

      if (!isValidMove(newPos)) {
        return prevPacman;
      }

      // Check if pacman eats a dot
      if (dots[newPos.y][newPos.x]) {
        const newScore = score + 10;
        setScore(newScore);
        onScoreUpdate(newScore);
        
        setDots(prevDots => {
          const newDots = prevDots.map(row => [...row]);
          newDots[newPos.y][newPos.x] = false;
          
          // Check if all dots eaten
          const remainingDots = newDots.flat().filter(dot => dot).length;
          if (remainingDots === 0) {
            setGameWon(true);
            onGameEnd(newScore + 500); // Bonus for winning
          }
          
          return newDots;
        });
      }

      return newPos;
    });
  }, [direction, isPlaying, gameOver, gameWon, dots, score, onScoreUpdate, onGameEnd]);

  const checkCollisions = useCallback(() => {
    const collision = ghosts.some(ghost => 
      ghost.x === pacman.x && ghost.y === pacman.y
    );
    
    if (collision) {
      setGameOver(true);
      onGameEnd(score);
    }
  }, [ghosts, pacman, score, onGameEnd]);

  useEffect(() => {
    const interval = setInterval(() => {
      movePacman();
      moveGhosts();
      checkCollisions();
    }, 200);

    return () => clearInterval(interval);
  }, [movePacman, moveGhosts, checkCollisions]);

  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (!isPlaying && e.code === 'KeyB') {
        startGame();
        return;
      }

      if (!isPlaying) return;

      switch (e.code) {
        case 'KeyW':
          setDirection({ x: 0, y: -1 });
          break;
        case 'KeyS':
          setDirection({ x: 0, y: 1 });
          break;
        case 'KeyA':
          setDirection({ x: -1, y: 0 });
          break;
        case 'KeyD':
          setDirection({ x: 1, y: 0 });
          break;
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [isPlaying]);

  const renderCell = (x: number, y: number) => {
    const cellType = MAZE[y][x];
    let content = '';
    let className = 'flex items-center justify-center text-sm ';

    // Base cell styling
    if (cellType === 1) {
      className += 'bg-blue-600 ';
    } else {
      className += 'bg-black ';
    }

    // Check for game entities
    if (pacman.x === x && pacman.y === y) {
      content = '🟡';
    } else if (ghosts.some(ghost => ghost.x === x && ghost.y === y)) {
      content = '👻';
    } else if (dots[y][x]) {
      content = '•';
      className += 'text-yellow-400 ';
    }

    return (
      <div
        key={`${x}-${y}`}
        className={className}
        style={{ width: CELL_SIZE, height: CELL_SIZE }}
      >
        {content}
      </div>
    );
  };

  return (
    <div className="flex flex-col items-center space-y-6">
      <div className="text-center">
        <h3 className="text-2xl font-bold text-white mb-2">Pac-Man</h3>
        <p className="text-gray-300 mb-4">
          {!isPlaying && !gameOver && !gameWon ? 'Press SPACE to start' : 
           gameOver ? 'Game Over!' :
           gameWon ? 'You Won!' :
           'Collect all dots while avoiding ghosts!'}
        </p>
        <div className="score-display">
          <span className="text-lg font-semibold">Score: {score}</span>
        </div>
      </div>

      <div className="relative">
        <div 
          className="bg-black border-2 border-white/30 rounded-lg"
          style={{ 
            width: GRID_SIZE * CELL_SIZE,
            height: GRID_SIZE * CELL_SIZE,
            display: 'grid',
            gridTemplateColumns: `repeat(${GRID_SIZE}, 1fr)`,
            gridTemplateRows: `repeat(${GRID_SIZE}, 1fr)`
          }}
        >
          {MAZE.map((row, y) =>
            row.map((_, x) => renderCell(x, y))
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
              <div className="text-4xl mb-4">👻</div>
              <div className="text-xl font-bold mb-4">Pac-Man</div>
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
        {!isPlaying && !gameOver && !gameWon && (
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
          onClick={() => setDirection({ x: 0, y: -1 })}
          disabled={!isPlaying}
        >
          W
        </button>
        <div></div>
        <button
          className="game-button-secondary text-sm py-2"
          onClick={() => setDirection({ x: -1, y: 0 })}
          disabled={!isPlaying}
        >
          A
        </button>
        <button
          className="game-button text-sm py-2"
          onClick={() => {
            if (!isPlaying && !gameOver && !gameWon) startGame();
          }}
        >
          {!isPlaying ? 'Start' : 'B'}
        </button>
        <button
          className="game-button-secondary text-sm py-2"
          onClick={() => setDirection({ x: 1, y: 0 })}
          disabled={!isPlaying}
        >
          D
        </button>
        <div></div>
        <button
          className="game-button-secondary text-sm py-2"
          onClick={() => setDirection({ x: 0, y: 1 })}
          disabled={!isPlaying}
        >
          S
        </button>
        <div></div>
      </div>

      <div className="text-center text-sm text-gray-400 max-w-md">
        <p>🎮 Controls:</p>
        <p>• WASD: Move Pac-Man</p>
        <p>• B: Start game</p>
        <p>• Collect all dots to win!</p>
        <p>• Avoid the ghosts!</p>
      </div>
    </div>
  );
};

export default PacmanGame;
