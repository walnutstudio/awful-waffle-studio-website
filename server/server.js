import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { authenticateToken, requireAdmin } from './middleware/auth.js';

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    credentials: true
}));
app.use(express.json());

// Health check endpoint
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', message: 'Backend server is running' });
});

/**
 * POST /api/auth/login
 * Authenticate user and return JWT token
 */
app.post('/api/auth/login', async (req, res) => {
    try {
        const { username, password } = req.body;

        // Validate input
        if (!username || !password) {
            return res.status(400).json({
                success: false,
                message: 'Username and password are required'
            });
        }

        // Check credentials against environment variables
        const isValidUsername = username === process.env.ADMIN_USERNAME;
        const isValidPassword = password === process.env.ADMIN_PASSWORD;

        if (!isValidUsername || !isValidPassword) {
            return res.status(401).json({
                success: false,
                message: 'Invalid username or password'
            });
        }

        // Generate JWT token
        const token = jwt.sign(
            {
                username: username,
                isAdmin: true
            },
            process.env.JWT_SECRET,
            { expiresIn: process.env.JWT_EXPIRES_IN || '24h' }
        );

        res.json({
            success: true,
            message: 'Login successful',
            token: token,
            user: {
                username: username,
                isAdmin: true
            }
        });

    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
});

/**
 * GET /api/auth/verify
 * Verify if the provided token is valid
 */
app.get('/api/auth/verify', authenticateToken, (req, res) => {
    res.json({
        success: true,
        user: {
            username: req.user.username,
            isAdmin: req.user.isAdmin
        }
    });
});

/**
 * POST /api/auth/logout
 * Logout endpoint (client-side token removal)
 */
app.post('/api/auth/logout', (req, res) => {
    // With JWT, logout is handled client-side by removing the token
    // This endpoint exists for consistency and future enhancements
    res.json({
        success: true,
        message: 'Logout successful'
    });
});

/**
 * GET /api/analytics/dashboard
 * Get dashboard statistics (admin only)
 * Returns real-time statistics calculated from backend data
 */
app.get('/api/analytics/dashboard', authenticateToken, requireAdmin, (req, res) => {
    try {
        const games = readGames();
        const blogs = readBlogs();

        // Calculate game statistics
        const releasedGames = games.filter(game => game.status === 'Released').length;
        const inDevelopmentGames = games.filter(game => game.status === 'In Development').length;
        const upcomingGames = games.filter(game => game.status === 'Upcoming').length;

        // Calculate blog statistics
        const liveBlogs = blogs.filter(blog => blog.published).length;

        // Calculate total counts
        const totalGames = games.length;
        const totalBlogs = blogs.length;
        const publishedGames = games.filter(game => game.published).length;
        const draftBlogs = blogs.filter(blog => !blog.published).length;

        res.json({
            success: true,
            data: {
                games: {
                    released: releasedGames,
                    inDevelopment: inDevelopmentGames,
                    upcoming: upcomingGames,
                    total: totalGames,
                    published: publishedGames
                },
                blogs: {
                    live: liveBlogs,
                    total: totalBlogs,
                    drafts: draftBlogs
                }
            }
        });
    } catch (error) {
        console.error('Error fetching dashboard statistics:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch dashboard statistics'
        });
    }
});

// ============================================
// BLOG MANAGEMENT ENDPOINTS
// ============================================

import { readFileSync, writeFileSync, existsSync, mkdirSync, unlinkSync, rmSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import multer from 'multer';
import { v4 as uuidv4 } from 'uuid';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const BLOGS_FILE = join(__dirname, 'data', 'blogs.json');
const UPLOADS_DIR = join(__dirname, 'uploads');

// Ensure uploads directory exists
if (!existsSync(UPLOADS_DIR)) {
    mkdirSync(UPLOADS_DIR, { recursive: true });
}

// Configure multer for image uploads
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, UPLOADS_DIR);
    },
    filename: (req, file, cb) => {
        const uniqueName = `${Date.now()}-${file.originalname}`;
        cb(null, uniqueName);
    }
});

const upload = multer({
    storage: storage,
    limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
    fileFilter: (req, file, cb) => {
        if (file.mimetype.startsWith('image/')) {
            cb(null, true);
        } else {
            cb(new Error('Only image files are allowed'));
        }
    }
});

