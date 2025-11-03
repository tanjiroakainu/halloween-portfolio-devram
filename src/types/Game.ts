export interface Game {
  id: string;
  name: string;
  description: string;
  icon: string;
  component: React.ComponentType<any>;
  difficulty?: 'Easy' | 'Medium' | 'Hard';
  category: 'Puzzle' | 'Action' | 'Strategy' | 'Arcade' | 'Classic';
}

export interface GameState {
  score: number;
  level: number;
  isGameOver: boolean;
  isPaused: boolean;
}

export interface GameProps {
  onGameEnd: (score: number) => void;
  onScoreUpdate: (score: number) => void;
}
