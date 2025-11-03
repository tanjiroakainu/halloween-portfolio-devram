import React, { useState, useEffect, useCallback } from 'react';
import { GameProps } from '../types/Game';

interface ColorBall {
  id: number;
  x: number;
  y: number;
  color: string;
  size: number;
}

interface Target {
  x: number;
  y: number;
  color: string;
  size: number;
}

const ColorMatchGame: React.FC<GameProps> = ({ onGameEnd, onScoreUpdate }) => {
  const [gameState, setGameState] = useState<'menu' | 'playing' | 'gameOver'>('menu');
  const [score, setScore] = useState(0);
  const [level, setLevel] = useState(1);
  const [balls, setBalls] = useState<ColorBall[]>([]);
  const [targets, setTargets] = useState<Target[]>([]);
  const [selectedBall, setSelectedBall] = useState<ColorBall | null>(null);
  const [timeLeft, setTimeLeft] = useState(60);
  const [combo, setCombo] = useState(0);

  const CANVAS_WIDTH = 600;
  const CANVAS_HEIGHT = 400;
  const BALL_SIZE = 30;
  const TARGET_SIZE = 40;

  const colors = ['#e53e3e', '#dd6b20', '#d69e2e', '#38a169', '#3182ce', '#805ad5', '#d53f8c'];

  const generateLevel = useCallback(() => {
    const newBalls: ColorBall[] = [];
    const newTargets: Target[] = [];
    const ballCount = 3 + level;
    const targetCount = ballCount;

    // Generate balls
    for (let i = 0; i < ballCount; i++) {
      const color = colors[Math.floor(Math.random() * colors.length)];
      newBalls.push({
        id: i,
        x: 50 + (i * 100),
        y: CANVAS_HEIGHT - 100,
        color,
        size: BALL_SIZE
      });
    }

    // Generate targets
    for (let i = 0; i < targetCount; i++) {
      const color = colors[Math.floor(Math.random() * colors.length)];
      newTargets.push({
        x: 50 + (i * 100),
        y: 50,
        color,
        size: TARGET_SIZE
      });
    }

    setBalls(newBalls);
    setTargets(newTargets);
    setSelectedBall(null);
  }, [level]);

  const checkMatch = useCallback((ball: ColorBall, target: Target) => {
    const distance = Math.sqrt((ball.x - target.x) ** 2 + (ball.y - target.y) ** 2);
    return distance < (ball.size + target.size) / 2 && ball.color === target.color;
  }, []);

  const moveBall = useCallback((ball: ColorBall, targetX: number, targetY: number) => {
    const speed = 5;
    const dx = targetX - ball.x;
    const dy = targetY - ball.y;
    const distance = Math.sqrt(dx * dx + dy * dy);

    if (distance < speed) {
      // Ball reached target
      const target = targets.find(t => 
        Math.abs(t.x - targetX) < TARGET_SIZE && Math.abs(t.y - targetY) < TARGET_SIZE
      );

      if (target && checkMatch(ball, target)) {
        // Successful match
        const points = 100 + combo * 50;
        setScore(prev => prev + points);
        onScoreUpdate(points);
        setCombo(prev => prev + 1);

        // Remove matched ball and target
        setBalls(prev => prev.filter(b => b.id !== ball.id));
        setTargets(prev => prev.filter(t => t !== target));

        // Check if level complete
        if (balls.length <= 1) {
          setLevel(prev => prev + 1);
          setTimeLeft(prev => prev + 30); // Bonus time
          generateLevel();
        }
      } else {
        // Failed match
        setCombo(0);
        setScore(prev => Math.max(0, prev - 50));
      }
    } else {
      // Move ball towards target
      setBalls(prev => prev.map(b => 
        b.id === ball.id 
          ? {
              ...b,
              x: b.x + (dx / distance) * speed,
              y: b.y + (dy / distance) * speed
            }
          : b
      ));
    }
  }, [targets, checkMatch, balls.length, generateLevel, combo, onScoreUpdate]);

  const startGame = useCallback(() => {
    setGameState('playing');
    setScore(0);
    setLevel(1);
    setTimeLeft(60);
    setCombo(0);
    generateLevel();
  }, [generateLevel]);

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (gameState !== 'playing') return;

    switch (e.key.toLowerCase()) {
      case 'w':
        if (selectedBall) {
          moveBall(selectedBall, selectedBall.x, selectedBall.y - 50);
        }
        break;
      case 's':
        if (selectedBall) {
          moveBall(selectedBall, selectedBall.x, selectedBall.y + 50);
        }
        break;
      case 'a':
        if (selectedBall) {
          moveBall(selectedBall, selectedBall.x - 50, selectedBall.y);
        }
        break;
      case 'd':
        if (selectedBall) {
          moveBall(selectedBall, selectedBall.x + 50, selectedBall.y);
        }
        break;
      case 'b':
        // Select next ball
        setSelectedBall(prev => {
          if (!prev) return balls[0] || null;
          const currentIndex = balls.findIndex(b => b.id === prev.id);
          return balls[(currentIndex + 1) % balls.length] || null;
        });
        break;
    }
  }, [gameState, selectedBall, balls, moveBall]);

  const handleCanvasClick = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
    if (gameState !== 'playing') return;

    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const clickY = e.clientY - rect.top;

    // Check if clicked on a ball
    const clickedBall = balls.find(ball => {
      const distance = Math.sqrt((ball.x - clickX) ** 2 + (ball.y - clickY) ** 2);
      return distance < ball.size;
    });

    if (clickedBall) {
      setSelectedBall(clickedBall);
    } else if (selectedBall) {
      // Move selected ball to click position
      moveBall(selectedBall, clickX, clickY);
    }
  }, [gameState, balls, selectedBall, moveBall]);

  const handleTouchStart = useCallback((e: React.TouchEvent<HTMLCanvasElement>) => {
    if (gameState !== 'playing') return;

    e.preventDefault();
    const rect = e.currentTarget.getBoundingClientRect();
    const touch = e.touches[0];
    const clickX = touch.clientX - rect.left;
    const clickY = touch.clientY - rect.top;

    // Check if touched a ball
    const touchedBall = balls.find(ball => {
      const distance = Math.sqrt((ball.x - clickX) ** 2 + (ball.y - clickY) ** 2);
      return distance < ball.size;
    });

    if (touchedBall) {
      setSelectedBall(touchedBall);
    } else if (selectedBall) {
      // Move selected ball to touch position
      moveBall(selectedBall, clickX, clickY);
    }
  }, [gameState, balls, selectedBall, moveBall]);

  useEffect(() => {
    const gameLoop = setInterval(() => {
      if (gameState === 'playing' && selectedBall) {
        // Auto-move selected ball towards nearest matching target
        const matchingTarget = targets.find(t => t.color === selectedBall.color);
        if (matchingTarget) {
          moveBall(selectedBall, matchingTarget.x, matchingTarget.y);
        }
      }
    }, 16);

    return () => clearInterval(gameLoop);
  }, [gameState, selectedBall, targets, moveBall]);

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

    // Draw targets
    targets.forEach(target => {
      ctx.fillStyle = target.color;
      ctx.beginPath();
      ctx.arc(target.x, target.y, target.size / 2, 0, Math.PI * 2);
      ctx.fill();

      // Target outline
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3;
      ctx.stroke();
    });

    // Draw balls
    balls.forEach(ball => {
      ctx.fillStyle = ball.color;
      ctx.beginPath();
      ctx.arc(ball.x, ball.y, ball.size / 2, 0, Math.PI * 2);
      ctx.fill();

      // Selection highlight
      if (selectedBall && selectedBall.id === ball.id) {
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 4;
        ctx.stroke();
      }

      // Ball outline
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.stroke();
    });

    // Draw UI
    ctx.fillStyle = '#ffffff';
    ctx.font = '16px Arial';
    ctx.textAlign = 'left';
    ctx.fillText(`Level: ${level}`, 10, 25);
    ctx.fillText(`Score: ${score}`, 10, 45);
    ctx.fillText(`Time: ${timeLeft}`, 10, 65);
    ctx.fillText(`Combo: ${combo}`, 10, 85);

    // Instructions
    ctx.font = '14px Arial';
    ctx.fillText('Match colored balls to targets!', CANVAS_WIDTH - 200, 25);
    ctx.fillText('Click balls to select, then click target', CANVAS_WIDTH - 200, 45);
  }, [targets, balls, selectedBall, level, score, timeLeft, combo]);

  useEffect(() => {
    const canvas = document.getElementById('color-canvas') as HTMLCanvasElement;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    draw(ctx);
  }, [draw]);

  if (gameState === 'menu') {
    return (
      <div className="text-center">
        <h2 className="text-2xl font-bold text-gradient mb-4">🎨 Color Match</h2>
        <p className="text-red-200 mb-6">Match colored balls to their targets! Use WASD to move selected ball.</p>
        <button onClick={startGame} className="game-button">
          Start Matching
        </button>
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
        <h3 className="text-xl font-bold text-gradient">🎨 Color Match</h3>
        <p className="text-red-200 text-sm">WASD: Move | B: Select | Click to match colors!</p>
      </div>
      
      <canvas
        id="color-canvas"
        width={CANVAS_WIDTH}
        height={CANVAS_HEIGHT}
        className="border-2 border-red-400/30 rounded-lg mx-auto"
        onClick={handleCanvasClick}
        onTouchStart={handleTouchStart}
        style={{ touchAction: 'none' }}
      />
      
      {/* Mobile Controls */}
      <div className="mt-4 flex justify-center space-x-4">
        <div className="flex flex-col space-y-2">
          <button className="w-12 h-12 bg-red-500/20 border border-red-400/30 rounded text-white font-bold">W</button>
          <div className="flex space-x-2">
            <button className="w-12 h-12 bg-red-500/20 border border-red-400/30 rounded text-white font-bold">A</button>
            <button className="w-12 h-12 bg-red-500/20 border border-red-400/30 rounded text-white font-bold">S</button>
            <button className="w-12 h-12 bg-red-500/20 border border-red-400/30 rounded text-white font-bold">D</button>
          </div>
        </div>
        <button className="w-16 h-16 bg-purple-500/20 border border-purple-400/30 rounded text-white font-bold text-lg">B</button>
      </div>
    </div>
  );
};

export default ColorMatchGame;
