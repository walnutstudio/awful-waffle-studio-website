import React, { memo } from 'react';
import { Link } from 'react-router-dom';
import { BlogPost } from '../data/blogPosts';

interface BlogCardProps {
    post: BlogPost;
}

const BlogCard: React.FC<BlogCardProps> = memo(({ post }) => {
    return (
        <div className="bg-gray-900 rounded-xl overflow-hidden shadow-lg transform transition-all duration-300 hover:scale-[1.02] hover:shadow-2xl hover:shadow-accent-pink/20 border border-gray-800 flex flex-col h-full">
            <div className="h-48 overflow-hidden relative group">
                <img
                    src={post.image}
                    alt={post.title}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                />
                <div className="absolute top-4 left-4 bg-accent-pink text-white text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider">
                    {post.category}
                </div>
            </div>

            <div className="p-6 flex-grow flex flex-col">
                <div className="flex items-center text-gray-400 text-sm mb-3 space-x-2">
                    <span>{post.date}</span>
                    <span>•</span>
                    <span>{post.author}</span>
                </div>

                <h3 className="text-xl font-bold text-white mb-3 font-orbitron line-clamp-2">
                    {post.title}
                </h3>

                <p className="text-gray-400 mb-6 line-clamp-3 text-sm flex-grow">
                    {post.excerpt}
                </p>

                <Link
                    to={`/blog/${post.id}`}
                    className="inline-flex items-center justify-center px-6 py-2 bg-transparent border border-accent-pink text-accent-pink hover:bg-accent-pink hover:text-white transition-all duration-300 rounded text-sm font-semibold uppercase tracking-wider group w-full sm:w-auto self-start"
                >
                    Read More
                    <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="h-4 w-4 ml-2 transform group-hover:translate-x-1 transition-transform"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                    >
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                    </svg>
                </Link>
            </div>
        </div>
    );
});

BlogCard.displayName = 'BlogCard';

export default BlogCard;
