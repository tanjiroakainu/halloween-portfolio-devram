import React from 'react';
import PhotoRotator from './PhotoRotator';

const AboutPage: React.FC = () => {
  const aboutPhotos = [
    '/images/about/1.jpg',
    '/images/about/2.jpg',
    '/images/about/3.jpg',
    '/images/about/4.jpg'
  ];
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-orange-900 to-black relative">
      {/* Hero Section */}
      <div className="hero-gradient py-20">
        <div className="responsive-container text-center">
          <div className="flex flex-col lg:flex-row items-center justify-center gap-8 lg:gap-12 mb-8 lg:mb-12">
            <div className="flex-1 order-2 lg:order-1">
              <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold mb-4 lg:mb-6">
                <span className="text-gradient">About Raminder Jangao</span>
              </h1>
              <p className="text-lg sm:text-xl lg:text-2xl text-orange-200 max-w-3xl mx-auto px-4 lg:px-0">
                🧙‍♂️ Full Stack Web & App Developer | Digital Innovation Specialist 🎃
              </p>
            </div>
            <div className="flex-shrink-0 order-1 lg:order-2 mb-6 lg:mb-0">
              <PhotoRotator 
                photos={aboutPhotos} 
                interval={3000}
                className="w-48 h-48 sm:w-56 sm:h-56 md:w-64 md:h-64 lg:w-72 lg:h-72 xl:w-80 xl:h-80 mx-auto"
              />
            </div>
          </div>
        </div>
      </div>

      {/* About Content */}
      <div className="py-12 sm:py-16 lg:py-20">
        <div className="responsive-container">
          <div className="max-w-4xl mx-auto">
            <div className="portfolio-card mb-8 sm:mb-12">
              <h2 className="text-2xl sm:text-3xl font-bold text-gradient mb-4 sm:mb-6">🎃 My Story 👻</h2>
              <p className="text-base sm:text-lg text-gray-200 mb-4 sm:mb-6">
                👋 I'm Raminder Jangao, a passionate full-stack developer with expertise in creating 
                exceptional digital experiences. With a deep understanding of modern web technologies 
                and mobile development, I specialize in building scalable, efficient, and user-friendly 
                applications that bring ideas to life.
              </p>
              <p className="text-base sm:text-lg text-gray-200 mb-4 sm:mb-6">
                🚀 My journey in development spans across multiple platforms and technologies, from 
                traditional web applications to cutting-edge mobile apps. I believe in delivering 
                solutions that not only meet requirements but exceed expectations through innovative 
                design and robust architecture. Every line of code is crafted with precision and purpose.
              </p>
              <p className="text-base sm:text-lg text-gray-200 mb-4 sm:mb-6">
                🔧 As a full-stack developer, I bridge the gap between frontend and backend technologies, 
                ensuring seamless integration and optimal performance. My comprehensive approach covers 
                everything from user interface design to server architecture, database optimization, 
                and deployment strategies. I'm committed to staying at the forefront of technology trends.
              </p>
              <p className="text-base sm:text-lg text-gray-200 mb-4 sm:mb-6">
                🎯 With years of experience in the industry, I've worked on diverse projects ranging from 
                small business websites to large-scale enterprise applications. My expertise extends to 
                cloud computing, DevOps practices, and modern development methodologies that ensure 
                high-quality deliverables.
              </p>
              <p className="text-base sm:text-lg text-gray-200">
                ✨ Every project is an opportunity to learn, grow, and create something meaningful 
                that makes a difference in people's lives. I'm dedicated to continuous learning and 
                pushing the boundaries of what's possible with technology.
              </p>
            </div>

            <div className="portfolio-card mb-8 sm:mb-12">
              <h2 className="text-2xl sm:text-3xl font-bold text-gradient mb-4 sm:mb-6">🎓 Education & Certifications</h2>
              <div className="space-y-4">
                <div className="border-l-4 border-orange-500 pl-4">
                  <h3 className="text-xl font-bold text-white mb-2">Bachelor's Degree in Computer Science</h3>
                  <p className="text-gray-300 mb-1">Major: Software Engineering & Web Development</p>
                  <p className="text-sm text-gray-400">Focused on full-stack development, algorithms, and system design</p>
                </div>
                <div className="border-l-4 border-orange-500 pl-4">
                  <h3 className="text-xl font-bold text-white mb-2">Continuous Learning</h3>
                  <p className="text-gray-300">Regularly participating in online courses, tech conferences, and hackathons to stay updated with the latest technologies and best practices in software development.</p>
                </div>
              </div>
            </div>

            <div className="portfolio-card mb-8 sm:mb-12">
              <h2 className="text-2xl sm:text-3xl font-bold text-gradient mb-4 sm:mb-6">💼 Professional Experience</h2>
              <div className="space-y-6">
                <div className="border-l-4 border-orange-500 pl-4">
                  <h3 className="text-xl font-bold text-white mb-2">Full Stack Developer (Freelance & Contract)</h3>
                  <p className="text-orange-300 mb-2">Multiple Projects | Ongoing</p>
                  <ul className="text-gray-300 space-y-2">
                    <li>• Developed and deployed 20+ full-stack applications across various industries</li>
                    <li>• Built scalable web applications using React, Vue.js, and modern frontend frameworks</li>
                    <li>• Created robust backend systems using Python (Flask/Django), PHP (Laravel), and Node.js</li>
                    <li>• Designed and implemented databases (MySQL, MongoDB, SQLite) with optimized queries</li>
                    <li>• Collaborated with clients to understand requirements and deliver custom solutions</li>
                    <li>• Implemented responsive designs ensuring cross-device compatibility</li>
                  </ul>
                </div>
                <div className="border-l-4 border-purple-500 pl-4">
                  <h3 className="text-xl font-bold text-white mb-2">Mobile App Developer</h3>
                  <p className="text-purple-300 mb-2">Cross-Platform Development | Ongoing</p>
                  <ul className="text-gray-300 space-y-2">
                    <li>• Developed native and cross-platform mobile applications using React Native and Flutter</li>
                    <li>• Built Android APK applications with Kotlin and Java</li>
                    <li>• Created iOS applications using Swift and React Native</li>
                    <li>• Integrated third-party APIs and services (Firebase, Supabase, REST APIs)</li>
                    <li>• Optimized app performance and user experience across different devices</li>
                  </ul>
                </div>
                <div className="border-l-4 border-orange-500 pl-4">
                  <h3 className="text-xl font-bold text-white mb-2">Project Highlights</h3>
                  <ul className="text-gray-300 space-y-2">
                    <li>• E-commerce platforms with payment gateway integration</li>
                    <li>• Real-time chat applications with WebSocket connections</li>
                    <li>• Inventory management systems with advanced reporting</li>
                    <li>• Social media platforms with user authentication and content management</li>
                    <li>• Business management tools with analytics dashboards</li>
                  </ul>
                </div>
              </div>
            </div>

            <div className="portfolio-card mb-8 sm:mb-12">
              <h2 className="text-2xl sm:text-3xl font-bold text-gradient mb-4 sm:mb-6">🏆 Key Achievements</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-purple-600/10 border border-purple-500/30 rounded-lg p-4">
                  <h3 className="text-lg font-bold text-purple-300 mb-2">🚀 Technical Excellence</h3>
                  <ul className="text-gray-300 text-sm space-y-1">
                    <li>• Optimized app performance by 40%+</li>
                    <li>• Reduced load times by 60%</li>
                    <li>• Implemented scalable architectures</li>
                  </ul>
                </div>
                <div className="bg-orange-600/10 border border-orange-500/30 rounded-lg p-4">
                  <h3 className="text-lg font-bold text-orange-300 mb-2">💡 Innovation</h3>
                  <ul className="text-gray-300 text-sm space-y-1">
                    <li>• Built custom solutions for unique challenges</li>
                    <li>• Integrated cutting-edge technologies</li>
                    <li>• Created reusable component libraries</li>
                  </ul>
                </div>
                <div className="bg-purple-600/10 border border-purple-500/30 rounded-lg p-4">
                  <h3 className="text-lg font-bold text-purple-300 mb-2">🤝 Collaboration</h3>
                  <ul className="text-gray-300 text-sm space-y-1">
                    <li>• Worked with international clients</li>
                    <li>• Managed multiple projects simultaneously</li>
                    <li>• Delivered on-time and on-budget</li>
                  </ul>
                </div>
              </div>
            </div>

            <div className="portfolio-card mb-8 sm:mb-12">
              <h2 className="text-2xl sm:text-3xl font-bold text-gradient mb-4 sm:mb-6">Full Stack Development Philosophy</h2>
              <p className="text-base sm:text-lg text-gray-200 mb-4 sm:mb-6">
                <strong className="text-orange-300">End-to-End Solutions:</strong> I don't just build features; I architect complete systems. 
                From the initial concept to final deployment, I ensure every component works harmoniously 
                together, creating robust and maintainable applications.
              </p>
              <p className="text-base sm:text-lg text-gray-200 mb-4 sm:mb-6">
                <strong className="text-orange-300">Technology Agnostic Approach:</strong> While I have deep expertise in specific technologies, 
                I believe in choosing the right tool for the job. Whether it's React for dynamic UIs, 
                Node.js for real-time applications, or Python for data processing, I select technologies 
                that best serve the project's goals.
              </p>
              <p className="text-base sm:text-lg text-gray-200 mb-4 sm:mb-6">
                <strong className="text-orange-300">Performance First:</strong> Every application I build is optimized for speed, scalability, 
                and user experience. I implement best practices for code splitting, lazy loading, 
                caching strategies, and database optimization to ensure lightning-fast performance.
              </p>
              <p className="text-base sm:text-lg text-gray-200 mb-4 sm:mb-6">
                <strong className="text-orange-300">Security & Reliability:</strong> Security isn't an afterthought—it's built into every layer 
                of the application. From input validation and authentication to data encryption and 
                secure APIs, I implement comprehensive security measures to protect user data and 
                business logic.
              </p>
              <p className="text-base sm:text-lg text-gray-200">
                <strong className="text-orange-300">Continuous Learning:</strong> The tech landscape evolves rapidly, and I stay ahead by constantly 
                learning new technologies, frameworks, and best practices. This commitment to growth 
                ensures that every project benefits from the latest innovations and industry standards.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8 mb-8 sm:mb-12">
              <div className="portfolio-card">
                <h3 className="text-xl sm:text-2xl font-bold text-gradient mb-4">Frontend Expertise</h3>
                <ul className="space-y-3 text-gray-200">
                  <li className="flex items-center">
                    <span className="text-orange-400 mr-3">⚡</span>
                    <span className="text-sm sm:text-base">React & Vue.js Development</span>
                  </li>
                  <li className="flex items-center">
                    <span className="text-orange-400 mr-3">⚡</span>
                    <span className="text-sm sm:text-base">TypeScript & JavaScript</span>
                  </li>
                  <li className="flex items-center">
                    <span className="text-orange-400 mr-3">⚡</span>
                    <span className="text-sm sm:text-base">Tailwind CSS & Bootstrap</span>
                  </li>
                  <li className="flex items-center">
                    <span className="text-orange-400 mr-3">⚡</span>
                    <span className="text-sm sm:text-base">Responsive Design</span>
                  </li>
                  <li className="flex items-center">
                    <span className="text-orange-400 mr-3">⚡</span>
                    <span className="text-sm sm:text-base">UI/UX Implementation</span>
                  </li>
                </ul>
              </div>

              <div className="portfolio-card">
                <h3 className="text-xl sm:text-2xl font-bold text-gradient mb-4">Backend & Database</h3>
                <ul className="space-y-3 text-gray-200">
                  <li className="flex items-center">
                    <span className="text-purple-400 mr-3">🔥</span>
                    <span className="text-sm sm:text-base">Python (Flask, Django)</span>
                  </li>
                  <li className="flex items-center">
                    <span className="text-purple-400 mr-3">🔥</span>
                    <span className="text-sm sm:text-base">PHP (Laravel, Native)</span>
                  </li>
                  <li className="flex items-center">
                    <span className="text-purple-400 mr-3">🔥</span>
                    <span className="text-sm sm:text-base">Node.js & Express</span>
                  </li>
                  <li className="flex items-center">
                    <span className="text-purple-400 mr-3">🔥</span>
                    <span className="text-sm sm:text-base">MySQL & MongoDB</span>
                  </li>
                  <li className="flex items-center">
                    <span className="text-purple-400 mr-3">🔥</span>
                    <span className="text-sm sm:text-base">Firebase & Supabase</span>
                  </li>
                </ul>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8 mb-8 sm:mb-12">
              <div className="portfolio-card">
                <h3 className="text-xl sm:text-2xl font-bold text-gradient mb-4">Mobile Development</h3>
                <ul className="space-y-3 text-gray-200">
                  <li className="flex items-center">
                    <span className="text-orange-400 mr-3">📱</span>
                    <span className="text-sm sm:text-base">React Native</span>
                  </li>
                  <li className="flex items-center">
                    <span className="text-orange-400 mr-3">📱</span>
                    <span className="text-sm sm:text-base">Flutter & Dart</span>
                  </li>
                  <li className="flex items-center">
                    <span className="text-orange-400 mr-3">📱</span>
                    <span className="text-sm sm:text-base">Java & Kotlin</span>
                  </li>
                  <li className="flex items-center">
                    <span className="text-orange-400 mr-3">📱</span>
                    <span className="text-sm sm:text-base">Swift (iOS)</span>
                  </li>
                  <li className="flex items-center">
                    <span className="text-orange-400 mr-3">📱</span>
                    <span className="text-sm sm:text-base">APK Development</span>
                  </li>
                </ul>
              </div>

              <div className="portfolio-card">
                <h3 className="text-xl sm:text-2xl font-bold text-gradient mb-4">DevOps & Tools</h3>
                <ul className="space-y-3 text-gray-200">
                  <li className="flex items-center">
                    <span className="text-purple-400 mr-3">🚀</span>
                    <span className="text-sm sm:text-base">Docker & Kubernetes</span>
                  </li>
                  <li className="flex items-center">
                    <span className="text-purple-400 mr-3">🚀</span>
                    <span className="text-sm sm:text-base">Git Version Control</span>
                  </li>
                  <li className="flex items-center">
                    <span className="text-purple-400 mr-3">🚀</span>
                    <span className="text-sm sm:text-base">Cloud Deployment</span>
                  </li>
                  <li className="flex items-center">
                    <span className="text-purple-400 mr-3">🚀</span>
                    <span className="text-sm sm:text-base">CI/CD Pipelines</span>
                  </li>
                  <li className="flex items-center">
                    <span className="text-purple-400 mr-3">🚀</span>
                    <span className="text-sm sm:text-base">Performance Optimization</span>
                  </li>
                </ul>
              </div>
            </div>

            <div className="portfolio-card mb-8 sm:mb-12">
              <h3 className="text-2xl sm:text-3xl font-bold text-gradient mb-4 sm:mb-6">My Approach</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
                <div className="text-center">
                  <div className="text-3xl sm:text-4xl mb-3 sm:mb-4">🎯</div>
                  <h4 className="text-lg sm:text-xl font-bold text-white mb-2">Precision</h4>
                  <p className="text-gray-300 text-sm sm:text-base">
                    Every line of code is written with purpose and precision, ensuring optimal performance and maintainability.
                  </p>
                </div>
                <div className="text-center">
                  <div className="text-3xl sm:text-4xl mb-3 sm:mb-4">🔄</div>
                  <h4 className="text-lg sm:text-xl font-bold text-white mb-2">Iteration</h4>
                  <p className="text-gray-300 text-sm sm:text-base">
                    Continuous improvement through iterative development, refining solutions until they're perfect.
                  </p>
                </div>
                <div className="text-center">
                  <div className="text-3xl sm:text-4xl mb-3 sm:mb-4">🚀</div>
                  <h4 className="text-lg sm:text-xl font-bold text-white mb-2">Innovation</h4>
                  <p className="text-gray-300 text-sm sm:text-base">
                    Embracing cutting-edge technologies and innovative approaches to solve complex problems.
                  </p>
                </div>
              </div>
            </div>

            <div className="text-center">
              <h3 className="text-xl sm:text-2xl font-bold text-gradient mb-4 sm:mb-6">Ready to Work Together?</h3>
              <p className="text-base sm:text-lg text-gray-200 mb-6 sm:mb-8">
                Let's discuss your project and create something amazing together.
              </p>
              <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center">
                <button className="portfolio-button text-sm sm:text-base py-2 sm:py-3 px-4 sm:px-6">
                  Start a Project
                </button>
                <button className="portfolio-button-secondary text-sm sm:text-base py-2 sm:py-3 px-4 sm:px-6">
                  View My Work
                </button>
              </div>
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

export default AboutPage;
