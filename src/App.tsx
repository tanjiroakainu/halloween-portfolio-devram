import React, { useState } from 'react';
import GameSelector from './components/GameSelector';
import GameContainer from './components/GameContainer';
import PortfolioHome from './components/PortfolioHome';
import AboutPage from './components/AboutPage';
import LoadingSpinner from './components/LoadingSpinner';
import InteractiveCodePlayground from './components/InteractiveCodePlayground';
import ProjectComparisonTool from './components/ProjectComparisonTool';
import ProblemSolvingPortfolio from './components/ProblemSolvingPortfolio';
import TechnologyLearningPath from './components/TechnologyLearningPath';
import SkillAssessmentQuiz from './components/SkillAssessmentQuiz';
import CodingPhilosophy from './components/CodingPhilosophy';
import JourneyStories from './components/JourneyStories';
import { Game } from './types/Game';

type Page = 'portfolio' | 'games' | 'about' | 'journey' | 'codeplayground' | 'comparison' | 'problems' | 'learning' | 'quiz' | 'philosophy';

const App: React.FC = () => {
  const [currentPage, setCurrentPage] = useState<Page>('portfolio');
  const [selectedGame, setSelectedGame] = useState<Game | null>(null);
  const [totalScore, setTotalScore] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const handlePageChange = (newPage: Page) => {
    setIsLoading(true);
    setIsMobileMenuOpen(false); // Close mobile menu
    setTimeout(() => {
      setCurrentPage(newPage);
      setIsLoading(false);
    }, 800); // 800ms loading animation
  };

  const handleGameSelect = (game: Game) => {
    setIsLoading(true);
    setTimeout(() => {
      setSelectedGame(game);
      setCurrentPage('games');
      setIsLoading(false);
    }, 800);
  };

  const handleBackToMenu = () => {
    setIsLoading(true);
    setTimeout(() => {
      setSelectedGame(null);
      setCurrentPage('games');
      setIsLoading(false);
    }, 800);
  };

  const handleScoreUpdate = (score: number) => {
    setTotalScore(prev => prev + score);
  };

  const Navigation = () => (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-gradient-to-r from-gray-900/95 to-orange-900/95 backdrop-blur-sm border-b border-orange-500/30 shadow-lg shadow-black/50">
      <div className="responsive-container py-3 sm:py-4">
        <div className="flex justify-between items-center">
          {/* Logo */}
          <div className="text-lg sm:text-xl font-bold text-gradient">
            Raminder Jangao
          </div>
          
          {/* Desktop Navigation */}
          <div className="hidden md:flex space-x-4 lg:space-x-6">
            <button
              onClick={() => handlePageChange('portfolio')}
              className={`px-3 py-2 lg:px-4 lg:py-2 rounded-lg transition-all duration-300 text-sm lg:text-base ${
                currentPage === 'portfolio'
                  ? 'bg-orange-600 text-white'
                  : 'text-orange-200 hover:text-white hover:bg-orange-600/30'
              }`}
            >
              Portfolio
            </button>
            <button
              onClick={() => handlePageChange('games')}
              className={`px-3 py-2 lg:px-4 lg:py-2 rounded-lg transition-all duration-300 text-sm lg:text-base ${
                currentPage === 'games'
                  ? 'bg-orange-600 text-white'
                  : 'text-orange-200 hover:text-white hover:bg-orange-600/30'
              }`}
            >
              Games
            </button>
            <button
              onClick={() => handlePageChange('about')}
              className={`px-3 py-2 lg:px-4 lg:py-2 rounded-lg transition-all duration-300 text-sm lg:text-base ${
                currentPage === 'about'
                  ? 'bg-orange-600 text-white'
                  : 'text-orange-200 hover:text-white hover:bg-orange-600/30'
              }`}
            >
              About
            </button>
            <button
              onClick={() => handlePageChange('journey')}
              className={`px-3 py-2 lg:px-4 lg:py-2 rounded-lg transition-all duration-300 text-sm lg:text-base ${
                currentPage === 'journey'
                  ? 'bg-orange-600 text-white'
                  : 'text-orange-200 hover:text-white hover:bg-orange-600/30'
              }`}
            >
              Journey
            </button>
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="md:hidden p-2 rounded-lg text-orange-200 hover:text-white hover:bg-orange-600/30 transition-all duration-300"
            aria-label="Toggle mobile menu"
          >
            <div className="w-6 h-6 flex flex-col justify-center items-center">
              <span className={`block w-5 h-0.5 bg-current transition-all duration-300 ${isMobileMenuOpen ? 'rotate-45 translate-y-1' : ''}`}></span>
              <span className={`block w-5 h-0.5 bg-current transition-all duration-300 mt-1 ${isMobileMenuOpen ? 'opacity-0' : ''}`}></span>
              <span className={`block w-5 h-0.5 bg-current transition-all duration-300 mt-1 ${isMobileMenuOpen ? '-rotate-45 -translate-y-1' : ''}`}></span>
            </div>
          </button>
        </div>

        {/* Mobile Navigation Menu */}
        <div className={`md:hidden transition-all duration-300 overflow-hidden ${
          isMobileMenuOpen ? 'max-h-48 opacity-100' : 'max-h-0 opacity-0'
        }`}>
          <div className="pt-4 pb-2 space-y-2">
            <button
              onClick={() => handlePageChange('portfolio')}
              className={`w-full text-left px-4 py-3 rounded-lg transition-all duration-300 ${
                currentPage === 'portfolio'
                  ? 'bg-orange-600 text-white'
                  : 'text-orange-200 hover:text-white hover:bg-orange-600/30'
              }`}
            >
              Portfolio
            </button>
            <button
              onClick={() => handlePageChange('games')}
              className={`w-full text-left px-4 py-3 rounded-lg transition-all duration-300 ${
                currentPage === 'games'
                  ? 'bg-orange-600 text-white'
                  : 'text-orange-200 hover:text-white hover:bg-orange-600/30'
              }`}
            >
              Games
            </button>
            <button
              onClick={() => handlePageChange('about')}
              className={`w-full text-left px-4 py-3 rounded-lg transition-all duration-300 ${
                currentPage === 'about'
                  ? 'bg-orange-600 text-white'
                  : 'text-orange-200 hover:text-white hover:bg-orange-600/30'
              }`}
            >
              About
            </button>
            <button
              onClick={() => handlePageChange('journey')}
              className={`w-full text-left px-4 py-3 rounded-lg transition-all duration-300 ${
                currentPage === 'journey'
                  ? 'bg-orange-600 text-white'
                  : 'text-orange-200 hover:text-white hover:bg-orange-600/30'
              }`}
            >
              Journey
            </button>
          </div>
        </div>
      </div>
    </nav>
  );

  const handleNavigation = (page: string) => {
    handlePageChange(page as Page);
  };

  const renderPage = () => {
    switch (currentPage) {
      case 'portfolio':
        return <PortfolioHome onNavigate={handleNavigation} />;
      case 'about':
        return <AboutPage />;
      case 'journey':
        return <JourneyStories onNavigate={handleNavigation} />;
      case 'codeplayground':
        return <InteractiveCodePlayground onNavigate={handleNavigation} />;
      case 'comparison':
        return <ProjectComparisonTool onNavigate={handleNavigation} />;
      case 'problems':
        return <ProblemSolvingPortfolio onNavigate={handleNavigation} />;
      case 'learning':
        return <TechnologyLearningPath onNavigate={handleNavigation} />;
      case 'quiz':
        return <SkillAssessmentQuiz onNavigate={handleNavigation} />;
      case 'philosophy':
        return <CodingPhilosophy onNavigate={handleNavigation} />;
      case 'games':
        if (selectedGame) {
          return (
            <GameContainer 
              game={selectedGame} 
              onBackToMenu={handleBackToMenu}
              onScoreUpdate={handleScoreUpdate}
            />
          );
        } else {
          return (
            <div className="pt-20">
              <div className="responsive-container py-4 sm:py-6 lg:py-8">
                <header className="text-center mb-6 sm:mb-8">
                  <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold text-gradient mb-2 sm:mb-4">
                    🎃🦇 Interactive Games Portfolio 👻🧙‍♂️
                  </h1>
                  <p className="text-base sm:text-lg lg:text-xl text-gray-300 mb-2">
                    Choose from a collection of fun and engaging games!
                  </p>
                  {totalScore > 0 && (
                    <div className="score-display inline-block">
                      <span className="text-sm sm:text-base lg:text-lg font-semibold">Total Score: {totalScore}</span>
                    </div>
                  )}
                </header>
                <GameSelector onGameSelect={handleGameSelect} />
                <footer className="text-center mt-12 text-gray-400">
                  <p>Created by <span className="text-orange-400 font-semibold">Raminder Jangao</span> with 🎃👻</p>
                  <p className="text-sm mt-2">Powered by React, TypeScript & Halloween Magic 🧙‍♂️</p>
                </footer>
              </div>
            </div>
          );
        }
      default:
        return <PortfolioHome />;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-orange-900 to-black relative overflow-hidden">
      {/* Halloween background decorations */}
      <div className="fixed inset-0 pointer-events-none opacity-20">
        <div className="absolute top-10 left-10 text-6xl animate-pulse">🎃</div>
        <div className="absolute top-20 right-20 text-4xl animate-bounce">🦇</div>
        <div className="absolute bottom-20 left-20 text-5xl animate-pulse" style={{ animationDelay: '1s' }}>👻</div>
        <div className="absolute bottom-10 right-10 text-4xl animate-bounce" style={{ animationDelay: '0.5s' }}>🧙‍♂️</div>
        <div className="absolute top-1/2 left-1/4 text-3xl animate-pulse" style={{ animationDelay: '1.5s' }}>🕷️</div>
        <div className="absolute top-1/3 right-1/4 text-4xl animate-bounce" style={{ animationDelay: '0.8s' }}>🦉</div>
      </div>
      <Navigation />
      {isLoading ? <LoadingSpinner /> : renderPage()}
    </div>
  );
};

export default App;