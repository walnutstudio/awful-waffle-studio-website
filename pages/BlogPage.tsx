import React, { useEffect, useState } from 'react';
import BlogCard from '../components/BlogCard';

interface BlogPost {
    id: string;
    title: string;
    excerpt: string;
    content: string;
    image: string;
    date: string;
    author: string;
    category: string;
}

const BlogPage: React.FC = () => {
    const [blogPosts, setBlogPosts] = useState<BlogPost[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        window.scrollTo(0, 0);
        fetchBlogs();
    }, []);

    const fetchBlogs = async () => {
        try {
            const response = await fetch('/api/blogs');
            const data = await response.json();

            if (data.success) {
                setBlogPosts(data.data);
            } else {
                setError('Failed to load blogs');
            }
        } catch (err) {
            console.error('Error fetching blogs:', err);
            setError('Failed to load blogs');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen pt-20 pb-20">
            <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                {/* Header Section */}
                <div className="text-center mb-16 relative">
                    <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-accent-pink opacity-20 filter blur-[100px] rounded-full -z-10"></div>
                    <h1 className="text-4xl md:text-5xl lg:text-6xl font-black text-white font-orbitron tracking-wider mb-6">
                        LATEST <span className="text-accent-pink">NEWS</span>
                    </h1>
                    <p className="text-xl text-gray-400 max-w-2xl mx-auto">
                        Stay updated with the latest from Awful Waffle Studio. Development logs, industry insights, and behind-the-scenes stories.
                    </p>
                </div>

                {/* Blog Grid */}
                {loading ? (
                    <div className="text-center py-20">
                        <div className="text-xl text-gray-400">Loading blogs...</div>
                    </div>
                ) : error ? (
                    <div className="text-center py-20">
                        <div className="text-xl text-red-400">{error}</div>
                    </div>
                ) : blogPosts.length === 0 ? (
                    <div className="text-center py-20">
                        <div className="text-xl text-gray-400">No blogs found</div>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {blogPosts.map((post) => (
                            <BlogCard key={post.id} post={post} />
                        ))}
                    </div>
                )}

            </div>
        </div>
    );
};

export default BlogPage;
