import React, { useState, useEffect } from 'react';

interface LearningMilestone {
  year: number;
  technologies: string[];
  achievements: string[];
  status: 'completed' | 'learning' | 'planned';
  icon: string;
}

interface TechnologyLearningPathProps {
  onNavigate?: (page: string) => void;
}

const TechnologyLearningPath: React.FC<TechnologyLearningPathProps> = ({ onNavigate }) => {
  const [isVisible, setIsVisible] = useState(false);
  const [selectedYear, setSelectedYear] = useState<number | null>(null);

  const learningPath: LearningMilestone[] = [
    {
      year: 2020,
      technologies: ['HTML', 'CSS', 'JavaScript', 'PHP'],
      achievements: ['First website launched', 'Learned basic programming'],
      status: 'completed',
      icon: '🌱'
    },
    {
      year: 2021,
      technologies: ['React', 'Node.js', 'MySQL', 'Git'],
      achievements: ['Built first full-stack app', 'Learned version control'],
      status: 'completed',
      icon: '📚'
    },
    {
      year: 2022,
      technologies: ['TypeScript', 'MongoDB', 'Docker', 'Vue.js'],
      achievements: ['Advanced React patterns', 'Containerization mastered'],
      status: 'completed',
      icon: '🚀'
    },
    {
      year: 2023,
      technologies: ['Next.js', 'Supabase', 'Flutter', 'Kubernetes'],
      achievements: ['Mobile app development', 'Cloud architecture'],
      status: 'completed',
      icon: '⭐'
    },
    {
      year: 2024,
      technologies: ['AI/ML Basics', 'GraphQL', 'Microservices', 'Serverless'],
      achievements: ['AI integration projects', 'Scalable architectures'],
      status: 'learning',
      icon: '🎯'
    },
    {
      year: 2025,
      technologies: ['Blockchain', 'Quantum Computing Basics', 'Advanced ML'],
      achievements: ['Exploring emerging tech', 'Future technologies'],
      status: 'planned',
      icon: '🔮'
    }
  ];

  useEffect(() => {
    setIsVisible(true);
  }, []);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-green-500/20 text-green-300 border-green-500/50';
      case 'learning': return 'bg-orange-500/20 text-orange-300 border-orange-500/50';
      default: return 'bg-purple-500/20 text-purple-300 border-purple-500/50';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'completed': return '✅ Completed';
      case 'learning': return '📖 Learning';
      default: return '🔮 Planned';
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
              🛣️ Technology Learning Path 🎃
            </h1>
            <p className="text-lg sm:text-xl text-orange-200 max-w-3xl mx-auto px-4">
              My journey through technologies and frameworks. See how I've grown and what's next!
            </p>
          </div>

          {/* Timeline */}
          <div className="relative mb-12">
            {/* Vertical Line */}
            <div className="absolute left-8 md:left-1/2 top-0 bottom-0 w-1 bg-gradient-to-b from-orange-500 via-purple-500 to-purple-900 transform md:-translate-x-1/2"></div>

            {/* Milestones */}
            <div className="space-y-8">
              {learningPath.map((milestone, index) => (
                <div
                  key={milestone.year}
                  className={`relative flex flex-col md:flex-row items-center gap-6 ${
                    index % 2 === 0 ? 'md:flex-row' : 'md:flex-row-reverse'
                  }`}
                >
                  {/* Year Badge */}
                  <div className="relative z-10 flex-shrink-0">
                    <div
                      onClick={() => setSelectedYear(selectedYear === milestone.year ? null : milestone.year)}
                      className={`w-32 h-32 rounded-full portfolio-card cursor-pointer hover:scale-110 transition-all flex flex-col items-center justify-center ${
                        selectedYear === milestone.year ? 'ring-4 ring-orange-500' : ''
                      }`}
                    >
                      <div className="text-4xl mb-2">{milestone.icon}</div>
                      <div className="text-2xl font-bold text-gradient">{milestone.year}</div>
                      <div className={`text-xs px-2 py-1 rounded-full mt-2 ${getStatusColor(milestone.status)}`}>
                        {getStatusText(milestone.status)}
                      </div>
                    </div>
                  </div>

                  {/* Content Card */}
                  <div
                    className={`flex-1 portfolio-card transition-all duration-500 ${
                      selectedYear === milestone.year ? 'scale-105' : ''
                    }`}
                  >
                    <div className="mb-4">
                      <h3 className="text-2xl font-bold text-white mb-3">
                        {milestone.year} - {milestone.status === 'completed' ? 'Mastered' : milestone.status === 'learning' ? 'Learning' : 'Planned'}
                      </h3>
                      
                      <div className="mb-4">
                        <h4 className="font-bold text-orange-300 mb-2">🛠️ Technologies:</h4>
                        <div className="flex flex-wrap gap-2">
                          {milestone.technologies.map((tech, i) => (
                            <span
                              key={i}
                              className={`px-3 py-1 rounded-full text-sm ${
                                milestone.status === 'completed'
                                  ? 'bg-green-500/20 text-green-300'
                                  : milestone.status === 'learning'
                                  ? 'bg-orange-500/20 text-orange-300'
                                  : 'bg-purple-500/20 text-purple-300'
                              }`}
                            >
                              {tech}
                            </span>
                          ))}
                        </div>
                      </div>

                      {selectedYear === milestone.year && (
                        <div className="mt-4 pt-4 border-t border-orange-500/30 space-y-3 animate-slideDown">
                          <div>
                            <h4 className="font-bold text-purple-300 mb-2">🏆 Key Achievements:</h4>
                            <ul className="space-y-1">
                              {milestone.achievements.map((achievement, i) => (
                                <li key={i} className="text-gray-300 text-sm flex items-center">
                                  <span className="text-orange-400 mr-2">•</span>
                                  {achievement}
                                </li>
                              ))}
                            </ul>
                          </div>
                          {milestone.status === 'learning' && (
                            <div className="mt-4 p-3 bg-orange-500/10 rounded-lg border border-orange-500/30">
                              <p className="text-orange-300 text-sm">
                                🎯 Currently focusing on mastering these technologies!
                              </p>
                            </div>
                          )}
                          {milestone.status === 'planned' && (
                            <div className="mt-4 p-3 bg-purple-500/10 rounded-lg border border-purple-500/30">
                              <p className="text-purple-300 text-sm">
                                🔮 Excited to explore these cutting-edge technologies!
                              </p>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Stats Summary */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="portfolio-card text-center">
              <div className="text-4xl mb-4">✅</div>
              <div className="text-3xl font-bold text-green-400 mb-2">
                {learningPath.filter(m => m.status === 'completed').length}
              </div>
              <div className="text-gray-300">Completed Milestones</div>
            </div>
            <div className="portfolio-card text-center">
              <div className="text-4xl mb-4">📖</div>
              <div className="text-3xl font-bold text-orange-400 mb-2">
                {learningPath.filter(m => m.status === 'learning').length}
              </div>
              <div className="text-gray-300">Currently Learning</div>
            </div>
            <div className="portfolio-card text-center">
              <div className="text-4xl mb-4">🔮</div>
              <div className="text-3xl font-bold text-purple-400 mb-2">
                {learningPath.filter(m => m.status === 'planned').length}
              </div>
              <div className="text-gray-300">Planned for Future</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TechnologyLearningPath;

