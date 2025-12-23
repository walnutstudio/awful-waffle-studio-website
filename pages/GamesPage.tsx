import React, { useState, useMemo, useEffect } from 'react';
import { GameStatus } from '../types';
import GameCard from '../components/GameCard';

type FilterType = 'All' | GameStatus;

interface Game {
  id: string;
  title: string;
  tagline: string;
  description: string;
  longDescription: string;
  genre: string;
  status: string;
  imageFolder: string;
  images?: Array<{ url: string; filename: string; uploadedAt?: string }>;
  steamUrl: string;
  releaseDate: string;
  platforms: string[];
  published: boolean;
}

const GamesPage: React.FC = () => {
  const [games, setGames] = useState<Game[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeFilter, setActiveFilter] = useState<FilterType>('All');

  useEffect(() => {
    fetchGames();
  }, []);

  const fetchGames = async () => {
    try {
      const response = await fetch('/api/games');
      const data = await response.json();

      if (data.success) {
        setGames(data.data);
      } else {
        setError('Failed to load games');
      }
    } catch (error) {
      console.error('Error fetching games:', error);
      setError('Failed to load games');
    } finally {
      setLoading(false);
    }
  };

  const filters: FilterType[] = ['All', GameStatus.Released, GameStatus.InDevelopment, GameStatus.Upcoming];

  const filteredGames = useMemo(() => {
    if (activeFilter === 'All') {
      return games;
    }
    return games.filter(game => game.status === activeFilter);
  }, [activeFilter, games]);

  const getButtonClass = (filter: FilterType) => {
    const baseClass = "px-6 py-2 font-orbitron font-bold rounded-md transition-all duration-300 transform hover:scale-105 outline-none focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-dark-bg";
    if (activeFilter === filter) {
      return `${baseClass} bg-accent-pink text-white shadow-glow-pink`;
    }
    return `${baseClass} bg-gray-800 border border-gray-700 text-gray-300 hover:bg-gray-700 hover:border-gray-600`;
  };

  return (
    <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-24 min-h-screen">
      <div className="text-center">
        <h1 className="font-orbitron text-4xl md:text-5xl font-bold mb-4 uppercase tracking-wider text-white">
          Our Games
        </h1>
        <p className="text-gray-400 max-w-2xl mx-auto mb-12">
          Explore our universe of games. From finished epics to exciting works-in-progress, find your next adventure here.
        </p>
      </div>


      {/* Filter Options */}
      <div className="flex justify-center flex-wrap gap-4 mb-16">
        {filters.map(filter => (
          <button
            key={filter}
            onClick={() => setActiveFilter(filter)}
            className={getButtonClass(filter)}
          >
            {filter}
          </button>
        ))}
      </div>

      {/* Game Grid */}
      {loading ? (
        <div className="text-center py-20">
          <div className="text-xl text-gray-400">Loading games...</div>
        </div>
      ) : error ? (
        <div className="text-center py-20">
          <div className="text-xl text-red-400">{error}</div>
        </div>
      ) : (
        <div className="space-y-16">
          {filteredGames.map((game, index) => (
            <div key={game.id} className="fade-in-up" style={{ animationDelay: `${index * 100}ms` }}>
              <GameCard game={game as any} variant="detailed" />
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default GamesPage;