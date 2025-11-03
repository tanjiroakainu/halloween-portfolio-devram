import React, { useState, useEffect } from 'react';

interface PhotoRotatorProps {
  photos: string[];
  interval?: number;
  className?: string;
}

const PhotoRotator: React.FC<PhotoRotatorProps> = ({ 
  photos, 
  interval = 3000, 
  className = "" 
}) => {
  const [currentPhotoIndex, setCurrentPhotoIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentPhotoIndex((prevIndex) => 
        (prevIndex + 1) % photos.length
      );
    }, interval);

    return () => clearInterval(timer);
  }, [photos.length, interval]);

  return (
    <div className={`relative overflow-hidden rounded-xl border-2 border-orange-500/30 shadow-xl ${className}`}>
      <div className="relative w-full h-full">
        {photos.map((photo, index) => (
          <img
            key={index}
            src={photo}
            alt={`Game Collection ${index + 1}`}
            className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-1000 ${
              index === currentPhotoIndex ? 'opacity-100' : 'opacity-0'
            }`}
            onError={(e) => {
              // Fallback to a colored placeholder if image fails to load
              const target = e.target as HTMLImageElement;
              target.style.display = 'none';
              const parent = target.parentElement;
              if (parent) {
                const gameCategories = [
                  { icon: '⚡', title: 'Action Games', desc: 'Fast-paced adventures' },
                  { icon: '🧩', title: 'Puzzle Games', desc: 'Brain-teasing challenges' },
                  { icon: '♟️', title: 'Strategy Games', desc: 'Tactical gameplay' },
                  { icon: '🎮', title: 'Game Development', desc: 'Code & creativity' }
                ];
                const category = gameCategories[index] || gameCategories[0];
                parent.innerHTML = `
                  <div class="absolute inset-0 w-full h-full flex items-center justify-center bg-gradient-to-br from-gray-900/80 via-orange-900/80 to-black/80 text-white text-center p-4">
                    <div class="transform hover:scale-105 transition-transform duration-300">
                      <div class="text-6xl mb-4 animate-pulse">${category.icon}</div>
                      <div class="text-lg font-bold mb-2">${category.title}</div>
                      <div class="text-sm opacity-90 mb-3">${category.desc}</div>
                      <div class="text-xs opacity-75 border border-orange-500/30 rounded-lg px-3 py-1 bg-orange-900/20">
                        Add your ${category.title.toLowerCase()} image here
                      </div>
                    </div>
                  </div>
                `;
              }
            }}
          />
        ))}
      </div>
      {/* Photo indicator dots */}
      <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex space-x-2">
        {photos.map((_, index) => (
          <div
            key={index}
            className={`w-2 h-2 rounded-full transition-all duration-300 ${
              index === currentPhotoIndex 
                ? 'bg-orange-400 scale-125' 
                : 'bg-white/50'
            }`}
          />
        ))}
      </div>
    </div>
  );
};

export default PhotoRotator;
