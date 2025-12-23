
export enum GameStatus {
  Released = 'Released',
  InDevelopment = 'In Development',
  Upcoming = 'Upcoming'
}

export interface Game {
  id: number;
  title: string;
  tagline: string;
  description: string;
  longDescription: string;
  genre: string;
  status: GameStatus;
  images?: Array<string | { url: string; filename: string; uploadedAt?: string }>; // Array of image paths or image objects
  imageFolder?: string; // Folder name in data directory
  steamUrl?: string;
  detailsUrl?: string;
  releaseDate: string;
  latestUpdate?: string; // Latest news or update for the game
}

export interface News {
  id: string;
  title: string;
  excerpt: string;
  content: string;
  image: string;
  date: string;
  author: string;
  category: string;
  published: boolean;
  createdAt: string;
  updatedAt: string;
}
