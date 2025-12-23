import React, { useEffect, useMemo, useState } from 'react';

const SLIDE_INTERVAL_MS = 5000;
const FADE_DURATION_MS = 4000;

const ArtilleryTycoonPage: React.FC = () => {
	// Load all images from the folder as URLs (Vite)
	const imageUrlList = useMemo(() => {
		const modules = import.meta.glob('../data/Artillery Tycoon/*.{png,jpg,jpeg,webp,gif}', { eager: true, as: 'url' }) as Record<string, string>;
		const entries = Object.entries(modules);
		// Sort by filename numeric order if present, otherwise by name
		entries.sort((a, b) => {
			const nameA = a[0].split('/').pop() || '';
			const nameB = b[0].split('/').pop() || '';
			const numA = parseInt(nameA);
			const numB = parseInt(nameB);
			if (!isNaN(numA) && !isNaN(numB)) return numA - numB;
			return nameA.localeCompare(nameB);
		});
		return entries.map(([, url]) => url);
	}, []);

	const [currentIndex, setCurrentIndex] = useState(0);
	const [prevIndex, setPrevIndex] = useState<number | null>(null);

	useEffect(() => {
		if (imageUrlList.length === 0) return;
		const timer = setInterval(() => {
			setPrevIndex(currentIndex);
			setCurrentIndex((idx) => (idx + 1) % imageUrlList.length);
		}, SLIDE_INTERVAL_MS);
		return () => clearInterval(timer);
	}, [currentIndex, imageUrlList.length]);

	return (
		<div className="relative min-h-[calc(100vh-5rem)]">{/* account for header height visually */}
			{/* Background slideshow */}
			<div className="absolute inset-0 -z-10 overflow-hidden">
				{/* Layered images for crossfade */}
				{imageUrlList.map((url, idx) => (
					<div
						key={url}
						className="absolute inset-0 bg-center bg-cover transition-opacity"
						style={{
							backgroundImage: `url(${url})`,
							opacity: idx === currentIndex ? 1 : idx === prevIndex ? 0 : 0,
							transitionDuration: `${FADE_DURATION_MS}ms`,
						}}
					/>
				))}

				{/* Dark overlay for readability */}
				<div className="absolute inset-0 bg-black/60" />
			</div>

			{/* Page content */}
			<div className="container mx-auto px-4 sm:px-6 lg:px-8 py-24">
				<div className="max-w-4xl">
					<h1 className="font-orbitron text-4xl sm:text-5xl font-extrabold text-white mb-6">Artillery Tycoon</h1>
					<p className="text-gray-200 text-lg leading-relaxed">
						Build, optimize, and command a thriving military-industrial empire. Automate production lines, manage logistics, and dominate the market.
					</p>

					<div className="mt-10 space-y-6 text-gray-200 max-w-3xl">
						<h2 className="font-orbitron text-2xl text-white">Want to know more about the game?</h2>
						<p>
							Artillery Tycoon puts you in command of a growing artillery empire. Build, manage, and expand your factory as you research cutting-edge weaponry, optimize production lines, and fulfill lucrative contracts for nations hungry for firepower.
						</p>
						<p>
							Test your creations on the proving grounds, fine-tune every design for maximum impact, and outsmart your competition with superior engineering and strategy.
						</p>
						<p>
							Success depends on your ability to balance innovation, efficiency, and business acumen. Will you rise as a visionary arms magnate, dominate the global weapons market, and redefine the future of warfare?
						</p>
						<p>
							Step into the world of Artillery Tycoon — where power, precision, and profit collide.
						</p>

						<h3 className="font-orbitron text-xl text-white pt-2">Ready to take command?</h3>
						<p>
							Put your skills to the test and grab the game now on our Steam!
						</p>

						<div className="pt-2">
							<a
								href="http://store.steampowered.com/app/3370510/Artillery_Tycoon/"
								target="_blank"
								rel="noopener noreferrer"
								className="inline-flex items-center gap-3 px-6 py-3 rounded-md bg-accent-pink text-white font-orbitron font-bold shadow-glow-pink hover:opacity-95 transition-opacity"
								aria-label="Open Artillery Tycoon on Steam"
							>
								<span>Play Now</span>
							</a>
						</div>
					</div>
				</div>
			</div>
		</div>
	);
};

export default ArtilleryTycoonPage;
