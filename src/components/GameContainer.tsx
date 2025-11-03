import React, { useState } from 'react';
import { Game } from '../types/Game';

interface GameContainerProps {
  game: Game;
  onBackToMenu: () => void;
  onScoreUpdate: (score: number) => void;
}

const GameContainer: React.FC<GameContainerProps> = ({ 
  game, 
  onBackToMenu, 
  onScoreUpdate 
}) => {
  const [currentScore, setCurrentScore] = useState(0);
  const [isGameOver, setIsGameOver] = useState(false);

  const GameComponent = game.component;

  const handleGameEnd = (score: number) => {
    setCurrentScore(score);
    setIsGameOver(true);
    onScoreUpdate(score);
  };

  const handleScoreUpdate = (score: number) => {
    setCurrentScore(score);
    onScoreUpdate(score);
  };

  const handleRestart = () => {
    setCurrentScore(0);
    setIsGameOver(false);
  };

  return (
    <div className="pt-20">
      <div className="responsive-container py-4 sm:py-6 lg:py-8">
        <div className="max-w-5xl mx-auto">
          {/* Game Header */}
          <div className="flex flex-col sm:flex-row items-center justify-between mb-4 sm:mb-6 p-3 sm:p-4 bg-gradient-to-br from-orange-600/20 to-purple-900/20 backdrop-blur-sm border border-orange-500/30 rounded-xl gap-3 sm:gap-4">
            <div className="flex items-center space-x-3 sm:space-x-4">
              <button
                onClick={onBackToMenu}
                className="game-button-secondary text-xs sm:text-sm"
              >
                ← Back to Games
              </button>
              <div className="text-xl sm:text-2xl">{game.icon}</div>
              <div>
                <h2 className="text-lg sm:text-xl lg:text-2xl font-bold text-gradient">{game.name}</h2>
                <p className="text-gray-300 text-xs sm:text-sm">{game.description}</p>
              </div>
            </div>
            
            <div className="score-display">
              <div className="text-sm sm:text-base lg:text-lg font-semibold">Score: {currentScore}</div>
            </div>
          </div>

          {/* Game Over Modal */}
          {isGameOver && (
            <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
              <div className="bg-gradient-to-br from-orange-600/20 to-purple-900/20 backdrop-blur-sm border border-orange-500/30 rounded-xl p-8 max-w-md mx-4 text-center">
                <div className="text-6xl mb-4">🎉</div>
                <h3 className="text-2xl font-bold text-white mb-2">Game Over!</h3>
                <p className="text-gray-300 mb-6">Your Score: {currentScore}</p>
                <div className="space-x-4">
                  <button
                    onClick={handleRestart}
                    className="game-button"
                  >
                    Play Again
                  </button>
                  <button
                    onClick={onBackToMenu}
                    className="game-button-secondary"
                  >
                    Back to Games
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Game Component */}
          <div className="bg-gradient-to-br from-orange-600/10 to-purple-900/10 backdrop-blur-sm border border-orange-500/20 rounded-xl p-6 min-h-[500px]">
            <GameComponent 
              onGameEnd={handleGameEnd}
              onScoreUpdate={handleScoreUpdate}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default GameContainer;
