import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

interface DashboardStats {
    games: {
        released: number;
        inDevelopment: number;
        upcoming: number;
        total: number;
        published: number;
    };
    blogs: {
        live: number;
        total: number;
        drafts: number;
    };
}

const DashboardPage: React.FC = () => {
    const navigate = useNavigate();
    const { logout } = useAuth();
    const [stats, setStats] = useState<DashboardStats | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        fetchDashboardStats();
    }, []);

    const fetchDashboardStats = async () => {
        try {
            const token = localStorage.getItem('authToken');
            const response = await fetch('/api/analytics/dashboard', {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            const data = await response.json();

            if (data.success) {
                setStats(data.data);
            } else {
                setError(data.message || 'Failed to load dashboard statistics');
            }
        } catch (error) {
            console.error('Error fetching dashboard statistics:', error);
            setError('Failed to load dashboard statistics');
        } finally {
            setLoading(false);
        }
    };

    // Use stats from backend or default to 0
    const releasedGames = stats?.games.released || 0;
    const inDevelopmentGames = stats?.games.inDevelopment || 0;
    const upcomingGames = stats?.games.upcoming || 0;
    const liveBlogs = stats?.blogs.live || 0;

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const statCards = [
        {
            title: 'Released Games',
            value: releasedGames,
            icon: '🎮',
            gradient: 'from-green-500 to-emerald-600',
            bgGlow: 'bg-green-500/10',
        },
        {
            title: 'In Development',
            value: inDevelopmentGames,
            icon: '⚙️',
            gradient: 'from-yellow-500 to-orange-600',
            bgGlow: 'bg-yellow-500/10',
        },
        {
            title: 'Upcoming Games',
            value: upcomingGames,
            icon: '🚀',
            gradient: 'from-blue-500 to-cyan-600',
            bgGlow: 'bg-blue-500/10',
        },
        {
            title: 'Live Blogs',
            value: liveBlogs,
            icon: '📝',
            gradient: 'from-pink-500 to-purple-600',
            bgGlow: 'bg-pink-500/10',
        },
    ];

    return (
        <div className="min-h-screen pt-20 pb-20 bg-dark-bg">
            <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                {/* Header Section */}
                {/* Header Section */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 md:mb-12 gap-6 md:gap-0">
                    <div>
                        <h1 className="text-3xl md:text-5xl font-black text-white font-orbitron tracking-wider mb-2">
                            ADMIN <span className="text-accent-pink">DASHBOARD</span>
                        </h1>
                        <p className="text-gray-400 text-lg">Welcome back, Per Strandberg</p>
                    </div>
                    <button
                        onClick={handleLogout}
                        className="px-6 py-3 bg-red-600 hover:bg-red-700 text-white font-bold rounded-lg shadow-lg transform transition hover:scale-105 duration-200 uppercase tracking-wide font-orbitron w-full md:w-auto"
                    >
                        Logout
                    </button>
                </div>

                {/* Loading State */}
                {loading && (
                    <div className="text-center py-20">
                        <div className="text-xl text-gray-400">Loading dashboard statistics...</div>
                    </div>
                )}

                {/* Error State */}
                {error && !loading && (
                    <div className="bg-red-900/20 border border-red-500/50 rounded-lg p-4 mb-6">
                        <p className="text-red-400">{error}</p>
                        <button
                            onClick={fetchDashboardStats}
                            className="mt-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition"
                        >
                            Retry
                        </button>
                    </div>
                )}

                {/* Stats Grid */}
                {!loading && !error && (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
                        {statCards.map((stat, index) => (
                            <div
                                key={index}
                                className="relative group"
                                style={{ animationDelay: `${index * 100}ms` }}
                            >
                                {/* Glow effect */}
                                <div className={`absolute inset-0 ${stat.bgGlow} rounded-2xl blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300`}></div>

                                {/* Card */}
                                <div className="relative bg-gray-900/50 backdrop-blur border border-gray-800 rounded-2xl p-6 hover:border-gray-700 transition-all duration-300 transform hover:scale-105">
                                    {/* Icon */}
                                    <div className={`text-5xl mb-4 bg-gradient-to-br ${stat.gradient} bg-clip-text text-transparent`}>
                                        {stat.icon}
                                    </div>

                                    {/* Value */}
                                    <div className={`text-5xl font-black font-orbitron mb-2 bg-gradient-to-br ${stat.gradient} bg-clip-text text-transparent`}>
                                        {stat.value}
                                    </div>

                                    {/* Title */}
                                    <div className="text-gray-400 text-sm uppercase tracking-wider font-medium">
                                        {stat.title}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {/* Quick Actions Section */}
                <div className="bg-gray-900/50 backdrop-blur border border-gray-800 rounded-2xl p-8">
                    <h2 className="text-2xl font-bold text-white font-orbitron mb-6">Quick Actions</h2>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <button
                            onClick={() => navigate('/admin/blogs')}
                            className="px-6 py-4 bg-gray-800 hover:bg-gray-700 border border-gray-700 hover:border-accent-pink text-white font-bold rounded-lg transition-all duration-200 transform hover:scale-105"
                        >
                            Manage Blogs
                        </button>
                        <button
                            onClick={() => navigate('/admin/games')}
                            className="px-6 py-4 bg-gray-800 hover:bg-gray-700 border border-gray-700 hover:border-accent-pink text-white font-bold rounded-lg transition-all duration-200 transform hover:scale-105"
                        >
                            Manage Games
                        </button>
                        <button
                            onClick={() => navigate('/admin/news')}
                            className="px-6 py-4 bg-gray-800 hover:bg-gray-700 border border-gray-700 hover:border-accent-pink text-white font-bold rounded-lg transition-all duration-200 transform hover:scale-105"
                        >
                            Manage News
                        </button>
                        <button
                            onClick={() => navigate('/games')}
                            className="px-6 py-4 bg-gray-800 hover:bg-gray-700 border border-gray-700 hover:border-accent-pink text-white font-bold rounded-lg transition-all duration-200 transform hover:scale-105"
                        >
                            View Games
                        </button>
                        <button
                            onClick={() => navigate('/blog')}
                            className="px-6 py-4 bg-gray-800 hover:bg-gray-700 border border-gray-700 hover:border-accent-pink text-white font-bold rounded-lg transition-all duration-200 transform hover:scale-105"
                        >
                            View Blogs
                        </button>
                        <button
                            onClick={() => navigate('/')}
                            className="px-6 py-4 bg-gray-800 hover:bg-gray-700 border border-gray-700 hover:border-accent-pink text-white font-bold rounded-lg transition-all duration-200 transform hover:scale-105"
                        >
                            Go to Home
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default DashboardPage;