// Helper functions for blog data management
const readBlogs = () => {
    try {
        const data = readFileSync(BLOGS_FILE, 'utf8');
        return JSON.parse(data);
    } catch (error) {
        console.error('Error reading blogs:', error);
        return [];
    }
};

const writeBlogs = (blogs) => {
    try {
        writeFileSync(BLOGS_FILE, JSON.stringify(blogs, null, 2), 'utf8');
        return true;
    } catch (error) {
        console.error('Error writing blogs:', error);
        return false;
    }
};

/**
 * GET /api/blogs
 * Get all published blogs (public endpoint)
 */
app.get('/api/blogs', (req, res) => {
    try {
        const blogs = readBlogs();
        // Only return published blogs for public access
        const publishedBlogs = blogs.filter(blog => blog.published);
        res.json({
            success: true,
            data: publishedBlogs
        });
    } catch (error) {
        console.error('Error fetching blogs:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch blogs'
        });
    }
});

/**
 * GET /api/blogs/all
 * Get all blogs including drafts (admin only)
 */
app.get('/api/blogs/all', authenticateToken, requireAdmin, (req, res) => {
    try {
        const blogs = readBlogs();
        res.json({
            success: true,
            data: blogs
        });
    } catch (error) {
        console.error('Error fetching all blogs:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch blogs'
        });
    }
});

/**
 * GET /api/blogs/:id
 * Get single blog by ID (public for published, admin for drafts)
 */
app.get('/api/blogs/:id', (req, res) => {
    try {
        const blogs = readBlogs();
        const blog = blogs.find(b => b.id === req.params.id);

        if (!blog) {
            return res.status(404).json({
                success: false,
                message: 'Blog not found'
            });
        }

        // If blog is not published, require authentication
        if (!blog.published) {
            // Check if user is authenticated
            const authHeader = req.headers['authorization'];
            const token = authHeader && authHeader.split(' ')[1];

            if (!token) {
                return res.status(404).json({
                    success: false,
                    message: 'Blog not found'
                });
            }

            try {
                jwt.verify(token, process.env.JWT_SECRET);
            } catch (err) {
                return res.status(404).json({
                    success: false,
                    message: 'Blog not found'
                });
            }
        }

        res.json({
            success: true,
            data: blog
        });
    } catch (error) {
        console.error('Error fetching blog:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch blog'
        });
    }
});

/**
 * POST /api/blogs
 * Create new blog (admin only)
 */
app.post('/api/blogs', authenticateToken, requireAdmin, (req, res) => {
    try {
        const { title, excerpt, content, image, author, category, published } = req.body;

        // Validate required fields
        if (!title || !excerpt || !content) {
            return res.status(400).json({
                success: false,
                message: 'Title, excerpt, and content are required'
            });
        }

        const blogs = readBlogs();
        const newBlog = {
            id: uuidv4(),
            title,
            excerpt,
            content,
            image: image || '',
            date: new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }),
            author: author || 'Admin',
            category: category || 'General',
            published: published !== undefined ? published : true,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };

        blogs.push(newBlog);

        if (writeBlogs(blogs)) {
            res.status(201).json({
                success: true,
                message: 'Blog created successfully',
                data: newBlog
            });
        } else {
            res.status(500).json({
                success: false,
                message: 'Failed to save blog'
            });
        }
    } catch (error) {
        console.error('Error creating blog:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to create blog'
        });
    }
});

/**
 * PUT /api/blogs/:id
 * Update existing blog (admin only)
 */
app.put('/api/blogs/:id', authenticateToken, requireAdmin, (req, res) => {
    try {
        const { title, excerpt, content, image, author, category, published } = req.body;
        const blogs = readBlogs();
        const blogIndex = blogs.findIndex(b => b.id === req.params.id);

        if (blogIndex === -1) {
            return res.status(404).json({
                success: false,
                message: 'Blog not found'
            });
        }

        // Update blog with new data
        const updatedBlog = {
            ...blogs[blogIndex],
            title: title || blogs[blogIndex].title,
            excerpt: excerpt || blogs[blogIndex].excerpt,
            content: content || blogs[blogIndex].content,
            image: image !== undefined ? image : blogs[blogIndex].image,
            author: author || blogs[blogIndex].author,
            category: category || blogs[blogIndex].category,
            published: published !== undefined ? published : blogs[blogIndex].published,
            updatedAt: new Date().toISOString()
        };

        blogs[blogIndex] = updatedBlog;

        if (writeBlogs(blogs)) {
            res.json({
                success: true,
                message: 'Blog updated successfully',
                data: updatedBlog
            });
        } else {
            res.status(500).json({
                success: false,
                message: 'Failed to update blog'
            });
        }
    } catch (error) {
        console.error('Error updating blog:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to update blog'
        });
    }
});

