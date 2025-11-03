import React from 'react';

const LoadingSpinner: React.FC = () => {
  return (
    <div className="fixed inset-0 bg-gradient-to-br from-gray-900 via-orange-900 to-black flex items-center justify-center z-50">
      <div className="text-center">
        <div className="relative mb-4">
          {/* Outer rotating ring */}
          <div className="w-20 h-20 border-4 border-orange-500/30 border-t-orange-500 rounded-full animate-spin"></div>
          {/* Inner rotating ring */}
          <div className="absolute top-2 left-2 w-16 h-16 border-4 border-purple-500/30 border-t-purple-500 rounded-full animate-spin" style={{ animationDirection: 'reverse', animationDuration: '0.8s' }}></div>
          {/* Center dot */}
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-3 h-3 bg-gradient-to-r from-orange-400 to-purple-400 rounded-full animate-pulse"></div>
        </div>
        <div className="mt-6">
          <div className="text-4xl mb-3 animate-bounce">🎃</div>
          <h3 className="text-xl font-bold text-gradient mb-2">Raminder Jangao</h3>
          <p className="text-orange-200">Loading Portfolio... 🧙‍♂️</p>
        </div>
      </div>
    </div>
  );
};

export default LoadingSpinner;
