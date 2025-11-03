import SnakeGame from '../games/SnakeGame';
import TetrisGame from '../games/TetrisGame';
import MemoryGame from '../games/MemoryGame';
import TicTacToeGame from '../games/TicTacToeGame';
import BreakoutGame from '../games/BreakoutGame';
import SudokuGame from '../games/SudokuGame';
import PacmanGame from '../games/PacmanGame';
import Game2048 from '../games/Game2048';
import AsteroidsGame from '../games/AsteroidsGame';
import SpaceInvadersGame from '../games/SpaceInvadersGame';
import FlappyBirdGame from '../games/FlappyBirdGame';
import DotCollectorGame from '../games/DotCollectorGame';
import PongGame from '../games/PongGame';
import RacingGame from '../games/RacingGame';
import TankBattleGame from '../games/TankBattleGame';
import PlatformerGame from '../games/PlatformerGame';
import WhackAMoleGame from '../games/WhackAMoleGame';
import BrickBreakerGame from '../games/BrickBreakerGame';
import FruitNinjaGame from '../games/FruitNinjaGame';
import TowerDefenseGame from '../games/TowerDefenseGame';
import PuzzleGame from '../games/PuzzleGame';
import ZombieSurvivalGame from '../games/ZombieSurvivalGame';
import MazeRunnerGame from '../games/MazeRunnerGame';
import SpaceShooterGame from '../games/SpaceShooterGame';
import PuzzleSolverGame from '../games/PuzzleSolverGame';
import ColorMatchGame from '../games/ColorMatchGame';
import { Game } from '../types/Game';

