export enum GameState {
  START = 'START',
  PLAYING = 'PLAYING',
  GAME_OVER = 'GAME_OVER',
  LEADERBOARD = 'LEADERBOARD',
}

export interface Question {
  id: string;
  text: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  difficulty: 'easy' | 'medium' | 'hard';
}

export interface MythRoundData {
  myths: string[];
  truth: string;
}

export interface ShieldRoundData {
  benefits: string[];
  negatives: string[];
}

export interface PlayerStats {
  name: string;
  hospital: string;
  unit: string;
  score: number;
  streak: number;
}

export interface LeaderboardEntry {
  rank: number;
  hospital: string;
  score: number;
  unit?: string; // Optional now as we rank by hospital
}

export interface DifficultyConfig {
  points: number;
  timeLimit: number; // in seconds
}