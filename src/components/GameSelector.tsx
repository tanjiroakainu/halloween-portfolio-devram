import React from 'react';
import { Game } from '../types/Game';
import { games } from '../data/games';

interface GameSelectorProps {
  onGameSelect: (game: Game) => void;
}

const GameSelector: React.FC<GameSelectorProps> = ({ onGameSelect }) => {
  const categories = [...new Set(games.map(game => game.category))];

  return (
    <div className="max-w-7xl mx-auto">
      <div className="text-center mb-6 sm:mb-8">
        <h2 className="text-2xl sm:text-3xl font-bold text-gradient mb-2 sm:mb-4">🎃🦇 Game Collection 👻🧙‍♂️</h2>
        <p className="text-sm sm:text-base text-orange-200 mb-4 sm:mb-6">
          🎮 Experience our spooktacular collection of 28 handcrafted games, each designed with the Halloween Magic & Pumpkin Power theme! 
          From classic puzzles to action-packed adventures, there's something for every gaming enthusiast! 🎃
        </p>

        {/* Game Statistics */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6 mb-6 sm:mb-8">
          <div className="portfolio-card text-center">
            <div className="text-2xl sm:text-3xl font-bold text-orange-400 mb-1">{games.length}</div>
            <div className="text-xs sm:text-sm text-gray-300">Total Games</div>
          </div>
          <div className="portfolio-card text-center">
            <div className="text-2xl sm:text-3xl font-bold text-purple-400 mb-1">{categories.length}</div>
            <div className="text-xs sm:text-sm text-gray-300">Categories</div>
          </div>
          <div className="portfolio-card text-center">
            <div className="text-2xl sm:text-3xl font-bold text-orange-400 mb-1">28</div>
            <div className="text-xs sm:text-sm text-gray-300">Mobile Ready</div>
          </div>
          <div className="portfolio-card text-center">
            <div className="text-2xl sm:text-3xl font-bold text-purple-400 mb-1">WASD+B</div>
            <div className="text-xs sm:text-sm text-gray-300">Controls</div>
          </div>
        </div>

        {/* Game Features */}
        <div className="portfolio-card mb-6 sm:mb-8">
          <h3 className="text-lg sm:text-xl font-bold text-gradient mb-3 sm:mb-4">🎯 Game Features</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
            <div className="flex items-center">
              <span className="text-orange-400 mr-2">📱</span>
              <span className="text-sm sm:text-base text-gray-200">Mobile Responsive</span>
            </div>
            <div className="flex items-center">
              <span className="text-orange-400 mr-2">🎮</span>
              <span className="text-sm sm:text-base text-gray-200">Touch Controls</span>
            </div>
            <div className="flex items-center">
              <span className="text-orange-400 mr-2">🎨</span>
              <span className="text-sm sm:text-base text-gray-200">Halloween Theme</span>
            </div>
            <div className="flex items-center">
              <span className="text-orange-400 mr-2">⚡</span>
              <span className="text-sm sm:text-base text-gray-200">Fast Performance</span>
            </div>
            <div className="flex items-center">
              <span className="text-orange-400 mr-2">🏆</span>
              <span className="text-sm sm:text-base text-gray-200">Score Tracking</span>
            </div>
            <div className="flex items-center">
              <span className="text-orange-400 mr-2">🔄</span>
              <span className="text-sm sm:text-base text-gray-200">Unlimited Replay</span>
            </div>
          </div>
        </div>
      </div>

      {categories.map(category => {
        const categoryGames = games.filter(game => game.category === category);
        const categoryDescriptions = {
          'Action': 'Fast-paced games that test your reflexes and timing. Perfect for adrenaline seekers!',
          'Puzzle': 'Brain-teasing challenges that require strategy and problem-solving skills.',
          'Strategy': 'Tactical games that demand careful planning and strategic thinking.',
          'Arcade': 'Classic arcade-style games with simple controls and addictive gameplay.',
          'Classic': 'Timeless games that have stood the test of time and remain popular today.'
        };

        return (
          <div key={category} className="mb-6 sm:mb-8">
            <div className="portfolio-card mb-4 sm:mb-6">
              <h3 className="text-xl sm:text-2xl font-semibold text-white mb-2 sm:mb-3 flex items-center justify-center sm:justify-start">
                <span className="mr-2">
                  {category === 'Puzzle' && '🧩'}
                  {category === 'Action' && '⚡'}
                  {category === 'Strategy' && '♟️'}
                  {category === 'Arcade' && '🕹️'}
                  {category === 'Classic' && '🎯'}
                </span>
                {category} Games
                <span className="ml-2 text-sm sm:text-base text-orange-300">({categoryGames.length} games)</span>
              </h3>
              <p className="text-sm sm:text-base text-gray-300 text-center sm:text-left">
                {categoryDescriptions[category as keyof typeof categoryDescriptions]}
              </p>
            </div>
            
            <div className="responsive-grid">
              {categoryGames.map(game => (
                <div
                  key={game.id}
                  className="game-card cursor-pointer group hover:scale-105 transition-transform duration-300"
                  onClick={() => onGameSelect(game)}
                >
                  <div className="text-center">
                    <div className="text-3xl sm:text-4xl mb-2 sm:mb-3 group-hover:animate-bounce">
                      {game.icon}
                    </div>
                    <h4 className="text-lg sm:text-xl font-bold text-white mb-1 sm:mb-2 group-hover:text-orange-300 transition-colors">
                      {game.name}
                    </h4>
                    <p className="text-gray-300 text-xs sm:text-sm mb-2 sm:mb-3">
                      {game.description}
                    </p>
                    <div className="flex justify-center items-center space-x-2">
                      {game.difficulty && (
                        <span className={`inline-block px-2 py-1 sm:px-3 sm:py-1 rounded-full text-xs font-semibold ${
                          game.difficulty === 'Easy' ? 'bg-green-500/20 text-green-300' :
                          game.difficulty === 'Medium' ? 'bg-yellow-500/20 text-yellow-300' :
                          'bg-orange-500/20 text-orange-300'
                        }`}>
                          {game.difficulty}
                        </span>
                      )}
                      <span className="text-xs text-gray-400">WASD + B</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      })}

      {/* Footer Section */}
      <div className="mt-12 sm:mt-16">
        <div className="portfolio-card text-center">
          <h3 className="text-lg sm:text-xl font-bold text-gradient mb-3 sm:mb-4">🎮 Ready to Play?</h3>
          <p className="text-sm sm:text-base text-gray-300 mb-4 sm:mb-6">
            All games are optimized for both desktop and mobile devices. Use WASD keys for movement and B for action/shooting. 
            On mobile, tap the on-screen controls for the best experience!
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
            <div className="flex flex-col items-center">
              <div className="text-2xl sm:text-3xl mb-2">🖥️</div>
              <div className="text-sm font-semibold text-white">Desktop</div>
              <div className="text-xs text-gray-400">WASD + B Keys</div>
            </div>
            <div className="flex flex-col items-center">
              <div className="text-2xl sm:text-3xl mb-2">📱</div>
              <div className="text-sm font-semibold text-white">Mobile</div>
              <div className="text-xs text-gray-400">Touch Controls</div>
            </div>
            <div className="flex flex-col items-center">
              <div className="text-2xl sm:text-3xl mb-2">🎯</div>
              <div className="text-sm font-semibold text-white">Universal</div>
              <div className="text-xs text-gray-400">All Devices</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GameSelector;
