import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { News } from '../types';

const NewsPage: React.FC = () => {
    const navigate = useNavigate();
    const [news, setNews] = useState<News[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchNews();
    }, []);

    const fetchNews = async () => {
        try {
            const response = await fetch('/api/news');
            const data = await response.json();
            if (data.success) {
                setNews(data.data);
            }
        } catch (error) {
            console.error('Error fetching news:', error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen pt-32 pb-20 bg-dark-bg font-sans">
            <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-4xl">
                <div className="text-center mb-16">
                    <h1 className="text-4xl md:text-6xl font-black text-white font-orbitron tracking-wider mb-6">
                        LATEST <span className="text-accent-pink">HEADLINES</span>
                    </h1>
                    <p className="text-gray-400 text-lg max-w-2xl mx-auto">
                        Stay updated with the latest announcements, patch notes, and development insights from Awful Waffle Studio.
                    </p>
                </div>

                {loading ? (
                    <div className="flex justify-center py-20">
                        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-accent-pink"></div>
                    </div>
                ) : (
                    <div className="space-y-8 relative">
                        {/* Optional Timeline Line */}
                        <div className="absolute left-4 md:left-8 top-0 bottom-0 w-0.5 bg-gray-800 hidden md:block"></div>

                        {news.length > 0 ? (
                            news.map((item, index) => (
                                <div
                                    key={item.id}
                                    className="relative flex flex-col md:flex-row gap-6 bg-gray-900/40 backdrop-blur border border-gray-800 hover:border-gray-600 rounded-xl p-6 transition-all duration-300 hover:bg-gray-900/60 group cursor-pointer"
                                    onClick={() => navigate(`/news/${item.id}`)}
                                >
                                    {/* Timeline Dot */}
                                    {/* <div className="absolute left-4 md:left-8 top-8 w-3 h-3 rounded-full bg-accent-pink transform -translate-x-1/2 hidden md:block z-10 box-content border-4 border-gray-900"></div> */}

                                    <div className="flex-1">
                                        <div className="flex items-center gap-3 text-sm text-gray-500 mb-2 font-mono">
                                            <span className="text-accent-pink font-bold">{item.category}</span>
                                            <span>•</span>
                                            <span>{item.date}</span>
                                        </div>
                                        <h2 className="text-2xl font-bold text-white mb-3 group-hover:text-accent-blue transition-colors font-orbitron tracking-wide">
                                            {item.title}
                                        </h2>
                                        <p className="text-gray-400 line-clamp-2 mb-4">
                                            {item.excerpt}
                                        </p>
                                        <button className="text-sm font-bold text-accent-pink hover:text-white uppercase tracking-wider flex items-center gap-2 transition-colors">
                                            Read Full Story <span>→</span>
                                        </button>
                                    </div>

                                    {item.image && (
                                        <div className="w-full md:w-48 h-32 flex-shrink-0 overflow-hidden rounded-lg">
                                            <img
                                                src={item.image}
                                                alt={item.title}
                                                className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-500"
                                            />
                                        </div>
                                    )}
                                </div>
                            ))
                        ) : (
                            <div className="text-center py-12 bg-gray-900/30 rounded-xl border border-gray-800 border-dashed">
                                <p className="text-gray-500 text-lg">No news headlines available yet.</p>
                            </div>
                        )}
                    </div>
                )}
            </div>
            <style>{`
                .line-clamp-2 {
                    display: -webkit-box;
                    -webkit-line-clamp: 2;
                    -webkit-box-orient: vertical;
                    overflow: hidden;
                }
            `}</style>
        </div>
    );
};

export default NewsPage;
