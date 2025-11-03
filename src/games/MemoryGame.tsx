import React, { useState, useEffect, useCallback } from 'react';
import { GameProps } from '../types/Game';

interface Card {
  id: number;
  emoji: string;
  isFlipped: boolean;
  isMatched: boolean;
}

const EMOJIS = ['🐶', '🐱', '🐭', '🐹', '🐰', '🦊', '🐻', '🐼', '🐨', '🐯', '🦁', '🐮', '🐷', '🐸', '🐵', '🐔'];

const MemoryGame: React.FC<GameProps> = ({ onGameEnd, onScoreUpdate }) => {
  const [cards, setCards] = useState<Card[]>([]);
  const [flippedCards, setFlippedCards] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [matches, setMatches] = useState(0);
  const [gameComplete, setGameComplete] = useState(false);
  const [gameStarted, setGameStarted] = useState(false);

  const createCards = useCallback(() => {
    const cardPairs = EMOJIS.slice(0, 8); // Use 8 pairs for 4x4 grid
    const newCards: Card[] = [];
    
    cardPairs.forEach((emoji, index) => {
      newCards.push(
        { id: index * 2, emoji, isFlipped: false, isMatched: false },
        { id: index * 2 + 1, emoji, isFlipped: false, isMatched: false }
      );
    });
    
    // Shuffle cards
    return newCards.sort(() => Math.random() - 0.5);
  }, []);

  const resetGame = () => {
    setCards(createCards());
    setFlippedCards([]);
    setMoves(0);
    setMatches(0);
    setGameComplete(false);
    setGameStarted(false);
  };

  const startGame = () => {
    setGameStarted(true);
    setCards(createCards());
  };

  const handleCardClick = (cardId: number) => {
    if (!gameStarted || gameComplete) return;
    
    const card = cards.find(c => c.id === cardId);
    if (!card || card.isFlipped || card.isMatched) return;
    
    if (flippedCards.length >= 2) return;
    
    const newFlippedCards = [...flippedCards, cardId];
    setFlippedCards(newFlippedCards);
    
    setCards(prevCards =>
      prevCards.map(c =>
        c.id === cardId ? { ...c, isFlipped: true } : c
      )
    );
    
    if (newFlippedCards.length === 2) {
      setMoves(prev => prev + 1);
      
      setTimeout(() => {
        const [firstId, secondId] = newFlippedCards;
        const firstCard = cards.find(c => c.id === firstId);
        const secondCard = cards.find(c => c.id === secondId);
        
        if (firstCard && secondCard && firstCard.emoji === secondCard.emoji) {
          // Match found
          setCards(prevCards =>
            prevCards.map(c =>
              c.id === firstId || c.id === secondId
                ? { ...c, isMatched: true, isFlipped: false }
                : c
            )
          );
          
          const newMatches = matches + 1;
          setMatches(newMatches);
          
          // Calculate score based on moves and time
          const score = Math.max(0, 1000 - (moves + 1) * 10 + newMatches * 100);
          onScoreUpdate(score);
          
          if (newMatches === 8) {
            setGameComplete(true);
            onGameEnd(score);
          }
        } else {
          // No match, flip cards back
          setCards(prevCards =>
            prevCards.map(c =>
              c.id === firstId || c.id === secondId
                ? { ...c, isFlipped: false }
                : c
            )
          );
        }
        
        setFlippedCards([]);
      }, 1000);
    }
  };

  useEffect(() => {
    setCards(createCards());
    setFlippedCards([]);
    setMoves(0);
    setMatches(0);
    setGameComplete(false);
    setGameStarted(false);
  }, [createCards]);

  return (
    <div className="flex flex-col items-center space-y-6">
      <div className="text-center">
        <h3 className="text-2xl font-bold text-white mb-2">Memory Match</h3>
        <p className="text-gray-300 mb-4">
          {!gameStarted ? 'Click Start to begin!' : 'Find matching pairs of cards'}
        </p>
        <div className="flex space-x-6 text-center">
          <div className="score-display">
            <div className="text-sm text-gray-300">Moves</div>
            <div className="text-lg font-semibold">{moves}</div>
          </div>
          <div className="score-display">
            <div className="text-sm text-gray-300">Matches</div>
            <div className="text-lg font-semibold">{matches}/8</div>
          </div>
        </div>
      </div>

      <div className="relative">
        <div 
          className="bg-gray-900 border-2 border-white/30 rounded-lg p-4"
          style={{ 
            width: '320px',
            height: '320px',
            display: 'grid',
            gridTemplateColumns: 'repeat(4, 1fr)',
            gridTemplateRows: 'repeat(4, 1fr)',
            gap: '8px'
          }}
        >
          {cards.map(card => (
            <div
              key={card.id}
              className={`cursor-pointer rounded-lg border-2 transition-all duration-300 transform hover:scale-105 ${
                card.isMatched 
                  ? 'bg-green-500 border-green-400' 
                  : card.isFlipped 
                    ? 'bg-white border-white' 
                    : 'bg-game-primary border-blue-400 hover:bg-blue-600'
              }`}
              onClick={() => handleCardClick(card.id)}
              style={{ 
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '2rem'
              }}
            >
              {card.isFlipped || card.isMatched ? (
                <span className="text-3xl">{card.emoji}</span>
              ) : (
                <span className="text-white text-2xl">?</span>
              )}
            </div>
          ))}
        </div>

        {gameComplete && (
          <div className="absolute inset-0 bg-black/50 flex items-center justify-center rounded-lg">
            <div className="text-center text-white">
              <div className="text-4xl mb-2">🎉</div>
              <div className="text-xl font-bold">Congratulations!</div>
              <div className="text-sm text-gray-300">You completed the game!</div>
              <div className="text-sm text-gray-300 mt-2">Moves: {moves}</div>
            </div>
          </div>
        )}
      </div>

      <div className="flex space-x-4">
        <button
          onClick={resetGame}
          className="game-button-secondary"
        >
          Reset Game
        </button>
        {!gameStarted && (
          <button
            onClick={startGame}
            className="game-button"
          >
            Start Game
          </button>
        )}
      </div>

      {/* Mobile Instructions */}
      <div className="text-center text-sm text-gray-400 max-w-md sm:hidden">
        <p>📱 Mobile: Tap cards to flip them</p>
        <p>Find matching pairs to win!</p>
      </div>

      <div className="text-center text-sm text-gray-400 max-w-md">
        <p>🧠 How to Play:</p>
        <p>• Click cards to flip them</p>
        <p>• Find matching pairs</p>
        <p>• Complete all pairs with fewer moves!</p>
      </div>
    </div>
  );
};

export default MemoryGame;