/**
 * DELETE /api/blogs/:id
 * Delete blog (admin only)
 */
app.delete('/api/blogs/:id', authenticateToken, requireAdmin, (req, res) => {
    try {
        const blogs = readBlogs();
        const blogIndex = blogs.findIndex(b => b.id === req.params.id);

        if (blogIndex === -1) {
            return res.status(404).json({
                success: false,
                message: 'Blog not found'
            });
        }

        const deletedBlog = blogs[blogIndex];
        blogs.splice(blogIndex, 1);

        // Delete associated image
        try {
            if (deletedBlog.image && deletedBlog.image.startsWith('/uploads/')) {
                const imagePath = join(__dirname, '..', deletedBlog.image);
                if (existsSync(imagePath)) {
                    unlinkSync(imagePath);
                    console.log(`Deleted blog image: ${imagePath}`);
                }
            }
        } catch (imageError) {
            console.warn('Error deleting blog image:', imageError);
            // Continue with blog deletion even if image deletion fails
        }

        if (writeBlogs(blogs)) {
            res.json({
                success: true,
                message: 'Blog and associated image deleted successfully',
                data: deletedBlog
            });
        } else {
            res.status(500).json({
                success: false,
                message: 'Failed to delete blog'
            });
        }
    } catch (error) {
        console.error('Error deleting blog:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to delete blog'
        });
    }
});

/**
 * POST /api/blogs/upload-image
 * Upload blog image (admin only)
 */
app.post('/api/blogs/upload-image', authenticateToken, requireAdmin, upload.single('image'), (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: 'No image file provided'
            });
        }

        // Return the URL path to the uploaded image
        const imageUrl = `/uploads/${req.file.filename}`;

        res.json({
            success: true,
            message: 'Image uploaded successfully',
            data: {
                url: imageUrl,
                filename: req.file.filename
            }
        });
    } catch (error) {
        console.error('Error uploading image:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to upload image'
        });
    }
});

// Serve uploaded files statically
app.use('/uploads', express.static(UPLOADS_DIR));


// ============================================
// GAME MANAGEMENT ENDPOINTS
// ============================================

const GAMES_FILE = join(__dirname, 'data', 'games.json');

// Helper function to read games
const readGames = () => {
    try {
        const data = readFileSync(GAMES_FILE, 'utf8');
        return JSON.parse(data);
    } catch (error) {
        console.error('Error reading games file:', error);
        return [];
    }
};

// Helper function to write games
const writeGames = (games) => {
    try {
        writeFileSync(GAMES_FILE, JSON.stringify(games, null, 2));
        return true;
    } catch (error) {
        console.error('Error writing games file:', error);
        return false;
    }
};

console.log('🎮 Registering games routes...');

// GET /api/games - Get all published games (public)
app.get('/api/games', (req, res) => {
    try {
        const games = readGames();
        const publishedGames = games.filter(game => game.published);

        res.json({
            success: true,
            data: publishedGames
        });
    } catch (error) {
        console.error('Error fetching games:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch games'
        });
    }
});
console.log('✅ Games routes registered successfully');

// GET /api/games/all - Get all games including unpublished (admin only)
app.get('/api/games/all', authenticateToken, requireAdmin, (req, res) => {
    try {
        const games = readGames();

        res.json({
            success: true,
            data: games
        });
    } catch (error) {
        console.error('Error fetching all games:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch games'
        });
    }
});

