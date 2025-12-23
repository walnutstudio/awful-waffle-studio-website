import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';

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

const BlogPostPage: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const [post, setPost] = useState<BlogPost | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        window.scrollTo(0, 0);
        if (id) {
            fetchBlog(id);
        }
    }, [id]);

    const fetchBlog = async (blogId: string) => {
        try {
            const response = await fetch(`/api/blogs/${blogId}`);
            const data = await response.json();

            if (data.success) {
                setPost(data.data);
            } else {
                setError('Blog not found');
            }
        } catch (err) {
            console.error('Error fetching blog:', err);
            setError('Failed to load blog');
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen pt-32 pb-20 text-center">
                <div className="text-xl text-gray-400">Loading...</div>
            </div>
        );
    }

    if (error || !post) {
        return (
            <div className="min-h-screen pt-32 pb-20 text-center">
                <h1 className="text-4xl text-white font-orbitron mb-4">Post Not Found</h1>
                <Link to="/blog" className="text-accent-pink hover:underline">
                    Return to Blog
                </Link>
            </div>
        );
    }

    return (
        <article className="min-h-screen pt-24 pb-20">
            {/* Hero Image */}
            <div className="w-full h-[40vh] md:h-[60vh] relative mb-12">
                <div className="absolute inset-0 bg-gradient-to-t from-dark-bg to-transparent z-10"></div>
                <img
                    src={post.image}
                    alt={post.title}
                    className="w-full h-full object-cover"
                />
                <div className="absolute bottom-0 left-0 w-full p-4 md:p-8 z-20">
                    <div className="container mx-auto max-w-4xl">
                        <div className="mb-4">
                            <span className="bg-accent-pink text-white text-xs md:text-sm font-bold px-3 py-1 rounded-full uppercase tracking-wider mr-4">
                                {post.category}
                            </span>
                            <span className="text-gray-300 text-sm md:text-base">
                                {post.date} • {post.author}
                            </span>
                        </div>
                        <h1 className="text-3xl md:text-5xl lg:text-6xl font-black text-white font-orbitron shadow-black text-shadow-lg leading-tight">
                            {post.title}
                        </h1>
                    </div>
                </div>
            </div>

            {/* Content */}
            <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-3xl">
                <div
                    className="prose prose-lg prose-invert mx-auto prose-headings:font-orbitron prose-headings:text-white prose-p:text-gray-300 prose-a:text-accent-pink prose-img:rounded-xl"
                    dangerouslySetInnerHTML={{ __html: post.content }}
                />

                {/* Navigation Footer */}
                <div className="mt-16 pt-8 border-t border-gray-800 flex justify-between items-center">
                    <Link
                        to="/blog"
                        className="text-gray-400 hover:text-white flex items-center transition-colors group"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2 transform group-hover:-translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                        </svg>
                        Back to All Posts
                    </Link>
                </div>
            </div>
        </article>
    );
};

export default BlogPostPage;
