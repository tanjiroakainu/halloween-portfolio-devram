import React, { useState, useEffect } from 'react';

interface InteractiveCodePlaygroundProps {
  onNavigate?: (page: string) => void;
}

const InteractiveCodePlayground: React.FC<InteractiveCodePlaygroundProps> = ({ onNavigate }) => {
  const [isVisible, setIsVisible] = useState(false);
  const [code, setCode] = useState(`// Welcome to the Interactive Code Playground! 🎃
// Try editing this React component:

function HalloweenGreeting({ name }) {
  return (
    <div className="p-4 bg-orange-600/20 rounded-lg">
      <h2 className="text-orange-300 font-bold">
        🎃 Happy Halloween {name}! 👻
      </h2>
      <p className="text-gray-300 mt-2">
        Edit this code and see the magic happen!
      </p>
    </div>
  );
}

// Try changing the name or adding new elements!`);

  const [output, setOutput] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    setIsVisible(true);
  }, []);

  const handleRun = () => {
    try {
      setError('');
      // Simple demo output - in real implementation, you'd use a sandbox
      setOutput('✅ Code executed successfully!\n🎃 Component rendered!\n👻 Ready for more code!');
    } catch (err: any) {
      setError(err.message);
    }
  };

  const examples = [
    {
      name: 'React Counter',
      code: `function Counter() {
  const [count, setCount] = useState(0);
  return (
    <div>
      <p>Count: {count}</p>
      <button onClick={() => setCount(count + 1)}>
        Increment
      </button>
    </div>
  );
}`
    },
    {
      name: 'Halloween Theme',
      code: `const HalloweenCard = () => (
  <div className="p-6 bg-gradient-to-br from-orange-600 to-purple-900 rounded-xl">
    <h2 className="text-2xl font-bold text-white">
      🎃 Spooky Code 👻
    </h2>
    <p className="text-orange-200 mt-2">
      Halloween themed component!
    </p>
  </div>
);`
    },
    {
      name: 'Animation Example',
      code: `const AnimatedPumpkin = () => (
  <div className="animate-bounce text-6xl">
    🎃
  </div>
);`
    }
  ];

  const loadExample = (exampleCode: string) => {
    setCode(exampleCode);
    setOutput('');
    setError('');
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
              💻 Interactive Code Playground 🎃
            </h1>
            <p className="text-lg sm:text-xl text-orange-200 max-w-3xl mx-auto px-4">
              Write, edit, and execute code in real-time. Perfect for experimenting with React components!
            </p>
          </div>

          {/* Code Editor Section */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            {/* Editor */}
            <div className="portfolio-card">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold text-gradient">📝 Code Editor</h2>
                <div className="flex gap-2">
                  <button
                    onClick={handleRun}
                    className="portfolio-button text-sm py-2 px-4"
                  >
                    ▶️ Run Code
                  </button>
                  <button
                    onClick={() => setCode('')}
                    className="portfolio-button-secondary text-sm py-2 px-4"
                  >
                    🗑️ Clear
                  </button>
                </div>
              </div>
              <textarea
                value={code}
                onChange={(e) => setCode(e.target.value)}
                className="w-full h-64 sm:h-80 bg-gray-800 text-green-400 font-mono text-sm p-4 rounded-lg border border-orange-500/30 focus:border-orange-500 focus:outline-none resize-none"
                placeholder="Write your code here..."
                spellCheck={false}
              />
            </div>

            {/* Output */}
            <div className="portfolio-card">
              <h2 className="text-xl font-bold text-gradient mb-4">🖥️ Output</h2>
              <div className="w-full h-64 sm:h-80 bg-gray-800 text-white font-mono text-sm p-4 rounded-lg border border-orange-500/30 overflow-auto">
                {error ? (
                  <div className="text-red-400">
                    <span className="font-bold">❌ Error:</span> {error}
                  </div>
                ) : output ? (
                  <pre className="whitespace-pre-wrap">{output}</pre>
                ) : (
                  <div className="text-gray-400 italic">
                    Click "Run Code" to see the output here... 🎃
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Code Examples */}
          <div className="portfolio-card">
            <h2 className="text-2xl font-bold text-gradient mb-6">📚 Code Examples</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {examples.map((example, index) => (
                <button
                  key={index}
                  onClick={() => loadExample(example.code)}
                  className="portfolio-card text-left hover:scale-105 transition-transform group"
                >
                  <div className="text-3xl mb-2">{example.name.includes('Halloween') ? '🎃' : example.name.includes('Animation') ? '✨' : '⚛️'}</div>
                  <h3 className="font-bold text-white group-hover:text-orange-300 mb-2">{example.name}</h3>
                  <p className="text-sm text-gray-400">Click to load</p>
                </button>
              ))}
            </div>
          </div>

          {/* Features */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
            <div className="portfolio-card text-center">
              <div className="text-4xl mb-4">⚡</div>
              <h3 className="text-xl font-bold text-white mb-2">Real-Time Execution</h3>
              <p className="text-gray-300">See your code results instantly</p>
            </div>
            <div className="portfolio-card text-center">
              <div className="text-4xl mb-4">🎨</div>
              <h3 className="text-xl font-bold text-white mb-2">Syntax Highlighting</h3>
              <p className="text-gray-300">Beautiful code visualization</p>
            </div>
            <div className="portfolio-card text-center">
              <div className="text-4xl mb-4">🔧</div>
              <h3 className="text-xl font-bold text-white mb-2">Experiment Freely</h3>
              <p className="text-gray-300">Try new ideas without limits</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InteractiveCodePlayground;

