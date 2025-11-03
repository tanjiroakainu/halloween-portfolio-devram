import React, { useState, useEffect } from 'react';

interface Project {
  id: string;
  name: string;
  description: string;
  technologies: string[];
  complexity: string;
  timeline: string;
  impact: string;
  metrics: {
    performance: number;
    users: number;
    satisfaction: number;
  };
}

interface ProjectComparisonToolProps {
  onNavigate?: (page: string) => void;
}

const ProjectComparisonTool: React.FC<ProjectComparisonToolProps> = ({ onNavigate }) => {
  const [isVisible, setIsVisible] = useState(false);
  const [selectedProjects, setSelectedProjects] = useState<string[]>([]);

  const projects: Project[] = [
    {
      id: '1',
      name: 'Tales Web',
      description: 'Interactive storytelling platform',
      technologies: ['React', 'TypeScript', 'Node.js'],
      complexity: 'High',
      timeline: '3 months',
      impact: '10K+ users',
      metrics: { performance: 95, users: 10000, satisfaction: 92 }
    },
    {
      id: '2',
      name: 'Galaxy Nutrition System',
      description: 'Nutrition tracking application',
      technologies: ['React', 'Firebase', 'Mobile'],
      complexity: 'Medium',
      timeline: '2 months',
      impact: '5K+ users',
      metrics: { performance: 88, users: 5000, satisfaction: 89 }
    },
    {
      id: '3',
      name: 'E-commerce Platform',
      description: 'Online shopping system',
      technologies: ['Vue.js', 'Laravel', 'MySQL'],
      complexity: 'High',
      timeline: '4 months',
      impact: '50K+ transactions',
      metrics: { performance: 92, users: 25000, satisfaction: 94 }
    },
    {
      id: '4',
      name: 'Resort Management',
      description: 'Hotel and resort management system',
      technologies: ['React', 'PHP', 'MongoDB'],
      complexity: 'High',
      timeline: '5 months',
      impact: '20 hotels',
      metrics: { performance: 90, users: 5000, satisfaction: 91 }
    },
    {
      id: '5',
      name: 'Horror Forum System',
      description: 'Community forum platform',
      technologies: ['React', 'Node.js', 'PostgreSQL'],
      complexity: 'Medium',
      timeline: '2.5 months',
      impact: '15K+ members',
      metrics: { performance: 85, users: 15000, satisfaction: 87 }
    }
  ];

  useEffect(() => {
    setIsVisible(true);
  }, []);

  const toggleProject = (projectId: string) => {
    setSelectedProjects(prev => {
      if (prev.includes(projectId)) {
        return prev.filter(id => id !== projectId);
      } else if (prev.length < 3) {
        return [...prev, projectId];
      }
      return prev;
    });
  };

  const selectedProjectsData = projects.filter(p => selectedProjects.includes(p.id));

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
              ⚖️ Project Comparison Tool 🎃
            </h1>
            <p className="text-lg sm:text-xl text-orange-200 max-w-3xl mx-auto px-4">
              Compare up to 3 projects side-by-side. Select projects below to see detailed comparisons!
            </p>
            <p className="text-sm text-orange-300 mt-2">
              {selectedProjects.length}/3 projects selected
            </p>
          </div>

          {/* Project Selection */}
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-gradient mb-4">📋 Select Projects to Compare</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {projects.map((project) => {
                const isSelected = selectedProjects.includes(project.id);
                return (
                  <button
                    key={project.id}
                    onClick={() => toggleProject(project.id)}
                    className={`portfolio-card text-left transition-all ${
                      isSelected 
                        ? 'ring-4 ring-orange-500 bg-orange-600/20' 
                        : 'hover:scale-105'
                    } ${selectedProjects.length >= 3 && !isSelected ? 'opacity-50 cursor-not-allowed' : ''}`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="font-bold text-white text-lg">{project.name}</h3>
                      {isSelected && <span className="text-2xl">✓</span>}
                    </div>
                    <p className="text-gray-300 text-sm mb-2">{project.description}</p>
                    <div className="flex flex-wrap gap-2">
                      {project.technologies.slice(0, 2).map((tech, i) => (
                        <span key={i} className="text-xs bg-orange-600/20 text-orange-300 px-2 py-1 rounded">
                          {tech}
                        </span>
                      ))}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Comparison Display */}
          {selectedProjectsData.length > 0 && (
            <div className="portfolio-card mb-8">
              <h2 className="text-2xl font-bold text-gradient mb-6">📊 Comparison Results</h2>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-orange-500/30">
                      <th className="text-left p-4 text-orange-300 font-bold">Metric</th>
                      {selectedProjectsData.map((project) => (
                        <th key={project.id} className="text-center p-4 text-white font-bold">
                          {project.name}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="border-b border-orange-500/20">
                      <td className="p-4 text-gray-300 font-semibold">📝 Description</td>
                      {selectedProjectsData.map((project) => (
                        <td key={project.id} className="p-4 text-center text-gray-300">
                          {project.description}
                        </td>
                      ))}
                    </tr>
                    <tr className="border-b border-orange-500/20">
                      <td className="p-4 text-gray-300 font-semibold">🛠️ Technologies</td>
                      {selectedProjectsData.map((project) => (
                        <td key={project.id} className="p-4 text-center">
                          <div className="flex flex-wrap justify-center gap-2">
                            {project.technologies.map((tech, i) => (
                              <span key={i} className="text-xs bg-purple-600/20 text-purple-300 px-2 py-1 rounded">
                                {tech}
                              </span>
                            ))}
                          </div>
                        </td>
                      ))}
                    </tr>
                    <tr className="border-b border-orange-500/20">
                      <td className="p-4 text-gray-300 font-semibold">📈 Complexity</td>
                      {selectedProjectsData.map((project) => (
                        <td key={project.id} className="p-4 text-center">
                          <span className={`px-3 py-1 rounded-full text-sm ${
                            project.complexity === 'High' 
                              ? 'bg-red-500/20 text-red-300'
                              : 'bg-yellow-500/20 text-yellow-300'
                          }`}>
                            {project.complexity}
                          </span>
                        </td>
                      ))}
                    </tr>
                    <tr className="border-b border-orange-500/20">
                      <td className="p-4 text-gray-300 font-semibold">⏱️ Timeline</td>
                      {selectedProjectsData.map((project) => (
                        <td key={project.id} className="p-4 text-center text-gray-300">
                          {project.timeline}
                        </td>
                      ))}
                    </tr>
                    <tr className="border-b border-orange-500/20">
                      <td className="p-4 text-gray-300 font-semibold">🎯 Impact</td>
                      {selectedProjectsData.map((project) => (
                        <td key={project.id} className="p-4 text-center text-orange-300 font-semibold">
                          {project.impact}
                        </td>
                      ))}
                    </tr>
                    <tr className="border-b border-orange-500/20">
                      <td className="p-4 text-gray-300 font-semibold">⚡ Performance Score</td>
                      {selectedProjectsData.map((project) => (
                        <td key={project.id} className="p-4 text-center">
                          <div className="flex items-center justify-center">
                            <span className="text-2xl font-bold text-orange-400">{project.metrics.performance}</span>
                            <span className="text-gray-400 ml-1">/100</span>
                          </div>
                        </td>
                      ))}
                    </tr>
                    <tr className="border-b border-orange-500/20">
                      <td className="p-4 text-gray-300 font-semibold">👥 Users</td>
                      {selectedProjectsData.map((project) => (
                        <td key={project.id} className="p-4 text-center text-gray-300">
                          {project.metrics.users.toLocaleString()}+
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="p-4 text-gray-300 font-semibold">😊 Satisfaction</td>
                      {selectedProjectsData.map((project) => (
                        <td key={project.id} className="p-4 text-center">
                          <div className="flex items-center justify-center">
                            <span className="text-2xl font-bold text-green-400">{project.metrics.satisfaction}</span>
                            <span className="text-gray-400 ml-1">%</span>
                          </div>
                        </td>
                      ))}
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {selectedProjectsData.length === 0 && (
            <div className="portfolio-card text-center py-12">
              <div className="text-6xl mb-4">🎯</div>
              <p className="text-xl text-gray-300">Select projects above to start comparing!</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProjectComparisonTool;

