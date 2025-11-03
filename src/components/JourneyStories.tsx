import React, { useState, useEffect, useRef } from 'react';

interface JourneyStoriesProps {
  onNavigate?: (page: string) => void;
}

interface Story {
  id: number;
  year: string;
  title: string;
  description: string;
  detailedDescription: string;
  achievements: string[];
  technologies: string[];
  challenges: string[];
  highlights: string[];
  icon: string;
  color: string;
  stats: {
    projects?: number;
    clients?: number;
    technologies?: number;
    impact?: string;
  };
}

const JourneyStories: React.FC<JourneyStoriesProps> = ({ onNavigate }) => {
  const [isVisible, setIsVisible] = useState(false);
  const [currentStory, setCurrentStory] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);
  const [selectedStory, setSelectedStory] = useState<number | null>(null);
  const [scrollY, setScrollY] = useState(0);
  const [visibleSections, setVisibleSections] = useState<Set<number>>(new Set());
  const sectionRefs = useRef<(HTMLDivElement | null)[]>([]);

  const stories: Story[] = [
    {
      id: 1,
      year: '2019',
      title: 'First Steps 🌱',
      description: 'Discovered interest in programming and started learning the basics.',
      detailedDescription: 'Began exploring programming and technology. Started with basic computer skills and curiosity about how websites work. This was the beginning of my tech journey.',
      achievements: [
        'Discovered programming',
        'Learned basic computer skills',
        'Explored technology',
        'Got interested in coding'
      ],
      technologies: ['Basics', 'HTML', 'Computer Skills'],
      challenges: [
        'Understanding programming concepts',
        'Learning from scratch',
        'Finding resources'
      ],
      highlights: [
        'First programming interest',
        'Starting point',
        'Discovering a passion'
      ],
      icon: '🌱',
      color: 'green',
      stats: {
        projects: 1,
        technologies: 2,
        impact: 'Beginning'
      }
    },
    {
      id: 2,
      year: '2020',
      title: 'Learning Web Development 🌐',
      description: 'Started learning web development with HTML, CSS, and JavaScript.',
      detailedDescription: 'Began my journey in web development. Learned the basics of HTML, CSS, and JavaScript. Built simple websites and started understanding how web development works.',
      achievements: [
        'Learned HTML and CSS',
        'Started learning JavaScript',
        'Built first websites',
        'Learned basic programming'
      ],
      technologies: ['HTML', 'CSS', 'JavaScript', 'PHP'],
      challenges: [
        'Learning basics',
        'Understanding code',
        'Building first projects'
      ],
      highlights: [
        'First website created',
        'Learning fundamentals',
        'Starting the journey'
      ],
      icon: '🌐',
      color: 'green',
      stats: {
        projects: 3,
        technologies: 4,
        impact: 'Learning'
      }
    },
    {
      id: 3,
      year: '2020-2021',
      title: 'Building Foundations 🏗️',
      description: 'Continued learning and started building more complex projects.',
      detailedDescription: 'Focused on building a strong foundation in web development. Created multiple projects to practice skills and understand different concepts better.',
      achievements: [
        'Built portfolio website',
        'Created interactive projects',
        'Improved coding skills',
        'Learned responsive design'
      ],
      technologies: ['JavaScript', 'CSS', 'Responsive Design', 'Git'],
      challenges: [
        'Making responsive layouts',
        'Understanding JavaScript functions',
        'Learning version control'
      ],
      highlights: [
        'First responsive site',
        'Better understanding of code',
        'More confidence in coding'
      ],
      icon: '🏗️',
      color: 'blue',
      stats: {
        projects: 5,
        technologies: 6,
        impact: 'Building'
      }
    },
    {
      id: 4,
      year: '2021',
      title: 'Learning React ⚛️',
      description: 'Started learning React and building full-stack applications.',
      detailedDescription: 'Learned React framework and began building complete applications with frontend and backend. Focused on understanding how everything works together.',
      achievements: [
        'Learned React framework',
        'Built full-stack applications',
        'Worked on real projects',
        'Improved development skills'
      ],
      technologies: ['React', 'Node.js', 'JavaScript', 'MongoDB'],
      challenges: [
        'Understanding React concepts',
        'Connecting frontend and backend',
        'Learning new technologies'
      ],
      highlights: [
        'First React projects',
        'Learning new skills',
        'Building complete apps'
      ],
      icon: '⚛️',
      color: 'blue',
      stats: {
        projects: 8,
        technologies: 8,
        impact: 'Learning'
      }
    },
    {
      id: 5,
      year: '2021-2022',
      title: 'Mastering React 🔥',
      description: 'Got comfortable with React and built more advanced applications.',
      detailedDescription: 'Continued improving React skills and learned advanced concepts like hooks, state management, and component optimization. Built more complex applications.',
      achievements: [
        'Mastered React hooks',
        'Learned state management',
        'Built advanced components',
        'Improved code organization'
      ],
      technologies: ['React Hooks', 'State Management', 'Advanced React', 'API Integration'],
      challenges: [
        'Managing complex state',
        'Optimizing components',
        'Learning best practices'
      ],
      highlights: [
        'Advanced React projects',
        'Better code structure',
        'More efficient development'
      ],
      icon: '🔥',
      color: 'blue',
      stats: {
        projects: 10,
        technologies: 10,
        impact: 'Improving'
      }
    },
    {
      id: 6,
      year: '2022',
      title: 'Expanding Skills 📱',
      description: 'Learned mobile development and worked on different types of projects.',
      detailedDescription: 'Started learning mobile development and cloud services. Built mobile apps and worked on various projects to expand knowledge.',
      achievements: [
        'Learned mobile development',
        'Built mobile applications',
        'Worked on cloud projects',
        'Completed more projects'
      ],
      technologies: ['React Native', 'Firebase', 'Mobile', 'JavaScript'],
      challenges: [
        'Learning mobile development',
        'Working with new platforms',
        'Building different types of apps'
      ],
      highlights: [
        'Mobile apps created',
        'New skills learned',
        'More experience gained'
      ],
      icon: '📱',
      color: 'purple',
      stats: {
        projects: 12,
        technologies: 15,
        impact: 'Expanding'
      }
    },
    {
      id: 7,
      year: '2022-2023',
      title: 'Full Stack Growth 🚀',
      description: 'Improved backend skills and learned database management.',
      detailedDescription: 'Focused on backend development and database design. Learned how to build APIs, manage databases, and create secure applications.',
      achievements: [
        'Improved backend skills',
        'Learned database design',
        'Built secure APIs',
        'Worked on authentication'
      ],
      technologies: ['Node.js', 'Database Design', 'API Development', 'Security'],
      challenges: [
        'Database optimization',
        'API security',
        'Backend architecture'
      ],
      highlights: [
        'Better backend understanding',
        'Secure applications',
        'Professional development'
      ],
      icon: '🚀',
      color: 'purple',
      stats: {
        projects: 14,
        technologies: 18,
        impact: 'Growing'
      }
    },
    {
      id: 8,
      year: '2023',
      title: 'TypeScript & Modern Tools 📘',
      description: 'Learned TypeScript and modern development tools.',
      detailedDescription: 'Started using TypeScript for better code quality and learned modern development tools. Improved code reliability and developer experience.',
      achievements: [
        'Learned TypeScript',
        'Adopted modern tools',
        'Improved code quality',
        'Better development workflow'
      ],
      technologies: ['TypeScript', 'Modern Tools', 'Code Quality', 'Development Tools'],
      challenges: [
        'Understanding TypeScript',
        'Learning new tools',
        'Improving workflow'
      ],
      highlights: [
        'Type safety benefits',
        'Better code organization',
        'More professional development'
      ],
      icon: '📘',
      color: 'orange',
      stats: {
        projects: 16,
        technologies: 20,
        impact: 'Improving'
      }
    },
    {
      id: 9,
      year: '2023-2024',
      title: 'Framework Diversity 🎨',
      description: 'Explored different frameworks to expand knowledge.',
      detailedDescription: 'Learned Vue.js and other frameworks to understand different approaches to building applications. This helped broaden perspective and improve adaptability.',
      achievements: [
        'Learned Vue.js',
        'Explored different frameworks',
        'Understood different approaches',
        'Increased adaptability'
      ],
      technologies: ['Vue.js', 'Angular Basics', 'Framework Comparison', 'Best Practices'],
      challenges: [
        'Understanding framework differences',
        'Learning new patterns',
        'Choosing right tools'
      ],
      highlights: [
        'More frameworks known',
        'Better tool selection',
        'Versatile development'
      ],
      icon: '🎨',
      color: 'orange',
      stats: {
        projects: 18,
        technologies: 22,
        impact: 'Diversifying'
      }
    },
    {
      id: 10,
      year: '2024',
      title: 'Next.js & Modern Stack ⚡',
      description: 'Learning Next.js and building modern applications.',
      detailedDescription: 'Started using Next.js for better React applications. Focused on server-side rendering, optimization, and modern React patterns.',
      achievements: [
        'Learned Next.js framework',
        'Built optimized applications',
        'Improved performance',
        'Modern development practices'
      ],
      technologies: ['Next.js', 'React', 'TypeScript', 'Node.js'],
      challenges: [
        'Server-side rendering',
        'Performance optimization',
        'Modern React patterns'
      ],
      highlights: [
        'Faster applications',
        'Better SEO',
        'Modern stack'
      ],
      icon: '⚡',
      color: 'yellow',
      stats: {
        projects: 20,
        technologies: 25,
        impact: 'Modernizing'
      }
    },
    {
      id: 11,
      year: '2024-2025',
      title: 'Continuous Innovation 💡',
      description: 'Focusing on innovation and building better solutions.',
      detailedDescription: 'Working on innovative projects and continuously learning new technologies. Building solutions that make a real difference and improving with each project.',
      achievements: [
        'Working on innovative projects',
        'Learning new technologies',
        'Building better applications',
        'Creating impactful solutions'
      ],
      technologies: ['Next.js', 'React', 'TypeScript', 'Modern APIs'],
      challenges: [
        'Staying updated with technology',
        'Building scalable solutions',
        'Improving user experience'
      ],
      highlights: [
        'Innovative solutions',
        'Continuous learning',
        'Better applications'
      ],
      icon: '💡',
      color: 'yellow',
      stats: {
        projects: 22,
        technologies: 27,
        impact: 'Innovating'
      }
    },
    {
      id: 12,
      year: '2025+',
      title: 'Looking Ahead 🔮',
      description: 'Continuing to learn and work on new projects.',
      detailedDescription: 'Planning to keep learning new technologies and building interesting projects. Excited about future opportunities and continued growth.',
      achievements: [
        'Planning new projects',
        'Learning continuously',
        'Building for the future',
        'Exploring new ideas'
      ],
      technologies: ['React', 'Next.js', 'TypeScript', 'Modern Tools'],
      challenges: [
        'Staying current with tech',
        'Building better solutions',
        'Continuous learning'
      ],
      highlights: [
        'Future projects planned',
        'New technologies to learn',
        'Continued growth'
      ],
      icon: '🔮',
      color: 'pink',
      stats: {
        projects: 25,
        technologies: 30,
        impact: 'Growing'
      }
    }
  ];

  useEffect(() => {
    setIsVisible(true);
  }, []);

  useEffect(() => {
    if (isAutoPlaying) {
      const interval = setInterval(() => {
        setCurrentStory((prev) => (prev + 1) % stories.length);
      }, 6000); // 6 seconds per story
      return () => clearInterval(interval);
    }
  }, [isAutoPlaying, stories.length]);

  useEffect(() => {
    const handleScroll = () => {
      setScrollY(window.scrollY);
      sectionRefs.current.forEach((ref, index) => {
        if (ref) {
          const rect = ref.getBoundingClientRect();
          const isVisible = rect.top < window.innerHeight && rect.bottom > 0;
          if (isVisible) {
            setVisibleSections(prev => new Set(prev).add(index));
          }
        }
      });
    };

    window.addEventListener('scroll', handleScroll);
    handleScroll(); // Initial check
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const nextStory = () => {
    setCurrentStory((prev) => (prev + 1) % stories.length);
    setIsAutoPlaying(false);
  };

  const prevStory = () => {
    setCurrentStory((prev) => (prev - 1 + stories.length) % stories.length);
    setIsAutoPlaying(false);
  };

  const goToStory = (index: number) => {
    setCurrentStory(index);
    setIsAutoPlaying(false);
  };

  const openPopup = (storyId: number) => {
    setSelectedStory(storyId);
  };

  const closePopup = () => {
    setSelectedStory(null);
  };

  const getColorClasses = (color: string) => {
    const colors: { [key: string]: { bg: string; text: string; border: string; gradient: string; glow: string } } = {
      green: {
        bg: 'bg-green-500/20',
        text: 'text-green-300',
        border: 'border-green-500/30',
        gradient: 'from-green-600 to-emerald-600',
        glow: 'shadow-green-500/50'
      },
      blue: {
        bg: 'bg-blue-500/20',
        text: 'text-blue-300',
        border: 'border-blue-500/30',
        gradient: 'from-blue-600 to-cyan-600',
        glow: 'shadow-blue-500/50'
      },
      purple: {
        bg: 'bg-purple-500/20',
        text: 'text-purple-300',
        border: 'border-purple-500/30',
        gradient: 'from-purple-600 to-pink-600',
        glow: 'shadow-purple-500/50'
      },
      orange: {
        bg: 'bg-orange-500/20',
        text: 'text-orange-300',
        border: 'border-orange-500/30',
        gradient: 'from-orange-600 to-red-600',
        glow: 'shadow-orange-500/50'
      },
      yellow: {
        bg: 'bg-yellow-500/20',
        text: 'text-yellow-300',
        border: 'border-yellow-500/30',
        gradient: 'from-yellow-600 to-orange-600',
        glow: 'shadow-yellow-500/50'
      },
      pink: {
        bg: 'bg-pink-500/20',
        text: 'text-pink-300',
        border: 'border-pink-500/30',
        gradient: 'from-pink-600 to-purple-600',
        glow: 'shadow-pink-500/50'
      }
    };
    return colors[color] || colors.orange;
  };

  const currentStoryData = stories[currentStory];
  const colors = getColorClasses(currentStoryData.color);

  return (
    <div className={`min-h-screen bg-gradient-to-br from-gray-900 via-orange-900 to-black transition-all duration-1000 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
      {/* Animated Background Elements */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div 
          className="absolute top-20 left-10 text-6xl opacity-10 animate-pulse"
          style={{ transform: `translateY(${scrollY * 0.2}px)` }}
        >
          🎃
        </div>
        <div 
          className="absolute top-40 right-20 text-5xl opacity-10 animate-bounce"
          style={{ transform: `translateY(${scrollY * 0.15}px)` }}
        >
          🦇
        </div>
        <div 
          className="absolute bottom-20 left-20 text-6xl opacity-10 animate-pulse"
          style={{ transform: `translateY(${-scrollY * 0.1}px)` }}
        >
          👻
        </div>
      </div>

      <div className="pt-20 pb-12 relative z-10">
        <div className="responsive-container max-w-6xl mx-auto">
          {/* Back Button */}
          {onNavigate && (
            <div className="mb-6 animate-slideDown">
              <button
                onClick={() => onNavigate('portfolio')}
                className="portfolio-button-secondary"
              >
                ← Back to Portfolio
              </button>
            </div>
          )}

          {/* Header with Scroll Animation */}
          <div 
            className={`text-center mb-12 transition-all duration-1000 ${
              visibleSections.has(0) ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'
            }`}
            ref={(el) => { sectionRefs.current[0] = el; }}
          >
            <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold text-gradient mb-6 animate-pulse">
              📖 My Journey Stories 🎃
            </h1>
            <p className="text-xl sm:text-2xl text-orange-200 max-w-3xl mx-auto px-4">
              A spectacular sliding journey through my development career. Click any story for detailed insights!
            </p>
          </div>

          {/* Story Navigation Dots with Animation */}
          <div 
            className={`flex justify-center gap-3 mb-8 flex-wrap transition-all duration-1000 delay-300 ${
              visibleSections.has(1) ? 'opacity-100 scale-100' : 'opacity-0 scale-90'
            }`}
            ref={(el) => { sectionRefs.current[1] = el; }}
          >
            {stories.map((story, index) => {
              const storyColors = getColorClasses(story.color);
              return (
                <button
                  key={story.id}
                  onClick={() => goToStory(index)}
                  className={`w-4 h-4 rounded-full transition-all duration-500 hover:scale-150 ${
                    index === currentStory
                      ? `${storyColors.bg} ${storyColors.border} border-2 scale-125 ${storyColors.glow} shadow-lg`
                      : 'bg-gray-600 hover:bg-gray-500'
                  }`}
                  aria-label={`Go to ${story.year}`}
                />
              );
            })}
          </div>

          {/* Main Story Card with Enhanced Animation */}
          <div 
            className={`portfolio-card relative overflow-hidden mb-8 transition-all duration-1000 ${
              visibleSections.has(2) ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-20 scale-95'
            } ${colors.bg} ${colors.border} border-2 ${colors.glow} shadow-2xl`}
            ref={(el) => { sectionRefs.current[2] = el; }}
          >
            {/* Animated Background Gradient */}
            <div className={`absolute inset-0 bg-gradient-to-br ${colors.gradient} opacity-10 animate-pulse`}></div>
            <div className={`absolute inset-0 bg-gradient-to-tr ${colors.gradient} opacity-5`} style={{ 
              transform: `rotate(${scrollY * 0.1}deg)` 
            }}></div>
            
            <div className="relative z-10 p-6 sm:p-8">
              {/* Story Header with Icon Animation */}
              <div className="flex flex-col md:flex-row items-center justify-between mb-6">
                <div className="flex items-center gap-4 mb-4 md:mb-0">
                  <div className="text-7xl animate-bounce hover:animate-spin transition-transform duration-300 cursor-pointer">
                    {currentStoryData.icon}
                  </div>
                  <div>
                    <div className={`text-3xl font-bold ${colors.text} mb-2 animate-pulse`}>
                      {currentStoryData.year}
                    </div>
                    <h2 className="text-3xl md:text-5xl font-bold text-white mb-2">
                      {currentStoryData.title}
                    </h2>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <div className="text-sm text-gray-400 mb-1">Story {currentStory + 1} of {stories.length}</div>
                    <button
                      onClick={() => openPopup(currentStoryData.id)}
                      className={`${colors.text} hover:${colors.text.replace('300', '400')} text-sm font-semibold underline transition-colors`}
                    >
                      View Details →
                    </button>
                  </div>
                </div>
              </div>

              {/* Story Description */}
              <div className="mb-6">
                <p className="text-xl text-gray-200 leading-relaxed">
                  {currentStoryData.description}
                </p>
              </div>

              {/* Stats Cards with Hover Effects */}
              {currentStoryData.stats && (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                  {currentStoryData.stats.projects && (
                    <div className={`${colors.bg} ${colors.border} border rounded-lg p-4 text-center hover:scale-110 transition-all duration-300 cursor-pointer`}>
                      <div className={`text-3xl font-bold ${colors.text} mb-1`}>{currentStoryData.stats.projects}+</div>
                      <div className="text-gray-300 text-sm">Projects</div>
                    </div>
                  )}
                  {currentStoryData.stats.clients && (
                    <div className={`${colors.bg} ${colors.border} border rounded-lg p-4 text-center hover:scale-110 transition-all duration-300 cursor-pointer`}>
                      <div className={`text-3xl font-bold ${colors.text} mb-1`}>{currentStoryData.stats.clients}+</div>
                      <div className="text-gray-300 text-sm">Clients</div>
                    </div>
                  )}
                  {currentStoryData.stats.technologies && (
                    <div className={`${colors.bg} ${colors.border} border rounded-lg p-4 text-center hover:scale-110 transition-all duration-300 cursor-pointer`}>
                      <div className={`text-3xl font-bold ${colors.text} mb-1`}>{currentStoryData.stats.technologies}+</div>
                      <div className="text-gray-300 text-sm">Tech Stack</div>
                    </div>
                  )}
                  {currentStoryData.stats.impact && (
                    <div className={`${colors.bg} ${colors.border} border rounded-lg p-4 text-center hover:scale-110 transition-all duration-300 cursor-pointer`}>
                      <div className={`text-xl font-bold ${colors.text} mb-1`}>{currentStoryData.stats.impact}</div>
                      <div className="text-gray-300 text-sm">Impact</div>
                    </div>
                  )}
                </div>
              )}

              {/* Achievements with Scroll Animation */}
              <div className="mb-6">
                <h3 className={`text-2xl font-bold ${colors.text} mb-4 flex items-center gap-2`}>
                  🏆 Key Achievements
                  <span className="text-sm font-normal text-gray-400">({currentStoryData.achievements.length})</span>
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {currentStoryData.achievements.map((achievement, index) => (
                    <div
                      key={index}
                      className={`${colors.bg} ${colors.border} border rounded-lg p-3 hover:scale-105 transition-all duration-300 cursor-pointer animate-slideDown`}
                      style={{ animationDelay: `${index * 0.1}s` }}
                      onClick={() => openPopup(currentStoryData.id)}
                    >
                      <p className="text-gray-200 text-sm flex items-center">
                        <span className={`${colors.text} mr-2 text-lg`}>✓</span>
                        {achievement}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Technologies with Tags */}
              <div>
                <h3 className={`text-2xl font-bold ${colors.text} mb-4 flex items-center gap-2`}>
                  🛠️ Technologies Mastered
                </h3>
                <div className="flex flex-wrap gap-2">
                  {currentStoryData.technologies.map((tech, index) => (
                    <span
                      key={index}
                      className={`${colors.bg} ${colors.text} ${colors.border} border px-4 py-2 rounded-full font-semibold hover:scale-110 hover:${colors.glow.replace('500', '600')} hover:shadow-lg transition-all duration-300 cursor-pointer animate-slideDown`}
                      style={{ animationDelay: `${index * 0.05}s` }}
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Navigation Controls with Enhanced Design */}
          <div 
            className={`flex items-center justify-between mt-8 gap-4 transition-all duration-1000 delay-500 ${
              visibleSections.has(3) ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'
            }`}
            ref={(el) => { sectionRefs.current[3] = el; }}
          >
            <button
              onClick={prevStory}
              className="portfolio-button flex items-center gap-2 hover:scale-110 transition-all duration-300"
            >
              <span className="text-2xl">←</span> Previous
            </button>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setIsAutoPlaying(!isAutoPlaying)}
                className={`portfolio-button-secondary ${isAutoPlaying ? 'bg-orange-600 ring-4 ring-orange-400/50' : ''} hover:scale-110 transition-all duration-300`}
              >
                {isAutoPlaying ? '⏸️ Pause' : '▶️ Play'}
              </button>
            </div>

            <button
              onClick={nextStory}
              className="portfolio-button flex items-center gap-2 hover:scale-110 transition-all duration-300"
            >
              Next <span className="text-2xl">→</span>
            </button>
          </div>

          {/* Enhanced Story Timeline */}
          <div 
            className={`mt-16 transition-all duration-1000 delay-700 ${
              visibleSections.has(4) ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-20'
            }`}
            ref={(el) => { sectionRefs.current[4] = el; }}
          >
            <h3 className="text-3xl font-bold text-gradient mb-8 text-center">📅 Interactive Timeline</h3>
            <div className="relative">
              {/* Animated Timeline Line */}
              <div className="absolute left-4 md:left-1/2 top-0 bottom-0 w-1 bg-gradient-to-b from-orange-500 via-purple-500 to-purple-900 transform md:-translate-x-1/2 animate-pulse"></div>

              {/* Timeline Items */}
              <div className="space-y-12 relative">
                {stories.map((story, index) => {
                  const storyColors = getColorClasses(story.color);
                  const isActive = index === currentStory;
                  const isVisible = visibleSections.has(5 + index);
                  
                  return (
                    <div
                      key={story.id}
                      onClick={() => goToStory(index)}
                      className={`relative flex items-center gap-6 cursor-pointer group transition-all duration-1000 ${
                        index % 2 === 0 ? 'flex-row' : 'flex-row-reverse md:flex-row'
                      } ${isVisible ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-20'}`}
                      ref={(el) => { sectionRefs.current[5 + index] = el; }}
                    >
                      {/* Animated Timeline Dot */}
                      <div className={`relative z-10 w-20 h-20 rounded-full ${isActive ? storyColors.bg : 'bg-gray-700'} ${storyColors.border} border-4 flex items-center justify-center transition-all duration-500 ${isActive ? 'scale-125 ring-4 ' + storyColors.border.replace('/30', '') : 'group-hover:scale-110'} hover:animate-pulse`}>
                        <div className="text-3xl">{story.icon}</div>
                        {isActive && (
                          <div className={`absolute -inset-2 ${storyColors.bg} rounded-full animate-ping`}></div>
                        )}
                      </div>

                      {/* Story Card with Hover Effects */}
                      <div
                        className={`flex-1 portfolio-card transition-all duration-500 hover:scale-105 ${
                          isActive ? `${storyColors.bg} ring-4 ${storyColors.border.replace('/30', '')} ${storyColors.glow} shadow-2xl` : 'opacity-70 group-hover:opacity-100'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-2">
                          <span className={`font-bold ${storyColors.text} text-xl`}>{story.year}</span>
                          {isActive && <span className={`${storyColors.text} animate-pulse`}>★ Active</span>}
                        </div>
                        <h4 className="text-2xl font-bold text-white mb-2">{story.title}</h4>
                        <p className="text-gray-300 text-sm line-clamp-2">{story.description}</p>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            openPopup(story.id);
                          }}
                          className={`mt-3 ${storyColors.text} hover:${storyColors.text.replace('300', '400')} text-sm font-semibold underline transition-colors`}
                        >
                          Read Full Story →
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Stats Summary with Scroll Animation */}
          <div 
            className={`grid grid-cols-2 md:grid-cols-4 gap-4 mt-16 transition-all duration-1000 delay-1000 ${
              visibleSections.has(11) ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-20 scale-90'
            }`}
            ref={(el) => { sectionRefs.current[11] = el; }}
          >
            <div className="portfolio-card text-center hover:scale-110 transition-all duration-300 cursor-pointer">
              <div className="text-4xl font-bold text-orange-400 mb-2">{stories.length}</div>
              <div className="text-gray-300 text-sm">Stories</div>
            </div>
            <div className="portfolio-card text-center hover:scale-110 transition-all duration-300 cursor-pointer">
              <div className="text-4xl font-bold text-purple-400 mb-2">7+</div>
              <div className="text-gray-300 text-sm">Years Journey</div>
            </div>
            <div className="portfolio-card text-center hover:scale-110 transition-all duration-300 cursor-pointer">
              <div className="text-4xl font-bold text-green-400 mb-2">50+</div>
              <div className="text-gray-300 text-sm">Technologies</div>
            </div>
            <div className="portfolio-card text-center hover:scale-110 transition-all duration-300 cursor-pointer">
              <div className="text-4xl font-bold text-blue-400 mb-2">∞</div>
              <div className="text-gray-300 text-sm">Learning</div>
            </div>
          </div>
        </div>
      </div>

      {/* Popup Modal for Detailed Story */}
      {selectedStory !== null && (
        <div 
          className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-slideDown"
          onClick={closePopup}
        >
          <div 
            className={`bg-gradient-to-br from-gray-900 to-black border-2 ${getColorClasses(stories.find(s => s.id === selectedStory)?.color || 'orange').border} rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto shadow-2xl`}
            onClick={(e) => e.stopPropagation()}
          >
            {(() => {
              const story = stories.find(s => s.id === selectedStory);
              if (!story) return null;
              const popupColors = getColorClasses(story.color);
              
              return (
                <div className="p-6 sm:p-8">
                  {/* Popup Header */}
                  <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-4">
                      <div className="text-6xl">{story.icon}</div>
                      <div>
                        <div className={`text-2xl font-bold ${popupColors.text}`}>{story.year}</div>
                        <h2 className="text-3xl font-bold text-white">{story.title}</h2>
                      </div>
                    </div>
                    <button
                      onClick={closePopup}
                      className="text-gray-400 hover:text-white text-3xl transition-colors"
                    >
                      ×
                    </button>
                  </div>

                  {/* Detailed Description */}
                  <div className="mb-6">
                    <p className="text-lg text-gray-200 leading-relaxed">
                      {story.detailedDescription}
                    </p>
                  </div>

                  {/* Challenges */}
                  <div className="mb-6">
                    <h3 className="text-2xl font-bold text-red-300 mb-4">🎯 Challenges Overcome</h3>
                    <div className="space-y-2">
                      {story.challenges.map((challenge, index) => (
                        <div key={index} className="bg-red-500/10 border border-red-500/30 rounded-lg p-3">
                          <p className="text-gray-200">• {challenge}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Highlights */}
                  <div className="mb-6">
                    <h3 className="text-2xl font-bold text-yellow-300 mb-4">✨ Memorable Highlights</h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      {story.highlights.map((highlight, index) => (
                        <div key={index} className={`${popupColors.bg} ${popupColors.border} border rounded-lg p-3 text-center`}>
                          <p className="text-gray-200 text-sm">{highlight}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* All Achievements */}
                  <div className="mb-6">
                    <h3 className="text-2xl font-bold text-green-300 mb-4">🏆 All Achievements</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {story.achievements.map((achievement, index) => (
                        <div key={index} className="bg-green-500/10 border border-green-500/30 rounded-lg p-3">
                          <p className="text-gray-200 text-sm flex items-center">
                            <span className="text-green-400 mr-2">✓</span>
                            {achievement}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Technologies */}
                  <div>
                    <h3 className="text-2xl font-bold text-blue-300 mb-4">🛠️ Complete Tech Stack</h3>
                    <div className="flex flex-wrap gap-2">
                      {story.technologies.map((tech, index) => (
                        <span
                          key={index}
                          className={`${popupColors.bg} ${popupColors.text} ${popupColors.border} border px-4 py-2 rounded-full font-semibold`}
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })()}
          </div>
        </div>
      )}
    </div>
  );
};

export default JourneyStories;
