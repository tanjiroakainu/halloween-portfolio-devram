import React, { useState, useEffect } from 'react';

interface Problem {
  id: number;
  title: string;
  category: string;
  difficulty: string;
  description: string;
  challenge: string;
  solution: string;
  technologies: string[];
  result: string;
  icon: string;
}

interface ProblemSolvingPortfolioProps {
  onNavigate?: (page: string) => void;
}

const ProblemSolvingPortfolio: React.FC<ProblemSolvingPortfolioProps> = ({ onNavigate }) => {
  const [isVisible, setIsVisible] = useState(false);
  const [selectedProblem, setSelectedProblem] = useState<number | null>(null);

  const problems: Problem[] = [
    {
      id: 1,
      title: 'Database Performance Optimization',
      category: 'Backend',
      difficulty: 'High',
      description: 'Reduced query time from 5 seconds to 200ms',
      challenge: 'An e-commerce platform was experiencing slow page loads due to inefficient database queries. The product listing page took 5+ seconds to load with complex JOIN operations.',
      solution: 'Implemented database indexing on frequently queried columns, optimized JOIN statements, introduced query caching with Redis, and implemented pagination. Created materialized views for complex aggregations.',
      technologies: ['MySQL', 'Redis', 'Node.js', 'Query Optimization'],
      result: 'Query time reduced from 5 seconds to 200ms. Page load time improved by 95%. User experience significantly enhanced.',
      icon: '⚡'
    },
    {
      id: 2,
      title: 'Real-Time Chat Scaling',
      category: 'Full Stack',
      difficulty: 'High',
      description: 'Scaled to handle 10,000+ concurrent users',
      challenge: 'A chat application crashed when more than 100 users were online simultaneously. Server couldn\'t handle the WebSocket connections.',
      solution: 'Migrated from single server to distributed architecture using Socket.io with Redis adapter for horizontal scaling. Implemented load balancing with Nginx. Added message queuing for offline users.',
      technologies: ['Socket.io', 'Redis', 'Node.js', 'Nginx', 'Docker'],
      result: 'Successfully scaled to handle 10,000+ concurrent users. Zero downtime during peak hours. Message delivery guaranteed.',
      icon: '💬'
    },
    {
      id: 3,
      title: 'Mobile App Memory Leak',
      category: 'Mobile',
      difficulty: 'Medium',
      description: 'Fixed memory leak causing app crashes',
      challenge: 'React Native app was crashing after 15-20 minutes of use. Memory usage kept increasing until the app became unresponsive.',
      solution: 'Identified memory leaks in image caching and event listeners. Implemented proper cleanup in useEffect hooks, optimized image loading with lazy loading, and added memory monitoring tools.',
      technologies: ['React Native', 'JavaScript', 'Memory Profiling'],
      result: 'Memory usage stabilized. App runs smoothly for hours without crashes. User retention improved by 40%.',
      icon: '📱'
    },
    {
      id: 4,
      title: 'Payment Gateway Integration Issues',
      category: 'Backend',
      difficulty: 'Medium',
      description: 'Resolved payment failures and improved reliability',
      challenge: 'Payment gateway was failing intermittently, causing lost transactions and frustrated customers. Error handling was inadequate.',
      solution: 'Implemented retry logic with exponential backoff, added comprehensive error logging, created fallback payment methods, and implemented transaction status verification system.',
      technologies: ['Stripe API', 'Node.js', 'PostgreSQL', 'Error Handling'],
      result: 'Payment success rate increased from 87% to 99.5%. Transaction failures reduced by 95%. Customer satisfaction improved.',
      icon: '💳'
    },
    {
      id: 5,
      title: 'Cross-Browser Compatibility',
      category: 'Frontend',
      difficulty: 'Low',
      description: 'Fixed layout issues across all browsers',
      challenge: 'Website looked perfect in Chrome but broken in Safari and Firefox. CSS Grid wasn\'t working properly, and some JavaScript features were incompatible.',
      solution: 'Added browser-specific CSS prefixes, implemented polyfills for older browsers, used feature detection, and tested extensively across all major browsers. Added fallback layouts.',
      technologies: ['CSS', 'JavaScript', 'Polyfills', 'Cross-Browser Testing'],
      result: '100% compatibility across Chrome, Safari, Firefox, and Edge. Consistent user experience for all visitors.',
      icon: '🌐'
    },
    {
      id: 6,
      title: 'API Rate Limiting & Security',
      category: 'Backend',
      difficulty: 'High',
      description: 'Prevented API abuse and improved security',
      challenge: 'API was being abused with excessive requests, causing server overload. No authentication or rate limiting was in place.',
      solution: 'Implemented JWT-based authentication, added rate limiting per IP and per user, created API keys system, and set up request throttling. Added monitoring and alerting.',
      technologies: ['JWT', 'Express.js', 'Redis', 'API Security'],
      result: 'API abuse eliminated. Server performance stable. Security vulnerabilities closed. Legitimate users unaffected.',
      icon: '🔒'
    }
  ];

  useEffect(() => {
    setIsVisible(true);
  }, []);

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'High': return 'bg-red-500/20 text-red-300';
      case 'Medium': return 'bg-yellow-500/20 text-yellow-300';
      default: return 'bg-green-500/20 text-green-300';
    }
  };

  return (
    <div className={`min-h-screen bg-gradient-to-br from-gray-900 via-orange-900 to-black transition-all duration-1000 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
      <div className="pt-20 pb-12">
        <div className="responsive-container">
          {/* Back Button */}
          {onNavigate && (
            <div className="mb-6">
              <button
                onClick={() => onNavigate('portfolio')}
                className="portfolio-button-secondary"
              >
                ← Back to Portfolio
              </button>
            </div>
          )}

          {/* Header */}
          <div className="text-center mb-8 sm:mb-12">
            <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold text-gradient mb-4">
              🧩 Problem-Solving Portfolio 🎃
            </h1>
            <p className="text-lg sm:text-xl text-orange-200 max-w-3xl mx-auto px-4">
              Real challenges I've solved. Click on any problem to see the detailed solution!
            </p>
          </div>

          {/* Problems Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
            {problems.map((problem) => (
              <div
                key={problem.id}
                onClick={() => setSelectedProblem(selectedProblem === problem.id ? null : problem.id)}
                className={`portfolio-card cursor-pointer transition-all hover:scale-105 ${
                  selectedProblem === problem.id ? 'ring-4 ring-orange-500 bg-orange-600/20' : ''
                }`}
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="text-4xl">{problem.icon}</div>
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getDifficultyColor(problem.difficulty)}`}>
                    {problem.difficulty}
                  </span>
                </div>
                <h3 className="text-xl font-bold text-white mb-2">{problem.title}</h3>
                <p className="text-orange-300 text-sm mb-3">{problem.description}</p>
                <div className="flex items-center gap-2 mb-3">
                  <span className="text-xs bg-purple-600/20 text-purple-300 px-2 py-1 rounded">
                    {problem.category}
                  </span>
                </div>
                {selectedProblem === problem.id && (
                  <div className="mt-4 pt-4 border-t border-orange-500/30 space-y-3 animate-slideDown">
                    <div>
                      <h4 className="font-bold text-orange-300 mb-1">🎯 Challenge:</h4>
                      <p className="text-gray-300 text-sm">{problem.challenge}</p>
                    </div>
                    <div>
                      <h4 className="font-bold text-green-300 mb-1">✅ Solution:</h4>
                      <p className="text-gray-300 text-sm">{problem.solution}</p>
                    </div>
                    <div>
                      <h4 className="font-bold text-blue-300 mb-1">🛠️ Technologies:</h4>
                      <div className="flex flex-wrap gap-2">
                        {problem.technologies.map((tech, i) => (
                          <span key={i} className="text-xs bg-gray-700 text-gray-300 px-2 py-1 rounded">
                            {tech}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div>
                      <h4 className="font-bold text-purple-300 mb-1">🎉 Result:</h4>
                      <p className="text-gray-300 text-sm">{problem.result}</p>
                    </div>
                  </div>
                )}
                <div className="mt-4 text-center">
                  <span className="text-xs text-orange-400">
                    {selectedProblem === problem.id ? 'Click to collapse ▲' : 'Click to expand ▼'}
                  </span>
                </div>
              </div>
            ))}
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="portfolio-card text-center">
              <div className="text-3xl font-bold text-orange-400 mb-2">{problems.length}+</div>
              <div className="text-gray-300 text-sm">Problems Solved</div>
            </div>
            <div className="portfolio-card text-center">
              <div className="text-3xl font-bold text-orange-400 mb-2">100%</div>
              <div className="text-gray-300 text-sm">Success Rate</div>
            </div>
            <div className="portfolio-card text-center">
              <div className="text-3xl font-bold text-orange-400 mb-2">95%</div>
              <div className="text-gray-300 text-sm">Avg. Improvement</div>
            </div>
            <div className="portfolio-card text-center">
              <div className="text-3xl font-bold text-orange-400 mb-2">∞</div>
              <div className="text-gray-300 text-sm">Problem Solver</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProblemSolvingPortfolio;

