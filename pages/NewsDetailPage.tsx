import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { News } from '../types';

const NewsDetailPage: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const [newsItem, setNewsItem] = useState<News | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (id) {
            fetchNewsItem(id);
        }
    }, [id]);

    const fetchNewsItem = async (newsId: string) => {
        try {
            const response = await fetch(`/api/news/${newsId}`);
            const data = await response.json();
            if (data.success) {
                setNewsItem(data.data);
            } else {
                navigate('/news'); // Redirect if not found
            }
        } catch (error) {
            console.error('Error fetching news:', error);
            navigate('/news');
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen pt-32 pb-20 bg-dark-bg flex justify-center items-center">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-accent-pink"></div>
            </div>
        );
    }

    if (!newsItem) {
        return null;
    }

    return (
        <div className="min-h-screen pt-32 pb-20 bg-dark-bg font-sans">
            {/* Background Gradient */}
            <div className="absolute top-0 left-0 w-full h-[500px] bg-gradient-to-b from-accent-purple/10 to-transparent pointer-events-none"></div>

            <article className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-4xl relative z-10">
                {/* Back Button */}
                <button
                    onClick={() => navigate('/news')}
                    className="mb-8 flex items-center gap-2 text-gray-400 hover:text-white transition-colors group"
                >
                    <span className="transform group-hover:-translate-x-1 transition-transform">←</span>
                    Back to Headlines
                </button>

                {/* Header */}
                <header className="mb-8">
                    <div className="flex flex-wrap items-center gap-4 text-sm font-mono text-accent-pink mb-4">
                        <span className="bg-accent-pink/10 px-3 py-1 rounded-full border border-accent-pink/20 uppercase tracking-wider">
                            {newsItem.category}
                        </span>
                        <span className="text-gray-500">{newsItem.date}</span>
                        <span className="text-gray-500 hidden sm:inline">•</span>
                        <span className="text-gray-500">By {newsItem.author}</span>
                    </div>

                    <h1 className="text-3xl md:text-5xl font-black text-white font-orbitron tracking-wide leading-tight mb-6">
                        {newsItem.title}
                    </h1>

                    <p className="text-xl text-gray-300 leading-relaxed border-l-4 border-accent-pink pl-6 italic">
                        {newsItem.excerpt}
                    </p>
                </header>

                {/* Featured Image */}
                {newsItem.image && (
                    <div className="mb-10 rounded-2xl overflow-hidden shadow-2xl border border-gray-800">
                        <img
                            src={newsItem.image}
                            alt={newsItem.title}
                            className="w-full h-auto object-cover"
                        />
                    </div>
                )}

                {/* Content */}
                <div className="prose prose-lg prose-invert max-w-none">
                    {/* Using dangerouslySetInnerHTML because content comes from rich text editor */}
                    <div dangerouslySetInnerHTML={{ __html: newsItem.content }} />
                </div>

                {/* Footer / Share / Next Steps (Optional) */}
                <div className="mt-16 pt-8 border-t border-gray-800 flex justify-between items-center">
                    <p className="text-gray-500 text-sm">
                        Original Release: {newsItem.createdAt && new Date(newsItem.createdAt).toLocaleDateString()}
                    </p>
                    {/* Add share buttons here if needed */}
                </div>
            </article>

            <style>{`
                /* Custom Prose Styles for consistency with dark theme */
                .prose h1, .prose h2, .prose h3, .prose h4 {
                    font-family: 'Orbitron', sans-serif;
                    color: white;
                }
                .prose a {
                    color: #ec4899;
                    text-decoration: none;
                }
                .prose a:hover {
                    text-decoration: underline;
                }
                .prose strong {
                    color: white;
                }
                .prose blockquote {
                    border-left-color: #ec4899;
                    color: #9ca3af;
                }
                .prose ul > li::marker {
                    color: #ec4899;
                }
            `}</style>
        </div>
    );
};

export default NewsDetailPage;