// GET /api/games/:id - Get single game by ID
app.get('/api/games/:id', (req, res) => {
    try {
        const games = readGames();
        const game = games.find(g => g.id === req.params.id);

        if (!game) {
            return res.status(404).json({
                success: false,
                message: 'Game not found'
            });
        }

        // If game is not published, require admin authentication
        if (!game.published) {
            const token = req.headers.authorization?.split(' ')[1];
            if (!token) {
                return res.status(403).json({
                    success: false,
                    message: 'This game is not published'
                });
            }

            try {
                const decoded = jwt.verify(token, process.env.JWT_SECRET);  // ✅ Correct
                if (!decoded.isAdmin) {
                    return res.status(403).json({
                        success: false,
                        message: 'This game is not published'
                    });
                }
            } catch (error) {
                return res.status(403).json({
                    success: false,
                    message: 'This game is not published'
                });
            }
        }

        res.json({
            success: true,
            data: game
        });
    } catch (error) {
        console.error('Error fetching game:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch game'
        });
    }
});

// POST /api/games - Create new game (admin only)
app.post('/api/games', authenticateToken, requireAdmin, (req, res) => {
    try {
        const { title, tagline, description, longDescription, genre, status, imageFolder, steamUrl, releaseDate, platforms, published } = req.body;

        // Validate required fields
        if (!title || !description) {
            return res.status(400).json({
                success: false,
                message: 'Title and description are required'
            });
        }

        const games = readGames();

        // Generate new ID
        const newId = String(Math.max(...games.map(g => parseInt(g.id) || 0), 0) + 1);

        const newGame = {
            id: newId,
            title,
            tagline: tagline || '',
            description,
            longDescription: longDescription || description,
            genre: genre || 'General',
            status: status || 'Upcoming',
            imageFolder: imageFolder || '',
            steamUrl: steamUrl || '#',
            releaseDate: releaseDate || 'TBA',
            platforms: platforms || ['PC'],
            published: published !== undefined ? published : true,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };

        games.push(newGame);

        if (writeGames(games)) {
            res.status(201).json({
                success: true,
                message: 'Game created successfully',
                data: newGame
            });
        } else {
            res.status(500).json({
                success: false,
                message: 'Failed to save game'
            });
        }
    } catch (error) {
        console.error('Error creating game:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to create game'
        });
    }
});

// PUT /api/games/:id - Update game (admin only)
app.put('/api/games/:id', authenticateToken, requireAdmin, (req, res) => {
    try {
        const games = readGames();
        const gameIndex = games.findIndex(g => g.id === req.params.id);

        if (gameIndex === -1) {
            return res.status(404).json({
                success: false,
                message: 'Game not found'
            });
        }

        const { title, tagline, description, longDescription, genre, status, imageFolder, steamUrl, releaseDate, platforms, published } = req.body;

        // Update game with new data
        games[gameIndex] = {
            ...games[gameIndex],
            ...(title && { title }),
            ...(tagline !== undefined && { tagline }),
            ...(description && { description }),
            ...(longDescription !== undefined && { longDescription }),
            ...(genre && { genre }),
            ...(status && { status }),
            ...(imageFolder !== undefined && { imageFolder }),
            ...(steamUrl !== undefined && { steamUrl }),
            ...(releaseDate && { releaseDate }),
            ...(platforms && { platforms }),
            ...(published !== undefined && { published }),
            updatedAt: new Date().toISOString()
        };

        if (writeGames(games)) {
            res.json({
                success: true,
                message: 'Game updated successfully',
                data: games[gameIndex]
            });
        } else {
            res.status(500).json({
                success: false,
                message: 'Failed to update game'
            });
        }
    } catch (error) {
        console.error('Error updating game:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to update game'
        });
    }
});

// DELETE /api/games/:id - Delete game (admin only)
app.delete('/api/games/:id', authenticateToken, requireAdmin, (req, res) => {
    try {
        const games = readGames();
        const gameIndex = games.findIndex(g => g.id === req.params.id);

        if (gameIndex === -1) {
            return res.status(404).json({
                success: false,
                message: 'Game not found'
            });
        }

        const deletedGame = games.splice(gameIndex, 1)[0];

        // Delete associated images
        try {
            // Delete game-specific image folder (e.g., /uploads/games/1/)
            const gameImagesDir = join(UPLOADS_DIR, 'games', deletedGame.id);
            if (existsSync(gameImagesDir)) {
                rmSync(gameImagesDir, { recursive: true, force: true });
                console.log(`Deleted game images folder: ${gameImagesDir}`);
            }

            // Delete main image if it's in uploads folder
            if (deletedGame.imageFolder && deletedGame.imageFolder.startsWith('/uploads/')) {
                const mainImagePath = join(__dirname, '..', deletedGame.imageFolder);
                if (existsSync(mainImagePath)) {
                    unlinkSync(mainImagePath);
                    console.log(`Deleted main image: ${mainImagePath}`);
                }
            }
        } catch (imageError) {
            console.warn('Error deleting game images:', imageError);
            // Continue with game deletion even if image deletion fails
        }

        if (writeGames(games)) {
            res.json({
                success: true,
                message: 'Game and associated images deleted successfully',
                data: deletedGame
            });
        } else {
            res.status(500).json({
                success: false,
                message: 'Failed to delete game'
            });
        }
    } catch (error) {
        console.error('Error deleting game:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to delete game'
        });
    }
});

