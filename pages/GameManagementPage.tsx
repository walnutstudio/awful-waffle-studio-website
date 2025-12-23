import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

interface GameImage {
    url: string;
    filename: string;
    uploadedAt: string;
}

interface Game {
    id: string;
    title: string;
    tagline: string;
    description: string;
    longDescription: string;
    genre: string;
    status: string;
    imageFolder: string;
    images?: GameImage[];
    steamUrl: string;
    releaseDate: string;
    platforms: string[];
    published: boolean;
    createdAt: string;
    updatedAt: string;
}

const GameManagementPage: React.FC = () => {
    const navigate = useNavigate();
    const [games, setGames] = useState<Game[]>([]);
    const [loading, setLoading] = useState(true);
    const [showEditor, setShowEditor] = useState(false);
    const [editingGame, setEditingGame] = useState<Game | null>(null);

    // Delete confirmation state
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

    // Multi-image upload state
    const [gameImages, setGameImages] = useState<GameImage[]>([]);
    const [uploadingImages, setUploadingImages] = useState(false);
    const [pendingImages, setPendingImages] = useState<File[]>([]); // For new game creation
    const [pendingImagePreviews, setPendingImagePreviews] = useState<string[]>([]); // Preview URLs
    const [gameToDelete, setGameToDelete] = useState<Game | null>(null);

    // Form state
    const [formData, setFormData] = useState({
        title: '',
        tagline: '',
        description: '',
        longDescription: '',
        genre: '',
        status: 'Upcoming',
        imageFolder: '',
        steamUrl: '',
        releaseDate: '',
        platforms: 'PC, Steam',
        published: true
    });

    useEffect(() => {
        fetchGames();
    }, []);

    const fetchGames = async () => {
        try {
            const token = localStorage.getItem('authToken');
            const response = await fetch('/api/games/all', {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            const data = await response.json();

            if (data.success) {
                setGames(data.data);
            }
        } catch (error) {
            console.error('Error fetching games:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleCreate = () => {
        setEditingGame(null);
        setGameImages([]);
        setPendingImages([]);
        setPendingImagePreviews([]);
        setFormData({
            title: '',
            tagline: '',
            description: '',
            longDescription: '',
            genre: '',
            status: 'Upcoming',
            imageFolder: '',
            steamUrl: '',
            releaseDate: '',
            platforms: 'PC, Steam',
            published: true
        });
        setShowEditor(true);
    };

    const handleEdit = (game: Game) => {
        setEditingGame(game);
        setGameImages(game.images || []);
        setFormData({
            title: game.title,
            tagline: game.tagline,
            description: game.description,
            longDescription: game.longDescription,
            genre: game.genre,
            status: game.status,
            imageFolder: game.imageFolder,
            steamUrl: game.steamUrl,
            releaseDate: game.releaseDate,
            platforms: game.platforms.join(', '),
            published: game.published
        });
        setShowEditor(true);
    };

    const handleDeleteClick = (game: Game) => {
        setGameToDelete(game);
        setShowDeleteConfirm(true);
    };

    const confirmDelete = async () => {
        if (!gameToDelete) return;

        try {
            const token = localStorage.getItem('authToken');
            const response = await fetch(`/api/games/${gameToDelete.id}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            const data = await response.json();
            if (data.success) {
                setShowDeleteConfirm(false);
                setGameToDelete(null);
                fetchGames();
            }
        } catch (error) {
            console.error('Error deleting game:', error);
            alert('Failed to delete game');
        }
    };

    const cancelDelete = () => {
        setShowDeleteConfirm(false);
        setGameToDelete(null);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        try {
            const token = localStorage.getItem('authToken');
            const url = editingGame ? `/api/games/${editingGame.id}` : '/api/games';
            const method = editingGame ? 'PUT' : 'POST';

            // Convert platforms string to array
            const platformsArray = formData.platforms.split(',').map(p => p.trim());

            const response = await fetch(url, {
                method,
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    ...formData,
                    platforms: platformsArray
                })
            });

            const data = await response.json();

            if (data.success) {
                // If this is a new game and we have pending images, upload them
                if (!editingGame && pendingImages.length > 0) {
                    const newGameId = data.data.id;
                    setUploadingImages(true);

                    const formDataUpload = new FormData();
                    pendingImages.forEach(file => {
                        formDataUpload.append('images', file);
                    });

                    try {
                        const uploadResponse = await fetch(`/api/games/${newGameId}/upload-images`, {
                            method: 'POST',
                            headers: {
                                'Authorization': `Bearer ${token}`
                            },
                            body: formDataUpload
                        });

                        const uploadData = await uploadResponse.json();
                        if (!uploadData.success) {
                            console.warn('Some images may not have been uploaded:', uploadData.message);
                        }
                    } catch (uploadError) {
                        console.error('Error uploading images:', uploadError);
                    } finally {
                        setUploadingImages(false);
                    }
                }

                // Clean up pending images previews
                pendingImagePreviews.forEach(url => URL.revokeObjectURL(url));
                setPendingImages([]);
                setPendingImagePreviews([]);

                setShowEditor(false);
                fetchGames();
            } else {
                alert(data.message || 'Failed to save game');
            }
        } catch (error) {
            console.error('Error saving game:', error);
            alert('Failed to save game');
        }
    };

    const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const formDataUpload = new FormData();
        formDataUpload.append('image', file);

        try {
            const token = localStorage.getItem('authToken');
            const response = await fetch('/api/games/upload-image', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`
                },
                body: formDataUpload
            });

            const data = await response.json();
            if (data.success) {
                setFormData(prev => ({ ...prev, imageFolder: data.data.url }));
            } else {
                alert('Failed to upload image');
            }
        } catch (error) {
            console.error('Error uploading image:', error);
            alert('Failed to upload image');
        }
    };

    // Multi-image upload handler
    const handleMultiImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = e.target.files;
        if (!files || files.length === 0) return;

        // If editing an existing game, upload directly to server
        if (editingGame) {
            setUploadingImages(true);
            const formDataUpload = new FormData();

            for (let i = 0; i < files.length; i++) {
                formDataUpload.append('images', files[i]);
            }

            try {
                const token = localStorage.getItem('authToken');
                const response = await fetch(`/api/games/${editingGame.id}/upload-images`, {
                    method: 'POST',
                    headers: {
                        'Authorization': `Bearer ${token}`
                    },
                    body: formDataUpload
                });

                const data = await response.json();
                if (data.success) {
                    setGameImages(data.data.allImages);
                    // Update the editing game with new images
                    setEditingGame(prev => prev ? { ...prev, images: data.data.allImages } : null);
                } else {
                    alert(data.message || 'Failed to upload images');
                }
            } catch (error) {
                console.error('Error uploading images:', error);
                alert('Failed to upload images');
            } finally {
                setUploadingImages(false);
                e.target.value = '';
            }
        } else {
            // For new games, store files locally and create preview URLs
            const newFiles: File[] = Array.from(files);
            const newPreviews: string[] = newFiles.map(file => URL.createObjectURL(file));

            setPendingImages(prev => [...prev, ...newFiles]);
            setPendingImagePreviews(prev => [...prev, ...newPreviews]);
            e.target.value = '';
        }
    };

    // Delete image handler (works for both existing and pending images)
    const handleDeleteImage = async (filename: string, isPending: boolean = false, pendingIndex?: number) => {
        if (isPending && pendingIndex !== undefined) {
            // Delete pending image (for new games)
            URL.revokeObjectURL(pendingImagePreviews[pendingIndex]);
            setPendingImages(prev => prev.filter((_, i) => i !== pendingIndex));
            setPendingImagePreviews(prev => prev.filter((_, i) => i !== pendingIndex));
            return;
        }

        if (!editingGame) return;

        if (!confirm('Are you sure you want to delete this image?')) return;

        try {
            const token = localStorage.getItem('authToken');
            const response = await fetch(`/api/games/${editingGame.id}/images/${filename}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            const data = await response.json();
            if (data.success) {
                setGameImages(prev => prev.filter(img => img.filename !== filename));
            } else {
                alert(data.message || 'Failed to delete image');
            }
        } catch (error) {
            console.error('Error deleting image:', error);
            alert('Failed to delete image');
        }
    };

    return (
        <div className="min-h-screen pt-20 pb-20 bg-dark-bg">
            <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                {/* Header */}
                {/* Header */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-6 md:gap-0">
                    <div>
                        <h1 className="text-3xl md:text-4xl font-black text-white font-orbitron tracking-wider mb-2">
                            GAME <span className="text-accent-pink">MANAGEMENT</span>
                        </h1>
                        <p className="text-gray-400">Manage your game portfolio</p>
                    </div>
                    <div className="flex flex-col sm:flex-row gap-4 w-full md:w-auto">
                        <button
                            onClick={handleCreate}
                            className="px-6 py-3 bg-accent-pink hover:bg-pink-600 text-white font-bold rounded-lg shadow-lg transform transition hover:scale-105 duration-200 uppercase tracking-wide flex justify-center items-center gap-2"
                        >
                            <span className="text-xl">+</span> New Game
                        </button>
                        <button
                            onClick={() => navigate('/dashboard')}
                            className="px-6 py-3 bg-gray-700 hover:bg-gray-600 text-white font-bold rounded-lg shadow-lg transform transition hover:scale-105 duration-200 text-center"
                        >
                            Back to Dashboard
                        </button>
                    </div>
                </div>

                {/* Game List */}
                {loading ? (
                    <div className="text-center py-20">
                        <div className="text-xl text-gray-400">Loading games...</div>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 gap-4">
                        {games.map((game) => (
                            <div
                                key={game.id}
                                className="bg-gray-900/50 backdrop-blur border border-gray-800 rounded-xl p-6 hover:border-gray-700 transition-all"
                            >
                                <div className="flex flex-col sm:flex-row items-start justify-between gap-4">
                                    <div className="flex-1 w-full">
                                        <div className="flex flex-wrap items-center gap-3 mb-2">
                                            <h3 className="text-xl font-bold text-white break-words">{game.title}</h3>
                                            <span className={`text-xs px-2 py-1 rounded shrink-0 ${game.status === 'Released' ? 'bg-green-500/20 text-green-300' :
                                                game.status === 'In Development' ? 'bg-blue-500/20 text-blue-300' :
                                                    'bg-purple-500/20 text-purple-300'
                                                }`}>
                                                {game.status}
                                            </span>
                                            {!game.published && (
                                                <span className="bg-yellow-500/20 text-yellow-300 text-xs px-2 py-1 rounded shrink-0">
                                                    DRAFT
                                                </span>
                                            )}
                                        </div>
                                        <p className="text-gray-400 mb-2">{game.description}</p>
                                        <div className="flex flex-wrap gap-4 text-sm text-gray-500">
                                            <span>{game.genre}</span>
                                            <span className="hidden sm:inline">•</span>
                                            <span>{game.releaseDate}</span>
                                            <span className="hidden sm:inline">•</span>
                                            <span>{game.platforms.join(', ')}</span>
                                        </div>
                                    </div>
                                    <div className="flex gap-2 w-full sm:w-auto sm:ml-4 justify-end">
                                        <button
                                            onClick={() => handleEdit(game)}
                                            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition flex-1 sm:flex-none justify-center"
                                        >
                                            Edit
                                        </button>
                                        <button
                                            onClick={() => handleDeleteClick(game)}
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
                {showDeleteConfirm && gameToDelete && (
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
                                DELETE GAME?
                            </h2>

                            {/* Game Info */}
                            <div className="bg-gray-800/50 rounded-lg p-4 mb-6 border border-gray-700">
                                <p className="text-white font-bold mb-1">{gameToDelete.title}</p>
                                <p className="text-gray-400 text-sm">{gameToDelete.description}</p>
                            </div>

                            {/* Warning Message */}
                            <p className="text-gray-300 text-center mb-8">
                                This action <span className="text-red-400 font-bold">cannot be undone</span>. The game will be permanently removed from your portfolio.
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
                                    Delete Game
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {/* Editor Modal */}
                {showEditor && (
                    <div className="fixed inset-0 bg-black/80 flex items-start justify-center z-50 p-4 overflow-y-auto">
                        <div className="bg-gray-900 rounded-xl p-8 max-w-4xl w-full my-8 border border-gray-800 max-h-[90vh] overflow-y-auto">
                            <h2 className="text-2xl font-bold text-white font-orbitron mb-6 sticky top-0 bg-gray-900 pb-4 border-b border-gray-800">
                                {editingGame ? 'Edit Game' : 'Create New Game'}
                            </h2>

                            <form onSubmit={handleSubmit} className="space-y-6">
                                {/* Title */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-300 mb-2">
                                        Title *
                                    </label>
                                    <input
                                        type="text"
                                        required
                                        value={formData.title}
                                        onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                        className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:border-accent-pink"
                                    />
                                </div>

                                {/* Tagline */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-300 mb-2">
                                        Tagline
                                    </label>
                                    <input
                                        type="text"
                                        value={formData.tagline}
                                        onChange={(e) => setFormData({ ...formData, tagline: e.target.value })}
                                        className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:border-accent-pink"
                                    />
                                </div>

                                {/* Description */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-300 mb-2">
                                        Short Description *
                                    </label>
                                    <textarea
                                        required
                                        rows={2}
                                        value={formData.description}
                                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                        className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:border-accent-pink"
                                    />
                                </div>

                                {/* Long Description */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-300 mb-2">
                                        Long Description
                                    </label>
                                    <textarea
                                        rows={4}
                                        value={formData.longDescription}
                                        onChange={(e) => setFormData({ ...formData, longDescription: e.target.value })}
                                        className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:border-accent-pink"
                                    />
                                </div>

                                {/* Genre & Status */}
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-300 mb-2">
                                            Genre
                                        </label>
                                        <input
                                            type="text"
                                            value={formData.genre}
                                            onChange={(e) => setFormData({ ...formData, genre: e.target.value })}
                                            className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:border-accent-pink"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-300 mb-2">
                                            Status *
                                        </label>
                                        <select
                                            required
                                            value={formData.status}
                                            onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                                            className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:border-accent-pink"
                                        >
                                            <option value="Released">Released</option>
                                            <option value="In Development">In Development</option>
                                            <option value="Upcoming">Upcoming</option>
                                        </select>
                                    </div>
                                </div>

                                {/* Release Date & Steam URL */}
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-300 mb-2">
                                            Release Date
                                        </label>
                                        <input
                                            type="text"
                                            value={formData.releaseDate}
                                            onChange={(e) => setFormData({ ...formData, releaseDate: e.target.value })}
                                            placeholder="e.g., April 2025"
                                            className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:border-accent-pink"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-300 mb-2">
                                            Steam URL
                                        </label>
                                        <input
                                            type="text"
                                            value={formData.steamUrl}
                                            onChange={(e) => setFormData({ ...formData, steamUrl: e.target.value })}
                                            className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:border-accent-pink"
                                        />
                                    </div>
                                </div>

                                {/* Platforms */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-300 mb-2">
                                        Platforms (comma-separated)
                                    </label>
                                    <input
                                        type="text"
                                        value={formData.platforms}
                                        onChange={(e) => setFormData({ ...formData, platforms: e.target.value })}
                                        placeholder="e.g., PC, Steam, Console"
                                        className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:border-accent-pink"
                                    />
                                </div>

                                {/* Image */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-300 mb-2">
                                        Main Image / Cover
                                    </label>
                                    <div className="flex gap-4">
                                        <input
                                            type="text"
                                            value={formData.imageFolder}
                                            onChange={(e) => setFormData({ ...formData, imageFolder: e.target.value })}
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
                                    {formData.imageFolder && (
                                        <img src={formData.imageFolder} alt="Preview" className="mt-4 h-32 rounded-lg object-cover" />
                                    )}
                                </div>

                                {/* Multi-Image Gallery - Works for both new and existing games */}
                                <div className="border-t border-gray-700 pt-6">
                                    <label className="block text-sm font-medium text-gray-300 mb-2">
                                        Game Screenshots Gallery
                                        <span className="text-gray-500 text-xs ml-2">
                                            {editingGame ? '(Upload multiple images for this game)' : '(Images will be uploaded when you save the game)'}
                                        </span>
                                    </label>

                                    {/* Upload Button */}
                                    <div className="mb-4">
                                        <label className={`inline-flex items-center gap-2 px-6 py-3 ${uploadingImages ? 'bg-gray-600' : 'bg-blue-600 hover:bg-blue-700'} text-white rounded-lg cursor-pointer transition`}>
                                            {uploadingImages ? (
                                                <>
                                                    <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                                                    </svg>
                                                    Uploading...
                                                </>
                                            ) : (
                                                <>
                                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
                                                    </svg>
                                                    Add Screenshots
                                                </>
                                            )}
                                            <input
                                                type="file"
                                                accept="image/*"
                                                multiple
                                                onChange={handleMultiImageUpload}
                                                className="hidden"
                                                disabled={uploadingImages}
                                            />
                                        </label>
                                        <span className="text-gray-500 text-sm ml-3">Select multiple images at once</span>
                                    </div>

                                    {/* Image Grid - Show existing images (for editing) or pending images (for new games) */}
                                    {editingGame ? (
                                        // Existing game - show uploaded images
                                        gameImages.length > 0 ? (
                                            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                                                {gameImages.map((image, index) => (
                                                    <div key={image.filename} className="relative group">
                                                        <img
                                                            src={image.url}
                                                            alt={`Screenshot ${index + 1}`}
                                                            className="w-full h-24 object-cover rounded-lg border border-gray-700"
                                                        />
                                                        <button
                                                            type="button"
                                                            onClick={() => handleDeleteImage(image.filename)}
                                                            className="absolute top-1 right-1 p-1 bg-red-600 hover:bg-red-700 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                                                            title="Delete image"
                                                        >
                                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                                                            </svg>
                                                        </button>
                                                    </div>
                                                ))}
                                            </div>
                                        ) : (
                                            <div className="text-gray-500 text-sm border border-dashed border-gray-700 rounded-lg p-6 text-center">
                                                No screenshots uploaded yet. Click "Add Screenshots" to upload images.
                                            </div>
                                        )
                                    ) : (
                                        // New game - show pending images with previews
                                        pendingImagePreviews.length > 0 ? (
                                            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                                                {pendingImagePreviews.map((previewUrl, index) => (
                                                    <div key={index} className="relative group">
                                                        <img
                                                            src={previewUrl}
                                                            alt={`Pending Screenshot ${index + 1}`}
                                                            className="w-full h-24 object-cover rounded-lg border border-blue-700/50"
                                                        />
                                                        <div className="absolute bottom-1 left-1 px-2 py-0.5 bg-blue-600/80 text-white text-xs rounded">
                                                            Pending
                                                        </div>
                                                        <button
                                                            type="button"
                                                            onClick={() => handleDeleteImage('', true, index)}
                                                            className="absolute top-1 right-1 p-1 bg-red-600 hover:bg-red-700 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                                                            title="Remove image"
                                                        >
                                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                                                            </svg>
                                                        </button>
                                                    </div>
                                                ))}
                                            </div>
                                        ) : (
                                            <div className="text-gray-500 text-sm border border-dashed border-gray-700 rounded-lg p-6 text-center">
                                                No screenshots added yet. Click "Add Screenshots" to select images.
                                                <br />
                                                <span className="text-blue-400 text-xs">Images will be uploaded when you save the game.</span>
                                            </div>
                                        )
                                    )}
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
                                <div className="flex gap-4 pt-4">
                                    <button
                                        type="submit"
                                        className="flex-1 px-6 py-3 bg-accent-pink hover:bg-pink-600 text-white font-bold rounded-lg transition"
                                    >
                                        {editingGame ? 'Update Game' : 'Create Game'}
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
            `}</style>
        </div>
    );
};

export default GameManagementPage;