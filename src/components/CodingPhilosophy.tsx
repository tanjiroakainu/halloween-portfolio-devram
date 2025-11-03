import React, { useState, useEffect } from 'react';

interface Philosophy {
  id: number;
  title: string;
  description: string;
  principles: string[];
  icon: string;
  color: string;
}

interface CodingPhilosophyProps {
  onNavigate?: (page: string) => void;
}

const CodingPhilosophy: React.FC<CodingPhilosophyProps> = ({ onNavigate }) => {
  const [isVisible, setIsVisible] = useState(false);
  const [expandedCard, setExpandedCard] = useState<number | null>(null);

  const philosophies: Philosophy[] = [
    {
      id: 1,
      title: 'Code Quality First',
      description: 'Writing clean, maintainable code is more important than quick fixes.',
      principles: [
        'Always write code as if the person who ends up maintaining it is a violent psychopath who knows where you live',
        'Refactor early and often - technical debt compounds quickly',
        'Write self-documenting code with meaningful names',
        'Follow DRY (Don\'t Repeat Yourself) principle',
        'Small functions that do one thing well'
      ],
      icon: '✨',
      color: 'orange'
    },
    {
      id: 2,
      title: 'User-Centric Design',
      description: 'The end-user experience is the ultimate measure of success.',
      principles: [
        'Performance matters - optimize for speed and responsiveness',
        'Accessibility is not optional - build for everyone',
        'Mobile-first approach - most users are on mobile',
        'Intuitive UX over complex features',
        'Test with real users, not just automated tests'
      ],
      icon: '👥',
      color: 'purple'
    },
    {
      id: 3,
      title: 'Continuous Learning',
      description: 'Technology evolves rapidly, and so must developers.',
      principles: [
        'Learn one new technology every quarter',
        'Read code from open-source projects',
        'Contribute to open-source communities',
        'Attend tech conferences and meetups',
        'Mentor others - teaching reinforces learning'
      ],
      icon: '📚',
      color: 'green'
    },
    {
      id: 4,
      title: 'Security by Design',
      description: 'Security should be built in, not bolted on.',
      principles: [
        'Never trust user input - validate and sanitize',
        'Use parameterized queries to prevent SQL injection',
        'Implement proper authentication and authorization',
        'Keep dependencies updated - security patches are critical',
        'Follow OWASP security best practices'
      ],
      icon: '🔒',
      color: 'red'
    },
    {
      id: 5,
      title: 'Agile & Iterative',
      description: 'Ship early, ship often, and improve based on feedback.',
      principles: [
        'MVP first - build the minimum viable product',
        'Iterate based on user feedback',
        'Fail fast and learn quickly',
        'Don\'t over-engineer solutions',
        'Balance perfectionism with pragmatism'
      ],
      icon: '🚀',
      color: 'blue'
    },
    {
      id: 6,
      title: 'Collaboration & Communication',
      description: 'Great software is built by great teams, not lone wolves.',
      principles: [
        'Code reviews are learning opportunities',
        'Document your decisions and architecture',
        'Communicate clearly - code is communication',
        'Pair programming when tackling complex problems',
        'Share knowledge through code comments and docs'
      ],
      icon: '🤝',
      color: 'yellow'
    }
  ];

  useEffect(() => {
    setIsVisible(true);
  }, []);

  const getColorClasses = (color: string) => {
    const colors: { [key: string]: { bg: string; text: string; border: string } } = {
      orange: {
        bg: 'bg-orange-500/20',
        text: 'text-orange-300',
        border: 'border-orange-500/30'
      },
      purple: {
        bg: 'bg-purple-500/20',
        text: 'text-purple-300',
        border: 'border-purple-500/30'
      },
      green: {
        bg: 'bg-green-500/20',
        text: 'text-green-300',
        border: 'border-green-500/30'
      },
      red: {
        bg: 'bg-red-500/20',
        text: 'text-red-300',
        border: 'border-red-500/30'
      },
      blue: {
        bg: 'bg-blue-500/20',
        text: 'text-blue-300',
        border: 'border-blue-500/30'
      },
      yellow: {
        bg: 'bg-yellow-500/20',
        text: 'text-yellow-300',
        border: 'border-yellow-500/30'
      }
    };
    return colors[color] || colors.orange;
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
              💭 Coding Philosophy 🎃
            </h1>
            <p className="text-lg sm:text-xl text-orange-200 max-w-3xl mx-auto px-4">
              The principles and values that guide my approach to software development. Click on any card to explore deeper!
            </p>
          </div>

          {/* Philosophy Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
            {philosophies.map((philosophy) => {
              const colors = getColorClasses(philosophy.color);
              const isExpanded = expandedCard === philosophy.id;

              return (
                <div
                  key={philosophy.id}
                  onClick={() => setExpandedCard(isExpanded ? null : philosophy.id)}
                  className={`portfolio-card cursor-pointer transition-all hover:scale-105 ${
                    isExpanded ? `ring-4 ${colors.border.replace('/30', '')} ${colors.bg}` : ''
                  }`}
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="text-5xl">{philosophy.icon}</div>
                    <div className={`px-3 py-1 rounded-full text-xs font-semibold ${colors.bg} ${colors.text} border ${colors.border}`}>
                      Principle {philosophy.id}
                    </div>
                  </div>
                  
                  <h3 className={`text-2xl font-bold mb-3 ${colors.text}`}>
                    {philosophy.title}
                  </h3>
                  
                  <p className="text-gray-300 mb-4">
                    {philosophy.description}
                  </p>

                  {isExpanded && (
                    <div className={`mt-6 pt-6 border-t ${colors.border} space-y-3 animate-slideDown`}>
                      <h4 className={`font-bold ${colors.text} mb-3`}>📋 Core Principles:</h4>
                      <ul className="space-y-2">
                        {philosophy.principles.map((principle, index) => (
                          <li key={index} className="text-gray-300 text-sm flex items-start">
                            <span className={`${colors.text} mr-2 mt-1`}>•</span>
                            <span>{principle}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <div className="mt-4 text-center">
                    <span className={`text-xs ${colors.text}`}>
                      {isExpanded ? 'Click to collapse ▲' : 'Click to expand ▼'}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Quote Section */}
          <div className="portfolio-card text-center">
            <div className="text-4xl mb-4">💬</div>
            <blockquote className="text-xl sm:text-2xl font-semibold text-white mb-4 italic">
              "Code is like humor. When you have to explain it, it's bad."
            </blockquote>
            <p className="text-orange-300">- Cory House</p>
          </div>

          {/* Summary Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8">
            <div className="portfolio-card text-center">
              <div className="text-3xl font-bold text-orange-400 mb-2">{philosophies.length}</div>
              <div className="text-gray-300 text-sm">Core Principles</div>
            </div>
            <div className="portfolio-card text-center">
              <div className="text-3xl font-bold text-purple-400 mb-2">∞</div>
              <div className="text-gray-300 text-sm">Years of Learning</div>
            </div>
            <div className="portfolio-card text-center">
              <div className="text-3xl font-bold text-green-400 mb-2">100%</div>
              <div className="text-gray-300 text-sm">Commitment</div>
            </div>
            <div className="portfolio-card text-center">
              <div className="text-3xl font-bold text-blue-400 mb-2">🚀</div>
              <div className="text-gray-300 text-sm">Always Evolving</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CodingPhilosophy;

