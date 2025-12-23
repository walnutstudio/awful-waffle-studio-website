import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import GameCard from '../components/GameCard';
import { GameStatus } from '../types';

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
  latestUpdate?: string;
}

const SectionHeader: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="relative text-center mb-16">
    <h2 className="font-orbitron text-3xl md:text-4xl font-bold uppercase tracking-wider text-white">
      {children}
    </h2>
    <div className="mt-4 h-1 w-24 bg-accent-pink mx-auto rounded-full shadow-glow-pink"></div>
  </div>
);

const HomePage: React.FC = () => {
  const [games, setGames] = useState<Game[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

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

  // Filter games based on different criteria
  const latestGames = useMemo(() => {
    return games.filter(g => g.latestUpdate && g.latestUpdate.trim() !== '').slice(0, 4);
  }, [games]);

  const releasedGames = useMemo(() => {
    return games.filter(g => g.status === GameStatus.Released);
  }, [games]);

  const inDevelopmentGames = useMemo(() => {
    return games.filter(g =>
      g.status === GameStatus.InDevelopment ||
      g.status === 'Beta' ||
      g.status === 'Early Access' ||
      g.status === 'In Development'
    ).slice(0, 2);
  }, [games]);

  const upcomingGames = useMemo(() => {
    return games.filter(g => g.status === GameStatus.Upcoming).slice(0, 2);
  }, [games]);

  return (
    <div className="space-y-24 md:space-y-32 overflow-x-hidden">
      {/* Hero Section */}
      <section
        className="
        relative 
        h-[60vh] 
        sm:h-[70vh] 
        md:h-[85vh] 
        lg:h-[95vh] 
        flex 
        items-center 
        justify-center 
        text-center 
        overflow-hidden
      "
      >
        {/* 🎥 Background Video */}
        <video
          autoPlay
          loop
          muted
          playsInline
          preload="metadata"
          className="absolute top-0 left-0 w-full h-full object-cover opacity-80"
        >
          <source src="/data/f9edfef1-a93c-409b-bb7f-7ff73b4f1c69.mp4" type="video/mp4" />
          Your browser does not support the video tag.
        </video>

        {/* 🌈 Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-b from-dark-bg/50 via-dark-bg/70 to-dark-bg"></div>

        {/* ✨ Hero Content */}
        <div className="relative z-10 px-4 fade-in-up">
          <h1 className="font-orbitron text-4xl sm:text-5xl md:text-7xl font-black uppercase tracking-wider text-white animate-glow">
            Indie Strategy & Simulation Game Developers
          </h1>

          <p className="mt-6 max-w-3xl mx-auto text-base sm:text-lg md:text-xl text-gray-300 leading-relaxed">
            At Awful Waffle Studio, we create immersive strategy and tycoon PC games that challenge
            the way players think, plan, and build. Our mission is to craft worlds where creativity
            meets complexity — giving gamers the thrill of management, growth, and strategic mastery.
          </p>

          <Link
            to="/games"
            className="
            mt-10 
            inline-block 
            bg-accent-pink 
            text-white 
            font-bold 
            py-4 
            px-10 
            rounded-lg 
            text-lg 
            uppercase 
            tracking-wider 
            transition-all 
            duration-300 
            transform 
            hover:scale-105 
            hover:shadow-glow-pink
          "
          >
            Explore Our Games
          </Link>
        </div>
      </section>

      {/* Loading State */}
      {loading && (
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center py-20">
            <div className="text-xl text-gray-400">Loading games...</div>
          </div>
        </div>
      )}

      {/* Error State */}
      {error && !loading && (
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center py-20">
            <div className="text-xl text-red-400">{error}</div>
            <button
              onClick={fetchGames}
              className="mt-4 px-6 py-2 bg-accent-pink text-white font-bold rounded-lg hover:bg-pink-600 transition-colors"
            >
              Retry
            </button>
          </div>
        </div>
      )}

      {/* Latest Updates Section */}
      {!loading && !error && latestGames.length > 0 && (
        <section className="container mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeader>Latest Updates</SectionHeader>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {latestGames.map(game => (
              <GameCard key={game.id} game={game as any} variant="minimal" />
            ))}
          </div>
        </section>
      )}

      {/* Released Games Section */}
      {!loading && !error && releasedGames.length > 0 && (
        <section className="container mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeader>Released Games</SectionHeader>
          <div className="space-y-16">
            {releasedGames.map(game => (
              <GameCard key={game.id} game={game as any} variant="detailed" />
            ))}
          </div>
        </section>
      )}

      {/* Games in Development Section */}
      {!loading && !error && inDevelopmentGames.length > 0 && (
        <section className="container mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeader>Games in Development</SectionHeader>
          <div className="space-y-16">
            {inDevelopmentGames.map(game => (
              <GameCard key={game.id} game={game as any} variant="detailed" />
            ))}
          </div>
        </section>
      )}

      {/* Upcoming Titles Section */}
      {!loading && !error && upcomingGames.length > 0 && (
        <section className="container mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeader>Upcoming Titles</SectionHeader>
          <div className="space-y-16">
            {upcomingGames.map(game => (
              <GameCard key={game.id} game={game as any} variant="detailed" />
            ))}
          </div>
        </section>
      )}

      {/* Empty State */}
      {!loading && !error && games.length === 0 && (
        <section className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center py-20">
            <div className="text-xl text-gray-400">No games available at the moment.</div>
          </div>
        </section>
      )}
    </div>
  );
};

export default HomePage;
