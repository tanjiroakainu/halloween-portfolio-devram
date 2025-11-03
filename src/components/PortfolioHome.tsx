import React from 'react';
import PhotoRotator from './PhotoRotator';

interface PortfolioHomeProps {
  onNavigate?: (page: string) => void;
}

const PortfolioHome: React.FC<PortfolioHomeProps> = ({ onNavigate }) => {
  const portfolioPhotos = [
    '/images/portfolio/1.jpg',
    '/images/portfolio/2.jpg',
    '/images/portfolio/3.jpg',
    '/images/portfolio/4.jpg'
  ];
  const projects = [
    {
      title: "Tales Web",
      description: "Interactive storytelling platform",
      url: "https://tales-web-wpjg.vercel.app/",
      category: "Web App"
    },
    {
      title: "Raminder Services",
      description: "Professional services platform",
      url: "https://raminder-services.vercel.app/about",
      category: "Business"
    },
    {
      title: "Personal Portfolio",
      description: "Main portfolio website",
      url: "https://raminderjangao.vercel.app",
      category: "Portfolio"
    },
    {
      title: "Galaxy Nutrition System",
      description: "Nutrition tracking application",
      url: "https://galaxy-nutrition-system.vercel.app/",
      category: "Health"
    },
    {
      title: "Vue Customer Portal",
      description: "Customer management system",
      url: "https://vue-dev-ram.vercel.app/customer",
      category: "CRM"
    },
    {
      title: "React House Weld",
      description: "Construction management app",
      url: "https://react-house-weld.vercel.app/",
      category: "Construction"
    },
    {
      title: "3D Interactive App",
      description: "3D visualization platform",
      url: "https://3-dasdasdasd.vercel.app/",
      category: "3D"
    },
    {
      title: "Dev Ram Platform",
      description: "Development showcase",
      url: "https://devram2.vercel.app/",
      category: "Development"
    },
    {
      title: "Resort Management",
      description: "Hotel and resort management system",
      url: "https://resort-management-react-iota.vercel.app/",
      category: "Hospitality"
    },
    {
      title: "Quick Find",
      description: "Search and discovery platform",
      url: "https://quick-find1234.vercel.app/login",
      category: "Search"
    },
    {
      title: "Flappy Bird Game",
      description: "Classic arcade game remake",
      url: "https://flappy-bird-xz7z.vercel.app/",
      category: "Game"
    },
    {
      title: "Car Mock Up",
      description: "Automotive showcase platform",
      url: "https://car-mock-up.vercel.app/",
      category: "Automotive"
    },
    {
      title: "Button Vert",
      description: "UI component showcase",
      url: "https://button-vert.vercel.app/",
      category: "UI/UX"
    },
    {
      title: "Dev Ram 9",
      description: "Development portfolio",
      url: "https://dev-ram9.vercel.app/",
      category: "Portfolio"
    },
    {
      title: "E-commerce Platform",
      description: "Online shopping system",
      url: "https://ecomerse123.vercel.app/about",
      category: "E-commerce"
    },
    {
      title: "Coffee Shop",
      description: "Coffee shop management",
      url: "https://coffee-gray-seven.vercel.app/about",
      category: "Food & Beverage"
    },
    {
      title: "Sweet Treats Shop",
      description: "Confectionery e-commerce",
      url: "https://sweet-treats-shop-react.vercel.app/",
      category: "E-commerce"
    },
    {
      title: "Horror Forum System",
      description: "Community forum platform",
      url: "https://horror-furom-system-react.vercel.app/developer",
      category: "Community"
    },
    {
      title: "Coffee Dev Platform",
      description: "Coffee development showcase",
      url: "https://coffe-dev-raminders-projects-ca108c11.vercel.app/",
      category: "Development"
    },
    {
      title: "Inventory Management",
      description: "Stock management system",
      url: "https://inventory-nine-lilac.vercel.app/about",
      category: "Inventory"
    },
    {
      title: "Mock Up Project",
      description: "Design showcase platform",
      url: "https://mock-up-project12345.vercel.app/developer",
      category: "Design"
    },
    {
      title: "Events Dev Platform",
      description: "Event management system",
      url: "https://eventsdev-ram2-b4l8.vercel.app/about",
      category: "Events"
    }
  ];

  const socialLinks = [
    {
      name: "Facebook Profile 1",
      url: "https://www.facebook.com/asuna.zoe.9",
      icon: "📘"
    },
    {
      name: "Facebook Profile 2", 
      url: "https://www.facebook.com/jangao2000",
      icon: "📘"
    },
    {
      name: "Facebook Profile 3",
      url: "https://www.facebook.com/asunezoe100", 
      icon: "📘"
    }
  ];

  const skills = [
    { name: "Docker & Kubernetes", icon: "🐳", category: "DevOps" },
    { name: "Python (Flask, Django)", icon: "🐍", category: "Backend" },
    { name: "React & Vue.js", icon: "⚛️", category: "Frontend" },
    { name: "PHP (Laravel, Native)", icon: "🐘", category: "Backend" },
    { name: "Angular Framework", icon: "🅰️", category: "Frontend" },
    { name: "React Native", icon: "📱", category: "Mobile" },
    { name: "TypeScript & JavaScript", icon: "📜", category: "Frontend" },
    { name: "JavaFX & Java", icon: "☕", category: "Desktop" },
    { name: "Next.js & Supabase", icon: "🚀", category: "Full Stack" },
    { name: "C# Development", icon: "🔷", category: "Desktop" },
    { name: "Flutter & Dart", icon: "🎯", category: "Mobile" },
    { name: "Firebase & Cloud", icon: "🔥", category: "Backend" },
    { name: "MySQL & MongoDB", icon: "🗄️", category: "Database" },
    { name: "Android APK", icon: "📲", category: "Mobile" },
    { name: "React Native Expo", icon: "📱", category: "Mobile" },
    { name: "SQLite Database", icon: "💾", category: "Database" },
    { name: "Kotlin & Swift", icon: "🍎", category: "Mobile" },
    { name: "Cloud Functions", icon: "☁️", category: "Backend" },
    { name: "Ruby, Perl, Lua", icon: "💎", category: "Scripting" },
    { name: "Git Version Control", icon: "🌿", category: "DevOps" },
    { name: "Tailwind CSS", icon: "🎨", category: "Frontend" },
    { name: "Bootstrap Framework", icon: "🎯", category: "Frontend" },
    { name: "Vanilla HTML & CSS", icon: "🌐", category: "Frontend" },
    { name: "Node.js & Express", icon: "🟢", category: "Backend" }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-orange-900 to-black relative">
      {/* Hero Section */}
      <div className="hero-gradient py-20">
        <div className="responsive-container text-center">
          <div className="flex flex-col lg:flex-row items-center justify-center gap-8 lg:gap-12 mb-8 lg:mb-12">
            <div className="flex-1 order-2 lg:order-1">
              <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl xl:text-7xl font-bold mb-4 lg:mb-6">
                <span className="text-gradient">Raminder Jangao</span>
              </h1>
              <h2 className="text-lg sm:text-xl md:text-2xl lg:text-3xl text-orange-200 mb-4 lg:mb-8">
                🧙‍♂️ Full Stack Web & App Developer 🎃
              </h2>
              <p className="text-base sm:text-lg lg:text-xl text-orange-100 max-w-3xl mx-auto mb-6 lg:mb-12 px-4 lg:px-0">
                🎃 Crafting spooktacular digital experiences with cutting-edge technologies! 👻
                From one-time builds to long-term capstone systems — frontend, backend, database, APIs — 
                unlimited refactoring until it's perfect. 🦇
              </p>
            </div>
            <div className="flex-shrink-0 order-1 lg:order-2 mb-6 lg:mb-0">
              <PhotoRotator 
                photos={portfolioPhotos} 
                interval={3000}
                className="w-48 h-48 sm:w-56 sm:h-56 md:w-64 md:h-64 lg:w-72 lg:h-72 xl:w-80 xl:h-80 mx-auto"
              />
            </div>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center px-4 lg:px-0">
            <button className="portfolio-button text-sm sm:text-base py-2 sm:py-3 px-4 sm:px-6">
              View My Work
            </button>
            <button className="portfolio-button-secondary text-sm sm:text-base py-2 sm:py-3 px-4 sm:px-6">
              Get In Touch
            </button>
          </div>
        </div>
      </div>

      {/* Skills Section */}
      <div className="py-12 sm:py-16 lg:py-20">
        <div className="responsive-container">
          <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold text-center mb-8 sm:mb-12 lg:mb-16">
            <span className="text-gradient">Programming Languages & Frameworks</span>
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {skills.map((skill, index) => (
              <div key={index} className="portfolio-card group hover:scale-105 transition-transform duration-300">
                <div className="flex items-center">
                  <span className="text-2xl sm:text-3xl mr-3 group-hover:animate-bounce">{skill.icon}</span>
                  <div className="flex-1">
                    <span className="text-white font-medium text-sm sm:text-base block">{skill.name}</span>
                    <span className="text-orange-300 text-xs sm:text-sm opacity-75">{skill.category}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Projects Section */}
      <div className="py-12 sm:py-16 lg:py-20 bg-gradient-to-br from-gray-900/50 to-orange-900/50">
        <div className="responsive-container">
          <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold text-center mb-8 sm:mb-12 lg:mb-16">
            <span className="text-gradient">Featured Projects</span>
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
            {projects.map((project, index) => (
              <div key={index} className="portfolio-card group">
                <div className="mb-4">
                  <span className="inline-block bg-orange-600/20 text-orange-300 px-2 py-1 sm:px-3 sm:py-1 rounded-full text-xs sm:text-sm font-medium mb-3">
                    {project.category}
                  </span>
                  <h3 className="text-lg sm:text-xl font-bold text-white mb-2 group-hover:text-orange-300 transition-colors">
                    {project.title}
                  </h3>
                  <p className="text-gray-300 mb-4 text-sm sm:text-base">
                    {project.description}
                  </p>
                </div>
                <a 
                  href={project.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="portfolio-button w-full text-center block text-sm sm:text-base py-2 sm:py-3"
                >
                  View Project
                </a>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Social Links Section */}
      <div className="py-12 sm:py-16 lg:py-20">
        <div className="responsive-container">
          <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold text-center mb-8 sm:mb-12 lg:mb-16">
            <span className="text-gradient">Connect With Me</span>
          </h2>
          <div className="flex flex-col sm:flex-row gap-4 sm:gap-6 justify-center">
            {socialLinks.map((social, index) => (
              <a
                key={index}
                href={social.url}
                target="_blank"
                rel="noopener noreferrer"
                className="portfolio-card text-center group"
              >
                <div className="text-3xl sm:text-4xl mb-3">{social.icon}</div>
                <h3 className="text-base sm:text-lg font-bold text-white group-hover:text-orange-300 transition-colors">
                  {social.name}
                </h3>
              </a>
            ))}
          </div>
        </div>
      </div>

      {/* Interactive Features Section */}
      <div className="py-12 sm:py-16 lg:py-20 bg-gradient-to-br from-gray-900/50 to-purple-900/50">
        <div className="responsive-container">
          <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold text-center mb-8 sm:mb-12">
            <span className="text-gradient">🎃 Interactive Features 👻</span>
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            <button
              onClick={() => onNavigate && onNavigate('codeplayground')}
              className="portfolio-card group hover:scale-105 transition-all duration-300 text-left"
            >
              <div className="text-4xl mb-3 group-hover:animate-bounce">💻</div>
              <h3 className="text-xl font-bold text-white mb-2 group-hover:text-orange-300">Interactive Code Playground</h3>
              <p className="text-gray-300 text-sm">Write, edit, and execute code in real-time. Perfect for experimenting!</p>
            </button>
            
            <button
              onClick={() => onNavigate && onNavigate('comparison')}
              className="portfolio-card group hover:scale-105 transition-all duration-300 text-left"
            >
              <div className="text-4xl mb-3 group-hover:animate-bounce">⚖️</div>
              <h3 className="text-xl font-bold text-white mb-2 group-hover:text-orange-300">Project Comparison Tool</h3>
              <p className="text-gray-300 text-sm">Compare up to 3 projects side-by-side with detailed metrics!</p>
            </button>

            <button
              onClick={() => onNavigate && onNavigate('problems')}
              className="portfolio-card group hover:scale-105 transition-all duration-300 text-left"
            >
              <div className="text-4xl mb-3 group-hover:animate-bounce">🧩</div>
              <h3 className="text-xl font-bold text-white mb-2 group-hover:text-orange-300">Problem-Solving Portfolio</h3>
              <p className="text-gray-300 text-sm">Real challenges I've solved. See detailed solutions and results!</p>
            </button>

            <button
              onClick={() => onNavigate && onNavigate('learning')}
              className="portfolio-card group hover:scale-105 transition-all duration-300 text-left"
            >
              <div className="text-4xl mb-3 group-hover:animate-bounce">🛣️</div>
              <h3 className="text-xl font-bold text-white mb-2 group-hover:text-orange-300">Technology Learning Path</h3>
              <p className="text-gray-300 text-sm">My journey through technologies and what's next on the horizon!</p>
            </button>

            <button
              onClick={() => onNavigate && onNavigate('quiz')}
              className="portfolio-card group hover:scale-105 transition-all duration-300 text-left"
            >
              <div className="text-4xl mb-3 group-hover:animate-bounce">🎓</div>
              <h3 className="text-xl font-bold text-white mb-2 group-hover:text-orange-300">Skill Assessment Quiz</h3>
              <p className="text-gray-300 text-sm">Test your knowledge! Answer questions and see how you score!</p>
            </button>

            <button
              onClick={() => onNavigate && onNavigate('philosophy')}
              className="portfolio-card group hover:scale-105 transition-all duration-300 text-left"
            >
              <div className="text-4xl mb-3 group-hover:animate-bounce">💭</div>
              <h3 className="text-xl font-bold text-white mb-2 group-hover:text-orange-300">Coding Philosophy</h3>
              <p className="text-gray-300 text-sm">The principles and values that guide my development approach!</p>
            </button>
          </div>
        </div>
      </div>

      {/* Commission Section */}
      <div className="py-12 sm:py-16 lg:py-20 bg-gradient-to-br from-purple-900/50 to-orange-900/50">
        <div className="responsive-container text-center">
          <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold mb-6 sm:mb-8">
            <span className="text-gradient">Accepting Commission</span>
          </h2>
          <div className="max-w-4xl mx-auto">
            <div className="portfolio-card mb-6 sm:mb-8">
              <p className="text-base sm:text-lg text-gray-200 mb-4 sm:mb-6">
                💻 From one-time builds to long-term capstone system — frontend, backend, database, APIs — 
                unlimited refactoring until it's perfect.
              </p>
              <p className="text-base sm:text-lg text-gray-200 mb-4 sm:mb-6">
                📩 Drop your price or project idea!
              </p>
              <p className="text-base sm:text-lg text-gray-200 mb-4 sm:mb-6">
                📌 Full transparency, flexible deals.
              </p>
              <p className="text-base sm:text-lg text-gray-200">
                📁 Proof of legitimacy.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center">
              <button className="portfolio-button text-sm sm:text-base py-2 sm:py-3 px-4 sm:px-6">
                Start a Project
              </button>
              <button className="portfolio-button-secondary text-sm sm:text-base py-2 sm:py-3 px-4 sm:px-6">
                View Portfolio
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="py-12 bg-gradient-to-r from-gray-900 to-orange-900">
        <div className="responsive-container text-center">
          <p className="text-orange-200 text-lg">
            © 2024 Raminder Jangao - Full Stack Developer 🎃
          </p>
          <p className="text-orange-300 mt-2">
            🧙‍♂️ Crafting spooktacular digital experiences with Halloween Magic & Pumpkin Power! 🦇👻
          </p>
        </div>
      </div>
    </div>
  );
};

export default PortfolioHome;
