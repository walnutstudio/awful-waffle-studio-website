import React, { useState, useEffect, useLayoutEffect, useRef, useImperativeHandle, forwardRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuill } from 'react-quilljs';
import 'quill/dist/quill.snow.css';
import { News } from '../types';

// Interface for QuillEditor ref
interface QuillEditorRef {
    getContent: () => string;
}

// Quill Editor Component with error handling and ref for content access
const QuillEditor = forwardRef<QuillEditorRef, { value: string; onChange: (content: string) => void }>(
    ({ value, onChange }, ref) => {
        const [quillError, setQuillError] = useState(false);
        const [isInitialized, setIsInitialized] = useState(false);
        const [isUpdating, setIsUpdating] = useState(false);
        const quillInstanceRef = useRef<any>(null);

        const { quill, quillRef } = useQuill({
            modules: {
                toolbar: [
                    [{ 'header': [1, 2, 3, false] }],
                    ['bold', 'italic', 'underline', 'strike'],
                    [{ 'list': 'ordered' }, { 'list': 'bullet' }],
                    [{ 'color': [] }, { 'background': [] }],
                    ['link'],
                    ['clean']
                ]
            },
            theme: 'snow'
        });

        // Store quill instance in ref for access from parent
        useEffect(() => {
            if (quill) {
                quillInstanceRef.current = quill;
            }
        }, [quill]);

        // Expose getContent method via ref
        useImperativeHandle(ref, () => ({
            getContent: () => {
                if (quillInstanceRef.current) {
                    return quillInstanceRef.current.root.innerHTML;
                }
                return value;
            }
        }), [value]);

        // Initialize Quill and set up event handlers
        useLayoutEffect(() => {
            if (quill && !isInitialized) {
                try {
                    // Set up text change handler first
                    const handleTextChange = () => {
                        if (!isUpdating) {
                            const content = quill.root.innerHTML;
                            onChange(content);
                        }
                    };

                    quill.on('text-change', handleTextChange);

                    // Set initial content
                    requestAnimationFrame(() => {
                        if (value && quill.root.innerHTML !== value) {
                            setIsUpdating(true);
                            quill.root.innerHTML = value;
                            setIsUpdating(false);
                        }
                        setIsInitialized(true);
                    });

                    return () => {
                        quill.off('text-change', handleTextChange);
                    };
                } catch (error) {
                    console.error('Error initializing Quill:', error);
                    setQuillError(true);
                }
            }
        }, [quill, isInitialized, value, onChange, isUpdating]);

        // Update content when value prop changes externally
        useEffect(() => {
            if (quill && isInitialized && value !== quill.root.innerHTML && !isUpdating) {
                try {
                    setIsUpdating(true);
                    const currentSelection = quill.getSelection();
                    quill.root.innerHTML = value;
                    if (currentSelection) {
                        setTimeout(() => {
                            try {
                                quill.setSelection(currentSelection);
                            } catch (e) {
                                // Selection might be invalid, ignore
                            }
                        }, 0);
                    }
                    setIsUpdating(false);
                } catch (error) {
                    console.error('Error updating Quill content:', error);
                    setIsUpdating(false);
                }
            }
        }, [quill, value, isInitialized, isUpdating]);

        // Fallback textarea if Quill fails
        if (quillError) {
            return (
                <div>
                    <p className="text-yellow-400 text-sm mb-2">Using simple text editor (Rich text editor unavailable)</p>
                    <textarea
                        value={value}
                        onChange={(e) => onChange(e.target.value)}
                        className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:border-accent-pink min-h-[300px] font-mono text-sm"
                        placeholder="Enter news content (HTML supported)..."
                    />
                </div>
            );
        }

        return (
            <div style={{
                border: '1px solid #374151',
                borderRadius: '2rem',
                overflow: 'hidden',
                minHeight: '300px',
                backgroundColor: '#111827',
                position: 'relative'
            }}>
                <style>{`
                    .ql-toolbar {
                        background-color: #1f2937 !important;
                        border: none !important;
                        border-bottom: 1px solid #374151 !important;
                    }
                    .ql-toolbar button,
                    .ql-toolbar .ql-picker-label {
                        color: #9ca3af !important;
                    }
                    .ql-toolbar button:hover,
                    .ql-toolbar .ql-picker-label:hover {
                        color: #fff !important;
                    }
                    .ql-toolbar button.ql-active,
                    .ql-toolbar .ql-picker-label.ql-active {
                        color: #ec4899 !important;
                    }
                    .ql-toolbar .ql-stroke {
                        stroke: #9ca3af !important;
                    }
                    .ql-toolbar .ql-fill {
                        fill: #9ca3af !important;
                    }
                    .ql-toolbar button:hover .ql-stroke,
                    .ql-toolbar button.ql-active .ql-stroke {
                        stroke: #ec4899 !important;
                    }
                    .ql-toolbar button:hover .ql-fill,
                    .ql-toolbar button.ql-active .ql-fill {
                        fill: #ec4899 !important;
                    }
                    .ql-container {
                        background-color: #111827 !important;
                        border: none !important;
                        color: #fff !important;
                        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
                        min-height: 300px;
                    }
                    .ql-editor {
                        min-height: 300px;
                        color: #e5e7eb !important;
                    }
                    .ql-editor.ql-blank::before {
                        color: #6b7280 !important;
                    }
                `}</style>
                <div ref={quillRef} style={{ minHeight: '300px', opacity: quill ? 1 : 0 }} />
                {!quill && !quillError && (
                    <div className="flex items-center justify-center h-[300px] text-gray-400 absolute inset-0 pointer-events-none bg-gray-900/50">
                        <div className="text-center">
                            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-accent-pink mx-auto mb-2"></div>
                            <p>Loading editor...</p>
                        </div>
                    </div>
                )}
            </div>
        );
    }
);