// POST /api/games/upload-image - Upload game screenshot (admin only)
app.post('/api/games/upload-image', authenticateToken, requireAdmin, upload.single('image'), (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: 'No image file provided'
            });
        }

        // Return the relative path to the uploaded image (works with Vite proxy)
        const imageUrl = `/uploads/${req.file.filename}`;

        res.json({
            success: true,
            message: 'Image uploaded successfully',
            data: {
                url: imageUrl,
                filename: req.file.filename
            }
        });
    } catch (error) {
        console.error('Error uploading image:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to upload image'
        });
    }
});

// Configure multer for game-specific image uploads
const gameImagesStorage = multer.diskStorage({
    destination: (req, file, cb) => {
        const gameId = req.params.id;
        const gameUploadsDir = join(UPLOADS_DIR, 'games', gameId);

        // Create game-specific folder if it doesn't exist
        if (!existsSync(gameUploadsDir)) {
            mkdirSync(gameUploadsDir, { recursive: true });
        }

        cb(null, gameUploadsDir);
    },
    filename: (req, file, cb) => {
        const uniqueName = `${Date.now()}-${file.originalname}`;
        cb(null, uniqueName);
    }
});

const gameImagesUpload = multer({
    storage: gameImagesStorage,
    limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit per file
    fileFilter: (req, file, cb) => {
        if (file.mimetype.startsWith('image/')) {
            cb(null, true);
        } else {
            cb(new Error('Only image files are allowed'));
        }
    }
});

// POST /api/games/:id/upload-images - Upload multiple images for a specific game (admin only)
app.post('/api/games/:id/upload-images', authenticateToken, requireAdmin, gameImagesUpload.array('images', 10), (req, res) => {
    try {
        if (!req.files || req.files.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'No image files provided'
            });
        }

        const gameId = req.params.id;
        const games = readGames();
        const gameIndex = games.findIndex(g => g.id === gameId);

        if (gameIndex === -1) {
            return res.status(404).json({
                success: false,
                message: 'Game not found'
            });
        }

        // Generate URLs for uploaded images
        const uploadedImages = req.files.map(file => ({
            url: `/uploads/games/${gameId}/${file.filename}`,
            filename: file.filename,
            uploadedAt: new Date().toISOString()
        }));

        // Initialize images array if it doesn't exist
        if (!games[gameIndex].images) {
            games[gameIndex].images = [];
        }

        // Add new images to the game's images array
        games[gameIndex].images.push(...uploadedImages);
        games[gameIndex].updatedAt = new Date().toISOString();

        if (writeGames(games)) {
            res.json({
                success: true,
                message: `${req.files.length} image(s) uploaded successfully`,
                data: {
                    uploadedImages,
                    allImages: games[gameIndex].images
                }
            });
        } else {
            res.status(500).json({
                success: false,
                message: 'Failed to save image references'
            });
        }
    } catch (error) {
        console.error('Error uploading game images:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to upload images'
        });
    }
});