export const games: Game[] = [
  {
    id: 'snake',
    name: 'Snake',
    description: 'Classic snake game - eat food and grow longer!',
    icon: '🐍',
    component: SnakeGame,
    difficulty: 'Easy',
    category: 'Classic'
  },
  {
    id: 'tetris',
    name: 'Tetris',
    description: 'Drop blocks and clear lines in this puzzle classic!',
    icon: '🧩',
    component: TetrisGame,
    difficulty: 'Medium',
    category: 'Puzzle'
  },
  {
    id: 'memory',
    name: 'Memory Match',
    description: 'Test your memory by matching pairs of cards!',
    icon: '🧠',
    component: MemoryGame,
    difficulty: 'Easy',
    category: 'Puzzle'
  },
  {
    id: 'tic-tac-toe',
    name: 'Tic Tac Toe',
    description: 'Play against AI in this classic strategy game!',
    icon: '❌',
    component: TicTacToeGame,
    difficulty: 'Easy',
    category: 'Strategy'
  },
  {
    id: 'breakout',
    name: 'Breakout',
    description: 'Break all the bricks with your bouncing ball!',
    icon: '🏓',
    component: BreakoutGame,
    difficulty: 'Medium',
    category: 'Arcade'
  },
  {
    id: 'sudoku',
    name: 'Sudoku',
    description: 'Fill the grid with numbers 1-9 in this logic puzzle!',
    icon: '🔢',
    component: SudokuGame,
    difficulty: 'Hard',
    category: 'Puzzle'
  },
  {
    id: 'pacman',
    name: 'Pac-Man',
    description: 'Navigate the maze and collect all the dots!',
    icon: '👻',
    component: PacmanGame,
    difficulty: 'Medium',
    category: 'Arcade'
  },
  {
    id: '2048',
    name: '2048',
    description: 'Slide tiles to combine numbers and reach 2048!',
    icon: '🔢',
    component: Game2048,
    difficulty: 'Medium',
    category: 'Puzzle'
  },
  {
    id: 'asteroids',
    name: 'Asteroids',
    description: 'Destroy asteroids and survive in space!',
    icon: '🚀',
    component: AsteroidsGame,
    difficulty: 'Medium',
    category: 'Action'
  },
  {
    id: 'space-invaders',
    name: 'Space Invaders',
    description: 'Defend Earth from alien invasion!',
    icon: '🛸',
    component: SpaceInvadersGame,
    difficulty: 'Medium',
    category: 'Action'
  },
  {
    id: 'flappy-bird',
    name: 'Flappy Bird',
    description: 'Navigate through pipes with perfect timing!',
    icon: '🐦',
    component: FlappyBirdGame,
    difficulty: 'Hard',
    category: 'Arcade'
  },
  {
    id: 'dot-collector',
    name: 'Dot Collector',
    description: 'Collect colorful dots and power-ups!',
    icon: '🎯',
    component: DotCollectorGame,
    difficulty: 'Easy',
    category: 'Action'
  },
  {
    id: 'pong',
    name: 'Pong',
    description: 'Classic paddle game - beat the AI!',
    icon: '🏓',
    component: PongGame,
    difficulty: 'Medium',
    category: 'Action'
  },
  {
    id: 'racing',
    name: 'Racing Game',
    description: 'Avoid red cars and stay alive!',
    icon: '🏎️',
    component: RacingGame,
    difficulty: 'Medium',
    category: 'Action'
  },
  {
    id: 'tank-battle',
    name: 'Tank Battle',
    description: 'Destroy enemy tanks in epic battles!',
    icon: '🚗',
    component: TankBattleGame,
    difficulty: 'Hard',
    category: 'Action'
  },
  {
    id: 'platformer',
    name: 'Platformer',
    description: 'Jump through platforms and avoid enemies!',
    icon: '🏃',
    component: PlatformerGame,
    difficulty: 'Medium',
    category: 'Action'
  },
  {
    id: 'whack-a-mole',
    name: 'Whack-a-Mole',
    description: 'Whack moles as they pop up from holes!',
    icon: '🐹',
    component: WhackAMoleGame,
    difficulty: 'Easy',
    category: 'Arcade'
  },
  {
    id: 'brick-breaker',
    name: 'Brick Breaker',
    description: 'Break all the colorful bricks with your ball!',
    icon: '🧱',
    component: BrickBreakerGame,
    difficulty: 'Medium',
    category: 'Arcade'
  },
  {
    id: 'fruit-ninja',
    name: 'Fruit Ninja',
    description: 'Slice fruits and avoid bombs in this action game!',
    icon: '🍎',
    component: FruitNinjaGame,
    difficulty: 'Medium',
    category: 'Action'
  },
  {
    id: 'tower-defense',
    name: 'Tower Defense',
    description: 'Place towers to defend against enemy waves!',
    icon: '🏰',
    component: TowerDefenseGame,
    difficulty: 'Hard',
    category: 'Strategy'
  },
  {
    id: 'puzzle-blocks',
    name: 'Puzzle Blocks',
    description: 'Arrange colorful blocks to clear lines!',
    icon: '🧩',
    component: PuzzleGame,
    difficulty: 'Medium',
    category: 'Puzzle'
  },
  {
    id: 'zombie-survival',
    name: 'Zombie Survival',
    description: 'Survive the zombie apocalypse!',
    icon: '🩸',
    component: ZombieSurvivalGame,
    difficulty: 'Hard',
    category: 'Action'
  },
  {
    id: 'maze-runner',
    name: 'Maze Runner',
    description: 'Navigate the maze and collect coins!',
    icon: '🏃‍♂️',
    component: MazeRunnerGame,
    difficulty: 'Medium',
    category: 'Action'
  },
  {
    id: 'space-shooter',
    name: 'Space Shooter',
    description: 'Defend against waves of enemies!',
    icon: '🚀',
    component: SpaceShooterGame,
    difficulty: 'Hard',
    category: 'Action'
  },
  {
    id: 'puzzle-solver',
    name: 'Puzzle Solver',
    description: 'Arrange numbered pieces in order!',
    icon: '🧩',
    component: PuzzleSolverGame,
    difficulty: 'Medium',
    category: 'Puzzle'
  },
  {
    id: 'color-match',
    name: 'Color Match',
    description: 'Match colored balls to their targets!',
    icon: '🎨',
    component: ColorMatchGame,
    difficulty: 'Easy',
    category: 'Puzzle'
  }
];