const NewsManagementPage: React.FC = () => {
    const navigate = useNavigate();
    const [news, setNews] = useState<News[]>([]);
    const [loading, setLoading] = useState(true);
    const [showEditor, setShowEditor] = useState(false);
    const [editingNews, setEditingNews] = useState<News | null>(null);

    // Delete confirmation state
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
    const [newsToDelete, setNewsToDelete] = useState<News | null>(null);

    // Ref for QuillEditor to get content on submit
    const quillEditorRef = useRef<QuillEditorRef>(null);

    // Form state
    const [formData, setFormData] = useState({
        title: '',
        excerpt: '',
        content: '',
        image: '',
        author: 'Admin',
        category: 'General',
        published: true
    });

    useEffect(() => {
        fetchNews();
    }, []);

    const fetchNews = async () => {
        try {
            const token = localStorage.getItem('authToken');
            const response = await fetch('/api/news/all', {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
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

    const handleCreate = () => {
        setEditingNews(null);
        setFormData({
            title: '',
            excerpt: '',
            content: '',
            image: '',
            author: 'Admin',
            category: 'General',
            published: true
        });
        setShowEditor(true);
    };

    const handleEdit = (item: News) => {
        setEditingNews(item);
        setFormData({
            title: item.title,
            excerpt: item.excerpt,
            content: item.content,
            image: item.image,
            author: item.author,
            category: item.category,
            published: item.published
        });
        setShowEditor(true);
    };

    const handleDeleteClick = (item: News) => {
        setNewsToDelete(item);
        setShowDeleteConfirm(true);
    };

    const confirmDelete = async () => {
        if (!newsToDelete) return;

        try {
            const token = localStorage.getItem('authToken');
            const response = await fetch(`/api/news/${newsToDelete.id}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            const data = await response.json();
            if (data.success) {
                setShowDeleteConfirm(false);
                setNewsToDelete(null);
                fetchNews();
            }
        } catch (error) {
            console.error('Error deleting news:', error);
            alert('Failed to delete news');
        }
    };

    const cancelDelete = () => {
        setShowDeleteConfirm(false);
        setNewsToDelete(null);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        try {
            const token = localStorage.getItem('authToken');
            const url = editingNews ? `/api/news/${editingNews.id}` : '/api/news';
            const method = editingNews ? 'PUT' : 'POST';

            // Get content directly from Quill editor to ensure we have the latest
            const editorContent = quillEditorRef.current?.getContent() || formData.content;
            const submitData = {
                ...formData,
                content: editorContent
            };

            const response = await fetch(url, {
                method,
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(submitData)
            });

            const data = await response.json();

            if (data.success) {
                setShowEditor(false);
                fetchNews();
            } else {
                alert(data.message || 'Failed to save news');
            }
        } catch (error) {
            console.error('Error saving news:', error);
            alert('Failed to save news');
        }
    };

    const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        // Create FormData
        const formData = new FormData();
        formData.append('image', file);

        try {
            const token = localStorage.getItem('authToken');
            const response = await fetch('/api/news/upload-image', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`
                },
                body: formData
            });

            // Try to parse JSON, handle if fails (e.g. HTML response)
            let data;
            const contentType = response.headers.get("content-type");
            if (contentType && contentType.indexOf("application/json") !== -1) {
                data = await response.json();
            } else {
                const text = await response.text();
                console.error('Non-JSON response:', text);
                throw new Error(`Upload failed: ${response.status} ${response.statusText}`);
            }

            if (data.success) {
                setFormData(prev => ({ ...prev, image: data.data.url }));
            } else {
                alert(data.message || 'Failed to upload image');
            }
        } catch (error: any) {
            console.error('Error uploading image:', error);
            alert(error.message || 'Failed to upload image. Check console for details.');
        }
    };

    return (
        <div className="min-h-screen pt-20 pb-20 bg-dark-bg">
            <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                {/* Header */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-6 md:gap-0">
                    <div>
                        <h1 className="text-3xl md:text-4xl font-black text-white font-orbitron tracking-wider mb-2">
                            NEWS <span className="text-accent-pink">MANAGEMENT</span>
                        </h1>
                        <p className="text-gray-400">Manage your news headlines</p>
                    </div>
                    <div className="flex flex-col sm:flex-row gap-4 w-full md:w-auto">
                        <button
                            onClick={handleCreate}
                            className="px-6 py-3 bg-accent-pink hover:bg-pink-600 text-white font-bold rounded-lg shadow-lg transform transition hover:scale-105 duration-200 uppercase tracking-wide flex justify-center items-center gap-2"
                        >
                            <span className="text-xl">+</span> New Headline
                        </button>
                        <button
                            onClick={() => navigate('/dashboard')}
                            className="px-6 py-3 bg-gray-700 hover:bg-gray-600 text-white font-bold rounded-lg shadow-lg transform transition hover:scale-105 duration-200 text-center"
                        >
                            Back to Dashboard
                        </button>
                    </div>
                </div>

                {/* News List */}
                {loading ? (
                    <div className="text-center py-20">
                        <div className="text-xl text-gray-400">Loading news...</div>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 gap-4">
                        {news.map((item) => (
                            <div
                                key={item.id}
                                className="bg-gray-900/50 backdrop-blur border border-gray-800 rounded-xl p-6 hover:border-gray-700 transition-all"
                            >
                                <div className="flex flex-col sm:flex-row items-start justify-between gap-4">
                                    <div className="flex-1 w-full">
                                        <div className="flex flex-wrap items-center gap-3 mb-2">
                                            <h3 className="text-xl font-bold text-white break-words">{item.title}</h3>
                                            {!item.published && (
                                                <span className="bg-yellow-500/20 text-yellow-300 text-xs px-2 py-1 rounded shrink-0">
                                                    DRAFT
                                                </span>
                                            )}
                                        </div>
                                        <p className="text-gray-400 mb-2">{item.excerpt}</p>
                                        <div className="flex flex-wrap gap-4 text-sm text-gray-500">
                                            <span>{item.category}</span>
                                            <span className="hidden sm:inline">•</span>
                                            <span>{item.author}</span>
                                            <span className="hidden sm:inline">•</span>
                                            <span>{item.date}</span>
                                        </div>
                                    </div>
                                    <div className="flex gap-2 w-full sm:w-auto sm:ml-4 justify-end">
                                        <button
                                            onClick={() => handleEdit(item)}
                                            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition flex-1 sm:flex-none justify-center"
                                        >
                                            Edit
                                        </button>
                                        <button
                                            onClick={() => handleDeleteClick(item)}
                                            className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition flex-1 sm:flex-none justify-center"
                                        >
                                            Delete
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {/* Delete Confirmation Modal */}
                {showDeleteConfirm && newsToDelete && (
                    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fadeIn">
                        <div className="bg-gradient-to-b from-gray-900 to-gray-950 rounded-2xl p-8 max-w-md w-full border-2 border-red-500/50 shadow-2xl shadow-red-500/20 animate-scaleIn">
                            {/* Warning Icon */}
                            <div className="flex justify-center mb-6">
                                <div className="w-20 h-20 bg-red-500/20 rounded-full flex items-center justify-center animate-pulse">
                                    <svg className="w-12 h-12 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                                    </svg>
                                </div>
                            </div>

                            {/* Title */}
                            <h2 className="text-2xl font-black text-white font-orbitron text-center mb-2 tracking-wider">
                                DELETE HEADLINE?
                            </h2>

                            {/* News Info */}
                            <div className="bg-gray-800/50 rounded-lg p-4 mb-6 border border-gray-700">
                                <p className="text-white font-bold mb-1">{newsToDelete.title}</p>
                                <p className="text-gray-400 text-sm line-clamp-2">{newsToDelete.excerpt}</p>
                            </div>

                            {/* Warning Message */}
                            <p className="text-gray-300 text-center mb-8">
                                This action <span className="text-red-400 font-bold">cannot be undone</span>.
                            </p>

                            {/* Action Buttons */}
                            <div className="flex gap-3">
                                <button
                                    onClick={cancelDelete}
                                    className="flex-1 px-6 py-3 bg-gray-700 hover:bg-gray-600 text-white font-bold rounded-lg transition-all duration-200 transform hover:scale-105"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={confirmDelete}
                                    className="flex-1 px-6 py-3 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white font-bold rounded-lg transition-all duration-200 transform hover:scale-105 shadow-lg shadow-red-500/30"
                                >
                                    Delete
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {/* Editor Modal */}
                {showEditor && (
                    <div className="fixed inset-0 bg-black/80 z-50 p-4 overflow-y-auto">
                        <div className="min-h-full flex items-start justify-center py-4 sm:py-8">
                            <div className="bg-gray-900 rounded-xl p-6 sm:p-8 max-w-4xl w-full my-auto border border-gray-800 max-h-[calc(100vh-2rem)] flex flex-col">
                                <div className="flex-shrink-0 pb-4 border-b border-gray-800 mb-6">
                                    <div className="flex items-center justify-between">
                                        <h2 className="text-2xl font-bold text-white font-orbitron">
                                            {editingNews ? 'Edit Headline' : 'Create New Headline'}
                                        </h2>
                                        <button
                                            type="button"
                                            onClick={() => setShowEditor(false)}
                                            className="text-gray-400 hover:text-white transition-colors"
                                            aria-label="Close"
                                        >
                                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                            </svg>
                                        </button>
                                    </div>
                                </div>

                                <form onSubmit={handleSubmit} className="space-y-6 flex-1 overflow-y-auto pr-2 -mr-2">
                                    {/* Title */}
                                    <div>
                                        <label className="block text-sm font-medium text-gray-300 mb-2">
                                            Headline *
                                        </label>
                                        <input
                                            type="text"
                                            required
                                            value={formData.title}
                                            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                            className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:border-accent-pink"
                                        />
                                    </div>

                                    {/* Excerpt */}
                                    <div>
                                        <label className="block text-sm font-medium text-gray-300 mb-2">
                                            Short Description *
                                        </label>
                                        <textarea
                                            required
                                            rows={2}
                                            value={formData.excerpt}
                                            onChange={(e) => setFormData({ ...formData, excerpt: e.target.value })}
                                            className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:border-accent-pink"
                                        />
                                    </div>

                                    {/* Content */}
                                    <div>
                                        <label className="block text-sm font-medium text-gray-300 mb-2">
                                            Full Content *
                                        </label>

                                        <QuillEditor
                                            ref={quillEditorRef}
                                            key={editingNews ? `edit-${editingNews.id}` : 'new-news'}
                                            value={formData.content}
                                            onChange={(content) => setFormData({ ...formData, content })}
                                        />
                                    </div>

                                    {/* Image */}
                                    <div>
                                        <label className="block text-sm font-medium text-gray-300 mb-2">
                                            Image
                                        </label>
                                        <div className="flex gap-4">
                                            <input
                                                type="text"
                                                value={formData.image}
                                                onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                                                placeholder="Image URL or upload below"
                                                className="flex-1 px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:border-accent-pink"
                                            />
                                            <label className="px-6 py-3 bg-gray-700 hover:bg-gray-600 text-white rounded-lg cursor-pointer transition">
                                                Upload
                                                <input
                                                    type="file"
                                                    accept="image/*"
                                                    onChange={handleImageUpload}
                                                    className="hidden"
                                                />
                                            </label>
                                        </div>
                                        {formData.image && (
                                            <img src={formData.image} alt="Preview" className="mt-4 h-32 rounded-lg object-cover" />
                                        )}
                                    </div>

                                    {/* Author & Category */}
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-300 mb-2">
                                                Author
                                            </label>
                                            <input
                                                type="text"
                                                value={formData.author}
                                                onChange={(e) => setFormData({ ...formData, author: e.target.value })}
                                                className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:border-accent-pink"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-300 mb-2">
                                                Category
                                            </label>
                                            <input
                                                type="text"
                                                value={formData.category}
                                                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                                                className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:border-accent-pink"
                                            />
                                        </div>
                                    </div>

                                    {/* Published */}
                                    <div className="flex items-center gap-3">
                                        <input
                                            type="checkbox"
                                            id="published"
                                            checked={formData.published}
                                            onChange={(e) => setFormData({ ...formData, published: e.target.checked })}
                                            className="w-5 h-5 rounded bg-gray-800 border-gray-700"
                                        />
                                        <label htmlFor="published" className="text-gray-300">
                                            Publish immediately
                                        </label>
                                    </div>

                                    {/* Actions */}
                                    <div className="flex gap-4 pt-4 flex-shrink-0">
                                        <button
                                            type="submit"
                                            className="flex-1 px-6 py-3 bg-accent-pink hover:bg-pink-600 text-white font-bold rounded-lg transition"
                                        >
                                            {editingNews ? 'Update Headline' : 'Create Headline'}
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setShowEditor(false)}
                                            className="px-6 py-3 bg-gray-700 hover:bg-gray-600 text-white font-bold rounded-lg transition"
                                        >
                                            Cancel
                                        </button>
                                    </div>
                                </form>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* Add these animations to your global CSS or Tailwind config */}
            <style>{`
                @keyframes fadeIn {
                    from { opacity: 0; }
                    to { opacity: 1; }
                }
                
                @keyframes scaleIn {
                    from { 
                        opacity: 0;
                        transform: scale(0.9);
                    }
                    to { 
                        opacity: 1;
                        transform: scale(1);
                    }
                }
                
                .animate-fadeIn {
                    animation: fadeIn 0.2s ease-out;
                }
                
                .animate-scaleIn {
                    animation: scaleIn 0.3s ease-out;
                }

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

export default NewsManagementPage;