// DELETE /api/games/:id/images/:filename - Delete a specific image from a game (admin only)
app.delete('/api/games/:id/images/:filename', authenticateToken, requireAdmin, (req, res) => {
    try {
        const { id: gameId, filename } = req.params;
        const games = readGames();
        const gameIndex = games.findIndex(g => g.id === gameId);

        if (gameIndex === -1) {
            return res.status(404).json({
                success: false,
                message: 'Game not found'
            });
        }

        if (!games[gameIndex].images) {
            return res.status(404).json({
                success: false,
                message: 'No images found for this game'
            });
        }

        // Find and remove the image from the array
        const imageIndex = games[gameIndex].images.findIndex(img => img.filename === filename);

        if (imageIndex === -1) {
            return res.status(404).json({
                success: false,
                message: 'Image not found'
            });
        }

        // Remove the image from array
        const removedImage = games[gameIndex].images.splice(imageIndex, 1)[0];
        games[gameIndex].updatedAt = new Date().toISOString();

        // Try to delete the actual file
        const filePath = join(UPLOADS_DIR, 'games', gameId, filename);
        try {
            if (existsSync(filePath)) {
                unlinkSync(filePath);
            }
        } catch (fileError) {
            console.warn('Could not delete file:', fileError);
        }

        if (writeGames(games)) {
            res.json({
                success: true,
                message: 'Image deleted successfully',
                data: removedImage
            });
        } else {
            res.status(500).json({
                success: false,
                message: 'Failed to update game'
            });
        }
    } catch (error) {
        console.error('Error deleting game image:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to delete image'
        });
    }
});


// Error handling middleware
app.use((err, req, res, next) => {
    console.error('Server error:', err);
    res.status(500).json({
        success: false,
        message: 'Internal server error'
    });
});

// ============================================
// NEWS MANAGEMENT ENDPOINTS
// ============================================

const NEWS_FILE = join(__dirname, 'data', 'news.json');

// Helper function to read news
const readNews = () => {
    try {
        if (!existsSync(NEWS_FILE)) {
            return [];
        }
        const data = readFileSync(NEWS_FILE, 'utf8');
        return JSON.parse(data);
    } catch (error) {
        console.error('Error reading news file:', error);
        return [];
    }
};

// Helper function to write news
const writeNews = (news) => {
    try {
        writeFileSync(NEWS_FILE, JSON.stringify(news, null, 2));
        return true;
    } catch (error) {
        console.error('Error writing news file:', error);
        return false;
    }
};

console.log('📰 Registering news routes...');

// GET /api/news - Get all published news (public)
app.get('/api/news', (req, res) => {
    try {
        const news = readNews();
        const publishedNews = news.filter(item => item.published);
        // Sort by date descending
        publishedNews.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

        res.json({
            success: true,
            data: publishedNews
        });
    } catch (error) {
        console.error('Error fetching news:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch news'
        });
    }
});

// GET /api/news/all - Get all news (admin only)
app.get('/api/news/all', authenticateToken, requireAdmin, (req, res) => {
    try {
        const news = readNews();
        res.json({
            success: true,
            data: news
        });
    } catch (error) {
        console.error('Error fetching all news:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch news'
        });
    }
});

// GET /api/news/:id - Get single news item
app.get('/api/news/:id', (req, res) => {
    try {
        const news = readNews();
        const newsItem = news.find(n => n.id === req.params.id);

        if (!newsItem) {
            return res.status(404).json({
                success: false,
                message: 'News item not found'
            });
        }

        if (!newsItem.published) {
            const token = req.headers.authorization?.split(' ')[1];
            if (!token) {
                return res.status(403).json({ success: false, message: 'Access denied' });
            }
            try {
                jwt.verify(token, process.env.JWT_SECRET);
            } catch (err) {
                return res.status(403).json({ success: false, message: 'Access denied' });
            }
        }

        res.json({
            success: true,
            data: newsItem
        });
    } catch (error) {
        console.error('Error fetching news item:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch news item'
        });
    }
});

// POST /api/news - Create news item (admin only)
app.post('/api/news', authenticateToken, requireAdmin, (req, res) => {
    try {
        const { title, excerpt, content, image, author, category, published } = req.body;

        if (!title || !content) {
            return res.status(400).json({
                success: false,
                message: 'Title and content are required'
            });
        }

        const news = readNews();
        const newNewsItem = {
            id: uuidv4(),
            title,
            excerpt: excerpt || '',
            content,
            image: image || '',
            date: new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }),
            author: author || 'Admin',
            category: category || 'General',
            published: published !== undefined ? published : true,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };

        news.push(newNewsItem);

        if (writeNews(news)) {
            res.status(201).json({
                success: true,
                message: 'News created successfully',
                data: newNewsItem
            });
        } else {
            res.status(500).json({
                success: false,
                message: 'Failed to save news'
            });
        }
    } catch (error) {
        console.error('Error creating news:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to create news'
        });
    }
});

