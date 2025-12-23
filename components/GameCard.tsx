import React, { useState, useEffect, memo } from 'react';
import { Game } from '../types';
import { SteamIcon } from './icons/SocialIcons';
import GlareHover from './GlareHover';

interface GameCardProps {
  game: Game;
  variant?: 'minimal' | 'detailed' | 'list';
}

const statusColorMap: { [key: string]: { border: string; bg: string; text: string; shadow: string } } = {
  'Released': { border: 'border-green-400', bg: 'bg-green-500/10', text: 'text-green-300', shadow: 'shadow-green-500/50' },
  'In Development': { border: 'border-blue-400', bg: 'bg-blue-500/10', text: 'text-blue-300', shadow: 'shadow-blue-500/50' },
  'Upcoming': { border: 'border-purple-400', bg: 'bg-purple-500/10', text: 'text-purple-300', shadow: 'shadow-purple-500/50' },
};

const GameCard: React.FC<GameCardProps> = memo(({ game, variant = 'list' }) => {
  const statusClasses = statusColorMap[game.status] || { border: 'border-gray-400', bg: 'bg-gray-500/10', text: 'text-gray-300', shadow: 'shadow-gray-500/50' };

  // Helper function to normalize folder path
  const normalizeFolderPath = (folder: string) => {
    // Remove "data\" or "data/" prefix if present, normalize slashes
    let normalized = folder.replace(/^data[\\\/]/, '').replace(/\\/g, '/');
    // Encode folder name for URL (handles special characters like |)
    return encodeURIComponent(normalized);
  };

  // Helper function to check if a string is a direct image path (URL or /uploads/ path)
  const isDirectImagePath = (str: string): boolean => {
    return str.startsWith('http://') ||
      str.startsWith('https://') ||
      str.startsWith('/uploads/');
  };

  // Helper function to get image paths
  const getMainImage = () => {
    // First check for backend-uploaded images (new format with url property)
    if (game.images && game.images.length > 0) {
      const firstImage = game.images[0];
      // Handle both object format {url: string} and string format
      if (typeof firstImage === 'object' && firstImage.url) {
        return firstImage.url;
      } else if (typeof firstImage === 'string') {
        return firstImage;
      }
    }
    // Fall back to imageFolder
    if (game.imageFolder) {
      // If imageFolder is a direct image path (URL or /uploads/), use it directly
      if (isDirectImagePath(game.imageFolder)) {
        return game.imageFolder;
      }
      // Otherwise, treat it as a folder path
      const encodedFolder = normalizeFolderPath(game.imageFolder);
      // Try multiple variations: Main.png, main.png, main.jpg, Main.jpg
      return `/data/${encodedFolder}/Main.png`;
    }
    return '';
  };

  const getImages = () => {
    const allImages: string[] = [];

    // First add backend-uploaded images (new format with url property)
    if (game.images && game.images.length > 0) {
      game.images.forEach((img: any) => {
        // Handle both object format {url: string} and string format
        if (typeof img === 'object' && img.url) {
          allImages.push(img.url);
        } else if (typeof img === 'string') {
          allImages.push(img);
        }
      });
    }

    // Then add imageFolder-based images
    if (game.imageFolder) {
      // If imageFolder is a direct image path (URL or /uploads/), add it
      if (isDirectImagePath(game.imageFolder)) {
        // Only add if not already in allImages
        if (!allImages.includes(game.imageFolder)) {
          allImages.unshift(game.imageFolder); // Add at beginning as main image
        }
      } else {
        // Otherwise, treat it as a folder path
        const encodedFolder = normalizeFolderPath(game.imageFolder);
        // Start with Main.png (capital M, .png), then try other variations
        const folderImages = [
          `/data/${encodedFolder}/Main.png`,
          `/data/${encodedFolder}/main.png`,
          `/data/${encodedFolder}/Main.jpg`,
          `/data/${encodedFolder}/main.jpg`,
        ];
        // Add numbered images: 1.png, 2.png, 3.png, etc.
        const extensions = ['.png', '.jpg', '.jpeg'];
        for (let i = 1; i <= 20; i++) {
          for (const ext of extensions) {
            folderImages.push(`/data/${encodedFolder}/${i}${ext}`);
          }
        }
        // Add folder images that aren't already in allImages
        folderImages.forEach(img => {
          if (!allImages.includes(img)) {
            allImages.push(img);
          }
        });
      }
    }

    return allImages.length > 0 ? allImages : [];
  };

  // Image Carousel Component
  const ImageCarousel: React.FC<{ images: string[]; alt: string; className?: string; fallbackImage?: string }> = ({ images, alt, className = '', fallbackImage }) => {
    const [currentIndex, setCurrentIndex] = useState(0);
    const [failedImages, setFailedImages] = useState<Set<string>>(new Set());
    const [loadedImages, setLoadedImages] = useState<Set<string>>(new Set());

    // Preload images in the background to detect which ones exist
    useEffect(() => {
      // Preload all images in batches to detect which ones actually exist
      const preloadBatch = (batch: string[]) => {
        return batch.map((imgSrc) => {
          if (!imgSrc) return Promise.resolve(null);
          const img = new Image();
          return new Promise<string | null>((resolve) => {
            img.onload = () => {
              const fullSrc = img.src;
              setLoadedImages(prev => new Set([...prev, fullSrc, imgSrc]));
              resolve(fullSrc);
            };
            img.onerror = () => {
              setFailedImages(prev => new Set([...prev, imgSrc]));
              resolve(null);
            };
            img.src = imgSrc;
          });
        });
      };

      // Preload in batches to avoid overwhelming the browser
      const batchSize = 10;
      const batches: string[][] = [];
      for (let i = 0; i < images.length; i += batchSize) {
        batches.push(images.slice(i, i + batchSize));
      }

      // Load batches sequentially with small delays to avoid blocking
      batches.forEach((batch, batchIndex) => {
        setTimeout(() => {
          Promise.all(preloadBatch(batch));
        }, batchIndex * 100); // 100ms delay between batches
      });
    }, [images]);

    const validImages = images.filter(img => img && !failedImages.has(img));

    // Helper to normalize image paths for comparison (works with local paths, no internet needed)
    const normalizeImagePath = (imgPath: string): string => {
      if (!imgPath) return '';
      // Remove protocol and domain if present
      let path = imgPath;
      if (path.startsWith('http://') || path.startsWith('https://')) {
        try {
          const url = new URL(path);
          path = url.pathname;
        } catch {
          // If URL parsing fails, try to extract path manually
          const match = path.match(/https?:\/\/[^\/]+(\/.*)/);
          path = match ? match[1] : path;
        }
      }
      // Remove query params
      path = path.split('?')[0];
      // Normalize to lowercase
      return decodeURIComponent(path).toLowerCase();
    };

    // Helper to check if two image paths match (works with local paths, no internet needed)
    const imagesMatch = (img1: string, img2: string): boolean => {
      if (!img1 || !img2) return false;
      if (img1 === img2) return true;

      const path1 = normalizeImagePath(img1);
      const path2 = normalizeImagePath(img2);

      if (path1 === path2) return true;

      // Also check with/without leading slash
      const path1Alt = path1.startsWith('/') ? path1.substring(1) : `/${path1}`;
      const path2Alt = path2.startsWith('/') ? path2.substring(1) : `/${path2}`;
      return path1Alt === path2 || path1 === path2Alt || path1Alt === path2Alt;
    };

    const confirmedImagesMap = new Map<string, string>();

    // Build confirmed images map, deduplicating by normalized path
    validImages.forEach(img => {
      // Check if this image has been loaded
      const isLoaded = loadedImages.has(img) || Array.from(loadedImages).some(loaded => {
        if (typeof loaded !== 'string') return false;
        return imagesMatch(loaded, img);
      });

      if (isLoaded) {
        const normalized = normalizeImagePath(img);
        // Only keep the first occurrence of each normalized path
        if (!confirmedImagesMap.has(normalized)) {
          confirmedImagesMap.set(normalized, img);
        }
      }
    });

    // Convert map values to array, maintaining order of first occurrence
    const confirmedImages = Array.from(confirmedImagesMap.values());

    // Use confirmedImages for navigation - only navigate through images that actually exist
    const nextImage = (e: React.MouseEvent) => {
      e.stopPropagation();
      if (confirmedImages.length > 1) {
        setCurrentIndex((prev) => {
          // Find current image in confirmedImages
          const currentImg = validImages[prev];
          const currentConfirmedIdx = confirmedImages.indexOf(currentImg);
          const nextConfirmedIdx = (currentConfirmedIdx + 1) % confirmedImages.length;
          const nextImg = confirmedImages[nextConfirmedIdx];
          return validImages.indexOf(nextImg);
        });
      }
    };

    const prevImage = (e: React.MouseEvent) => {
      e.stopPropagation();
      if (confirmedImages.length > 1) {
        setCurrentIndex((prev) => {
          // Find current image in confirmedImages
          const currentImg = validImages[prev];
          const currentConfirmedIdx = confirmedImages.indexOf(currentImg);
          const prevConfirmedIdx = (currentConfirmedIdx - 1 + confirmedImages.length) % confirmedImages.length;
          const prevImg = confirmedImages[prevConfirmedIdx];
          return validImages.indexOf(prevImg);
        });
      }
    };

    const handleImageLoad = (e: React.SyntheticEvent<HTMLImageElement>) => {
      const imgSrc = e.currentTarget.src;
      // Extract the base path (remove protocol, domain, query params)
      let basePath = imgSrc;

      // For local paths, use them as-is; for full URLs, extract the pathname
      if (imgSrc.startsWith('http://') || imgSrc.startsWith('https://')) {
        try {
          const url = new URL(imgSrc);
          basePath = url.pathname;
        } catch {
          // If URL parsing fails, use the original src
          basePath = imgSrc.split('?')[0];
        }
      } else {
        // For relative paths, remove query params
        basePath = imgSrc.split('?')[0];
      }

      // Store all variations so we can match them later
      setLoadedImages(prev => {
        const newSet = new Set(prev);
        newSet.add(imgSrc);
        newSet.add(basePath);
        // Also add variations without leading slash
        if (basePath.startsWith('/')) {
          newSet.add(basePath.substring(1));
        }
        // Match back to original image paths
        images.forEach(originalImg => {
          if (!originalImg) return;
          const origPath = originalImg.startsWith('/') ? originalImg : `/${originalImg}`;
          const loadedPath = basePath.startsWith('/') ? basePath : `/${basePath}`;
          // Compare paths (case-insensitive for matching)
          if (origPath.toLowerCase() === loadedPath.toLowerCase()) {
            newSet.add(originalImg);
          }
        });
        return newSet;
      });
    };

    const handleImageError = (e: React.SyntheticEvent<HTMLImageElement>) => {
      const imgSrc = e.currentTarget.src;
      const baseUrl = imgSrc.split('?')[0]; // Remove query params
      const pathMatch = baseUrl.match(/\/(data\/[^?]+)$/);
      const relativePath = pathMatch ? pathMatch[1] : imgSrc;

      setFailedImages(prev => {
        const newFailed = new Set([...prev, imgSrc, relativePath]);
        // If current image failed, try to move to next valid image
        const remainingValid = validImages.filter(img => {
          const imgPath = img.includes('http') ? img : img;
          return !newFailed.has(imgPath) && !newFailed.has(img);
        });
        if (remainingValid.length > 0 && validImages[currentIndex] === imgSrc) {
          const nextValidIndex = validImages.findIndex(img => remainingValid.includes(img));
          if (nextValidIndex !== -1 && nextValidIndex !== currentIndex) {
            setTimeout(() => setCurrentIndex(nextValidIndex), 0);
          }
        }
        return newFailed;
      });
    };

    // Fallback if all images failed - only use fallback if it's a local path
    if (validImages.length === 0) {
      // Don't use external URLs as fallback if we're expecting local images
      const safeFallback = fallbackImage && !fallbackImage.startsWith('http') ? fallbackImage : '';
      return <img src={safeFallback || ''} alt={alt} className={className} loading="lazy" />;
    }

    // Determine which image to show - prefer confirmed images, fallback to validImages
    // Only use fallback if it's a local path (not external URL)
    const safeFallback = fallbackImage && !fallbackImage.startsWith('http') ? fallbackImage : null;
    const currentImageSrc = validImages[currentIndex] || safeFallback || '';
    const showNavigation = confirmedImages.length > 1;

    return (
      <div className="relative group/carousel w-full h-full">
        <img
          src={currentImageSrc}
          alt={alt}
          className={className}
          loading="lazy"
          onLoad={handleImageLoad}
          onError={handleImageError}
        />
        {/* Navigation Arrows - show only if we have multiple confirmed (loaded) images */}
        {showNavigation && (
          <>
            <button
              onClick={prevImage}
              className="absolute left-2 top-1/2 -translate-y-1/2 bg-black/60 hover:bg-black/80 text-white p-2 rounded-full opacity-0 group-hover/carousel:opacity-100 transition-opacity duration-300 z-10"
              aria-label="Previous image"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <button
              onClick={nextImage}
              className="absolute right-2 top-1/2 -translate-y-1/2 bg-black/60 hover:bg-black/80 text-white p-2 rounded-full opacity-0 group-hover/carousel:opacity-100 transition-opacity duration-300 z-10"
              aria-label="Next image"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>
            {/* Image Indicator - only show dots for confirmed (loaded) images */}
            <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex gap-1 opacity-0 group-hover/carousel:opacity-100 transition-opacity duration-300">
              {confirmedImages.map((img, idx) => {
                const currentImg = validImages[currentIndex];
                const isActive = img === currentImg;
                return (
                  <div
                    key={`${img}-${idx}`}
                    className={`h-1.5 rounded-full transition-all duration-300 ${isActive ? 'w-6 bg-accent-pink' : 'w-1.5 bg-white/50'
                      }`}
                  />
                );
              })}
            </div>
          </>
        )}
      </div>
    );
  };

  const StatusBadge: React.FC<{ status: string, isAbsolute: boolean }> = ({ status, isAbsolute }) => (
    <div className={`${isAbsolute ? 'absolute top-4 right-4' : ''} z-20`}>
      <span className={`text-xs font-bold px-3 py-1 rounded-full border ${statusClasses.border} ${statusClasses.bg} ${statusClasses.text}`}>
        {status}
      </span>
    </div>
  );

  if (variant === 'minimal') {
    const mainImage = getMainImage();
    return (
      <GlareHover className="cursor-target" borderRadius="12px" glareOpacity={0.3} glareAngle={-30} glareSize={300} transitionDuration={800}>
        <div className="group relative overflow-hidden rounded-xl aspect-[3/4] bg-black transition-all duration-300 transform hover:scale-105 hover:shadow-2xl hover:shadow-accent-pink/20">
          <div className="absolute inset-0 bg-gradient-to-b from-primary/20 to-secondary/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
          <img src={mainImage} alt={game.title} className="w-full h-full object-contain object-center transition-transform duration-500 ease-in-out group-hover:scale-110" loading="lazy" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/50 to-transparent" />
          <div className="absolute bottom-0 left-0 p-5 w-full">
            <h3 className="font-orbitron text-2xl font-bold text-white drop-shadow-md transition-all duration-300 group-hover:opacity-0 group-hover:translate-y-[-10px]">
              {game.title}
            </h3>
            {game.latestUpdate && (
              <div className="absolute bottom-5 left-5 right-5 opacity-0 transform translate-y-4 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300">
                <div className="mb-2">
                  <span className="text-accent-pink text-xs font-bold uppercase tracking-wider">Latest Update</span>
                </div>
                <p className="text-gray-200 text-sm leading-relaxed drop-shadow-lg">{game.latestUpdate}</p>
              </div>
            )}
            {!game.latestUpdate && (
              <p className="text-gray-300 text-sm opacity-0 transform translate-y-4 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300">{game.tagline}</p>
            )}
          </div>
        </div>
      </GlareHover>
    );
  }

  if (variant === 'detailed') {
    const images = getImages();
    const isValidSteamUrl = !!game.steamUrl && game.steamUrl.trim() !== '#';
    const steamCta = game.status === 'Upcoming' ? 'Wishlist on Steam' : 'Play Now';
    const isValidDetailsUrl = !!game.detailsUrl && game.detailsUrl.trim() !== '#';

    return (
      <GlareHover className="cursor-target" borderRadius="12px" glareOpacity={0.3} glareAngle={-30} glareSize={300} transitionDuration={800}>
        <div className="relative bg-black/30 rounded-xl overflow-hidden md:flex gap-8 p-1 border border-transparent transition-all duration-500 hover:border-accent-pink/50 hover:shadow-glow-pink">
          <div className="absolute -inset-px bg-gradient-to-r from-primary to-secondary rounded-xl opacity-0 hover:opacity-100 transition-opacity duration-500 -z-10"></div>
          <div className="md:w-1/3 flex-shrink-0 flex items-center justify-center">
            <div className="w-full max-w-full h-auto">
              <ImageCarousel images={images} alt={game.title} className="w-full h-auto rounded-lg shadow-lg object-contain" />
            </div>
          </div>
          <div className="md:w-2/3 mt-6 md:mt-0 relative p-6 md:p-2">
            <div className="md:hidden mb-3">
              <StatusBadge status={game.status} isAbsolute={false} />
            </div>
            <div className="hidden md:block">
              <StatusBadge status={game.status} isAbsolute={true} />
            </div>
            <h3 className="font-orbitron text-3xl font-bold text-white mb-2">{game.title}</h3>
            <p className="text-accent-pink font-semibold mb-4">{game.genre}</p>
            <p className="text-gray-300 mb-6 leading-relaxed">{game.longDescription}</p>
            <div className="flex items-center space-x-4">
              {game.status === 'Released' && isValidDetailsUrl && (
                <a href={game.detailsUrl} className="inline-flex items-center gap-2 px-6 py-3 bg-gray-700 text-white font-bold rounded-lg hover:bg-gray-600 transition-all duration-300 transform hover:scale-105 shadow-lg">
                  <span>View Details</span>
                </a>
              )}
              {isValidSteamUrl && (
                <a href={game.steamUrl} className="inline-flex items-center gap-2 px-6 py-3 bg-secondary text-white font-bold rounded-lg hover:bg-blue-500 transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-glow-blue">
                  <SteamIcon className="w-5 h-5" />
                  <span>{steamCta}</span>
                </a>
              )}
            </div>
            {(game.status === 'Upcoming' || game.status === 'In Development') && (
              <p className="text-sm text-gray-400 mt-4 font-orbitron tracking-wider">{game.releaseDate}</p>
            )}
          </div>
        </div>
      </GlareHover>
    );
  }

  // Default 'list' variant
  const images = getImages();
  const isValidSteamUrl = !!game.steamUrl && game.steamUrl.trim() !== '#';
  const showPlayCta = game.status === 'Released' || game.status === 'In Development';
  const steamCta = game.status === 'Upcoming' ? 'Wishlist on Steam' : (showPlayCta ? 'Play Now' : 'View Details');
  const isValidDetailsUrl = !!game.detailsUrl && game.detailsUrl.trim() !== '#';
  return (
    <GlareHover className="cursor-target" borderRadius="12px" glareOpacity={0.3} glareAngle={-30} glareSize={300} transitionDuration={800}>
      <div className="bg-gray-900/50 backdrop-blur-sm rounded-xl overflow-hidden group border border-gray-800 hover:border-secondary/50 transition-all duration-300 shadow-lg hover:shadow-secondary/20 transform hover:-translate-y-2">
        <div className="relative h-64 w-full overflow-hidden">
          <ImageCarousel images={images} alt={game.title} className="w-full h-full group-hover:opacity-90 transition-opacity duration-300" />
          <div className="absolute inset-0 bg-gradient-to-t from-gray-900 via-gray-900/50 to-transparent"></div>
          <div className="absolute bottom-4 left-4">
            <p className="text-secondary text-sm font-bold mb-1">{game.genre}</p>
            <h3 className="font-orbitron text-2xl font-bold text-white">{game.title}</h3>
          </div>
          <div className="absolute top-4 right-4 z-10">
            <StatusBadge status={game.status} isAbsolute={false} />
          </div>
        </div>
        <div className="p-6">
          <p className="text-gray-400 mb-4 h-12 overflow-hidden">{game.description}</p>
          <div className="flex justify-between items-center pt-4 border-t border-gray-800">
            <span className="text-xs text-gray-500 font-semibold uppercase tracking-wider">{game.releaseDate}</span>
            {isValidSteamUrl ? (
              <div className="flex items-center gap-3">
                {game.status === 'Released' && isValidDetailsUrl && (
                  <a href={game.detailsUrl} className="px-4 py-2 bg-gray-700 text-white font-bold text-sm rounded-md hover:bg-gray-600 transition-colors duration-300">
                    View Details
                  </a>
                )}
                <a href={game.steamUrl} className="px-4 py-2 bg-secondary text-white font-bold text-sm rounded-md hover:bg-blue-500 transition-colors duration-300 transform hover:scale-105 shadow-md hover:shadow-glow-blue">
                  {steamCta}
                </a>
              </div>
            ) : (
              game.status === 'Released' && isValidDetailsUrl ? (
                <a href={game.detailsUrl} className="px-4 py-2 bg-gray-700 text-white font-bold text-sm rounded-md hover:bg-gray-600 transition-colors duration-300">
                  View Details
                </a>
              ) : null
            )}
          </div>
        </div>
      </div>
    </GlareHover>
  );
});

GameCard.displayName = 'GameCard';

export default GameCard;