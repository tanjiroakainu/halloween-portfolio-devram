import React, { useState, useEffect } from 'react';

interface Question {
  id: number;
  question: string;
  options: string[];
  correct: number;
  explanation: string;
}

interface SkillAssessmentQuizProps {
  onNavigate?: (page: string) => void;
}

const SkillAssessmentQuiz: React.FC<SkillAssessmentQuizProps> = ({ onNavigate }) => {
  const [isVisible, setIsVisible] = useState(false);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [showResult, setShowResult] = useState(false);
  const [answered, setAnswered] = useState(false);

  const questions: Question[] = [
    {
      id: 1,
      question: 'What is the primary purpose of React hooks?',
      options: [
        'To style components',
        'To manage state and side effects in functional components',
        'To create routes',
        'To handle API calls'
      ],
      correct: 1,
      explanation: 'React hooks allow you to use state and other React features in functional components without writing a class.'
    },
    {
      id: 2,
      question: 'Which method is used to update state in React?',
      options: [
        'this.updateState()',
        'this.setState()',
        'useState() hook setter function',
        'updateState()'
      ],
      correct: 2,
      explanation: 'In functional components, you use the setter function from useState() hook to update state.'
    },
    {
      id: 3,
      question: 'What does REST stand for?',
      options: [
        'React State Transfer',
        'Representational State Transfer',
        'Remote State Transfer',
        'Resource State Transfer'
      ],
      correct: 1,
      explanation: 'REST stands for Representational State Transfer, an architectural style for designing web services.'
    },
    {
      id: 4,
      question: 'What is the virtual DOM?',
      options: [
        'A real DOM element',
        'A JavaScript representation of the DOM',
        'A CSS framework',
        'A database'
      ],
      correct: 1,
      explanation: 'The virtual DOM is a JavaScript representation of the real DOM, allowing React to efficiently update the UI.'
    },
    {
      id: 5,
      question: 'Which is NOT a JavaScript data type?',
      options: [
        'String',
        'Boolean',
        'Float',
        'Object'
      ],
      correct: 2,
      explanation: 'Float is not a JavaScript data type. JavaScript has Number (which includes integers and floats), String, Boolean, Object, etc.'
    },
    {
      id: 6,
      question: 'What is TypeScript?',
      options: [
        'A CSS preprocessor',
        'JavaScript with static type checking',
        'A database',
        'A framework'
      ],
      correct: 1,
      explanation: 'TypeScript is a superset of JavaScript that adds static type definitions, providing better tooling and catching errors early.'
    },
    {
      id: 7,
      question: 'What does API stand for?',
      options: [
        'Application Programming Interface',
        'Advanced Programming Interface',
        'Application Protocol Interface',
        'Automated Programming Interface'
      ],
      correct: 0,
      explanation: 'API stands for Application Programming Interface, which defines how different software components should interact.'
    },
    {
      id: 8,
      question: 'What is the purpose of useEffect in React?',
      options: [
        'To create components',
        'To handle side effects and lifecycle events',
        'To style components',
        'To create routes'
      ],
      correct: 1,
      explanation: 'useEffect is used to perform side effects in functional components, similar to componentDidMount, componentDidUpdate, and componentWillUnmount combined.'
    }
  ];

  useEffect(() => {
    setIsVisible(true);
  }, []);

  const handleAnswer = (index: number) => {
    if (answered) return;
    
    setSelectedAnswer(index);
    setAnswered(true);
    
    if (index === questions[currentQuestion].correct) {
      setScore(score + 1);
    }
  };

  const handleNext = () => {
    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
      setSelectedAnswer(null);
      setAnswered(false);
    } else {
      setShowResult(true);
    }
  };

  const handleRestart = () => {
    setCurrentQuestion(0);
    setSelectedAnswer(null);
    setScore(0);
    setShowResult(false);
    setAnswered(false);
  };

  const getRecommendation = () => {
    const percentage = (score / questions.length) * 100;
    if (percentage >= 80) {
      return {
        level: 'Expert',
        message: '🎉 Amazing! You have excellent knowledge!',
        color: 'text-green-400',
        bg: 'bg-green-500/20'
      };
    } else if (percentage >= 60) {
      return {
        level: 'Intermediate',
        message: '👍 Good job! Keep learning!',
        color: 'text-orange-400',
        bg: 'bg-orange-500/20'
      };
    } else {
      return {
        level: 'Beginner',
        message: '📚 Keep practicing! You\'re on the right track!',
        color: 'text-purple-400',
        bg: 'bg-purple-500/20'
      };
    }
  };

  if (showResult) {
    const recommendation = getRecommendation();
    return (
      <div className={`min-h-screen bg-gradient-to-br from-gray-900 via-orange-900 to-black transition-all duration-1000 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
        <div className="pt-20 pb-12">
          <div className="responsive-container max-w-2xl mx-auto">
            <div className="portfolio-card text-center">
              <div className="text-6xl mb-6">🎯</div>
              <h2 className="text-3xl font-bold text-gradient mb-4">Quiz Complete!</h2>
              <div className={`${recommendation.bg} rounded-lg p-6 mb-6 border border-orange-500/30`}>
                <div className="text-4xl font-bold mb-2">
                  <span className={recommendation.color}>{score}</span>
                  <span className="text-gray-400">/{questions.length}</span>
                </div>
                <div className={`text-2xl font-bold ${recommendation.color} mb-2`}>
                  {recommendation.level}
                </div>
                <p className="text-lg text-gray-300">{recommendation.message}</p>
              </div>
              <div className="text-gray-300 mb-6">
                <p className="text-lg">You scored <span className="text-orange-400 font-bold">{Math.round((score / questions.length) * 100)}%</span></p>
              </div>
              <button
                onClick={handleRestart}
                className="portfolio-button"
              >
                🔄 Take Quiz Again
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const currentQ = questions[currentQuestion];
  const isCorrect = selectedAnswer === currentQ.correct;

  return (
    <div className={`min-h-screen bg-gradient-to-br from-gray-900 via-orange-900 to-black transition-all duration-1000 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
      <div className="pt-20 pb-12">
        <div className="responsive-container max-w-3xl mx-auto">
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
          <div className="text-center mb-8">
            <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold text-gradient mb-4">
              🎓 Skill Assessment Quiz 🎃
            </h1>
            <p className="text-lg sm:text-xl text-orange-200 px-4">
              Test your knowledge! Answer the questions below.
            </p>
          </div>

          {/* Progress */}
          <div className="portfolio-card mb-6">
            <div className="flex justify-between items-center mb-2">
              <span className="text-gray-300">Question {currentQuestion + 1} of {questions.length}</span>
              <span className="text-orange-400 font-bold">Score: {score}/{questions.length}</span>
            </div>
            <div className="w-full bg-gray-700 rounded-full h-3">
              <div
                className="bg-gradient-to-r from-orange-500 to-purple-500 h-3 rounded-full transition-all duration-300"
                style={{ width: `${((currentQuestion + 1) / questions.length) * 100}%` }}
              ></div>
            </div>
          </div>

          {/* Question Card */}
          <div className="portfolio-card mb-6">
            <h2 className="text-2xl font-bold text-white mb-6">{currentQ.question}</h2>
            
            <div className="space-y-3">
              {currentQ.options.map((option, index) => {
                let buttonClass = 'w-full text-left p-4 rounded-lg transition-all ';
                
                if (answered) {
                  if (index === currentQ.correct) {
                    buttonClass += 'bg-green-500/20 text-green-300 border-2 border-green-500';
                  } else if (index === selectedAnswer && index !== currentQ.correct) {
                    buttonClass += 'bg-red-500/20 text-red-300 border-2 border-red-500';
                  } else {
                    buttonClass += 'bg-gray-700/50 text-gray-400';
                  }
                } else {
                  buttonClass += 'bg-gray-700/50 text-gray-300 hover:bg-orange-600/20 hover:text-white hover:border-orange-500 border-2 border-transparent cursor-pointer';
                }

                return (
                  <button
                    key={index}
                    onClick={() => handleAnswer(index)}
                    disabled={answered}
                    className={buttonClass}
                  >
                    <span className="font-semibold mr-2">{String.fromCharCode(65 + index)}.</span>
                    {option}
                  </button>
                );
              })}
            </div>

            {answered && (
              <div className={`mt-6 p-4 rounded-lg ${isCorrect ? 'bg-green-500/10 border border-green-500/30' : 'bg-red-500/10 border border-red-500/30'}`}>
                <p className={`font-bold mb-2 ${isCorrect ? 'text-green-300' : 'text-red-300'}`}>
                  {isCorrect ? '✅ Correct!' : '❌ Incorrect'}
                </p>
                <p className="text-gray-300 text-sm">{currentQ.explanation}</p>
              </div>
            )}

            {answered && (
              <button
                onClick={handleNext}
                className="w-full mt-6 portfolio-button"
              >
                {currentQuestion < questions.length - 1 ? 'Next Question →' : 'View Results →'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SkillAssessmentQuiz;