// PUT /api/news/:id - Update news item (admin only)
app.put('/api/news/:id', authenticateToken, requireAdmin, (req, res) => {
    try {
        const news = readNews();
        const index = news.findIndex(n => n.id === req.params.id);

        if (index === -1) {
            return res.status(404).json({
                success: false,
                message: 'News item not found'
            });
        }

        const { title, excerpt, content, image, author, category, published } = req.body;

        news[index] = {
            ...news[index],
            title: title || news[index].title,
            excerpt: excerpt !== undefined ? excerpt : news[index].excerpt,
            content: content || news[index].content,
            image: image !== undefined ? image : news[index].image,
            author: author || news[index].author,
            category: category || news[index].category,
            published: published !== undefined ? published : news[index].published,
            updatedAt: new Date().toISOString()
        };

        if (writeNews(news)) {
            res.json({
                success: true,
                message: 'News updated successfully',
                data: news[index]
            });
        } else {
            res.status(500).json({
                success: false,
                message: 'Failed to update news'
            });
        }
    } catch (error) {
        console.error('Error updating news:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to update news'
        });
    }
});

// DELETE /api/news/:id - Delete news item (admin only)
app.delete('/api/news/:id', authenticateToken, requireAdmin, (req, res) => {
    try {
        const news = readNews();
        const index = news.findIndex(n => n.id === req.params.id);

        if (index === -1) {
            return res.status(404).json({
                success: false,
                message: 'News item not found'
            });
        }

        const deletedItem = news.splice(index, 1)[0];

        // Try to delete image if exists
        try {
            if (deletedItem.image && deletedItem.image.startsWith('/uploads/')) {
                const imagePath = join(__dirname, '..', deletedItem.image);
                if (existsSync(imagePath)) {
                    unlinkSync(imagePath);
                }
            }
        } catch (e) {
            console.warn('Failed to delete news image:', e);
        }

        if (writeNews(news)) {
            res.json({
                success: true,
                message: 'News deleted successfully',
                data: deletedItem
            });
        } else {
            res.status(500).json({
                success: false,
                message: 'Failed to delete news'
            });
        }
    } catch (error) {
        console.error('Error deleting news:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to delete news'
        });
    }
});

// POST /api/news/upload-image - Upload news image (admin only)
app.post('/api/news/upload-image', authenticateToken, requireAdmin, upload.single('image'), (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: 'No image file provided'
            });
        }

        const imageUrl = `/uploads/${req.file.filename}`;

        res.json({
            success: true,
            message: 'Image uploaded successfully',
            data: {
                url: imageUrl,
                filename: req.file.filename
            }
        });
    } catch (error) {
        console.error('Error uploading image:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to upload image'
        });
    }
});

console.log('✅ News routes registered successfully');

// Global Error Handler
app.use((err, req, res, next) => {
    console.error('🔥 Global Error Handler:', err);

    if (err instanceof multer.MulterError) {
        if (err.code === 'LIMIT_FILE_SIZE') {
            return res.status(400).json({
                success: false,
                message: 'File is too large. Maximum size is 5MB.'
            });
        }
        return res.status(400).json({
            success: false,
            message: `Upload error: ${err.message}`
        });
    }

    res.status(500).json({
        success: false,
        message: 'Internal Server Error'
    });
});

// Start server
app.listen(PORT, () => {
    console.log(`🚀 Backend server running on http://localhost:${PORT}`);
    console.log(`📡 Frontend URL: ${process.env.FRONTEND_URL}`);
    console.log(`🔐 JWT Secret configured: ${process.env.JWT_SECRET ? 'Yes' : 'No'}`);

    // Check if server is actually listening
    // setTimeout(() => {
    //     console.log('⏰ Server still running after 2 seconds...');
    // }, 2000);

    // setInterval(() => {
    //     console.log('💓 Server heartbeat - still alive');
    // }, 5000);
});

// Add these error handlers to catch what's crashing the server
process.on('uncaughtException', (error) => {
    console.error('❌ UNCAUGHT EXCEPTION:', error);
    process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
    console.error('❌ UNHANDLED REJECTION at:', promise, 'reason:', reason);
    process.exit(1);
});
