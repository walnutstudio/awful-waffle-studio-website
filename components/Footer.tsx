import React from 'react';
import { Link } from 'react-router-dom';
import { TwitterIcon, DiscordIcon, YouTubeIcon, SteamIcon, FacebookIcon } from './icons/SocialIcons';

const Footer: React.FC = () => {
  return (
    <footer className="bg-dark-bg/50 mt-16 relative">
      <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-primary to-transparent"></div>
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-8 text-center md:text-left">

          <div className="lg:col-span-2 flex flex-col items-center md:items-start">
            <Link to="/" className="flex items-center space-x-3 group mb-4">
              <span className="font-orbitron text-xl font-bold tracking-wider text-white">
                AWFUL WAFFLE STUDIO
              </span>
            </Link>
            <p className="text-gray-400 max-w-md">Giving gamers the thrill of management, growth, and strategic mastery.</p>
          </div>

          <div >
            <h3 className="font-orbitron text-lg font-bold text-white tracking-wider mb-4">Quick Links</h3>
            <ul className="space-y-2">
              <li><Link to="/" className="text-gray-400 hover:text-accent-pink transition-colors">Home</Link></li>
              <li><Link to="/games" className="text-gray-400 hover:text-accent-pink transition-colors">Games</Link></li>
              <li><Link to="/services" className="text-gray-400 hover:text-accent-pink transition-colors">Services</Link></li>
              <li><Link to="/blog" className="text-gray-400 hover:text-accent-pink transition-colors">Blog</Link></li>
              <li><Link to="/contact" className="text-gray-400 hover:text-accent-pink transition-colors">Contact</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="font-orbitron text-lg font-bold text-white tracking-wider mb-4">Follow Us</h3>
            <div className="flex space-x-6 justify-center md:justify-start">
              <a href="https://www.facebook.com/profile.php?id=61576553700235" className="text-gray-400 hover:text-accent-pink-glow transition-colors transform hover:scale-110" aria-label="Facebook"><FacebookIcon className="h-6 w-6" /></a>
              <a href="https://x.com/Awfulwafflestud" className="text-gray-400 hover:text-accent-pink-glow transition-colors transform hover:scale-110" aria-label="Twitter"><TwitterIcon className="h-6 w-6" /></a>
              <a href="https://discord.gg/hVeycKsupn" className="text-gray-400 hover:text-accent-pink-glow transition-colors transform hover:scale-110" aria-label="Discord"><DiscordIcon className="h-6 w-6" /></a>
              <a href="https://www.youtube.com/@Awfulwafflestudio" className="text-gray-400 hover:text-accent-pink-glow transition-colors transform hover:scale-110" aria-label="YouTube"><YouTubeIcon className="h-6 w-6" /></a>
              <a href="https://store.steampowered.com/app/3370510/Artillery_Tycoon/" className="text-gray-400 hover:text-accent-pink-glow transition-colors transform hover:scale-110" aria-label="Steam"><SteamIcon className="h-6 w-6" /></a>
            </div>
          </div>
        </div>
        <div className="mt-12 border-t border-gray-800 pt-8 text-center text-gray-500 text-sm">
          <p>&copy; {new Date().getFullYear()} Awful Waffle Studio. All Rights Reserved.</p>
          <div className="mt-2 space-x-4">
            <Link to="/privacy" className="hover:text-white">Privacy Policy</Link>
            <span>&bull;</span>
            <Link to="/terms" className="hover:text-white">Terms of Service</Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;