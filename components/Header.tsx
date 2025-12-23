import React, { useState, useEffect } from 'react';
import { NavLink, Link } from 'react-router-dom';

const Header: React.FC = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinkClasses = "relative px-3 py-2 text-sm font-medium text-gray-300 transition-colors duration-300 outline-none focus:outline-none";
  const activeLinkClasses = "text-white";
  const inactiveLinkClasses = "hover:text-white";

  const getNavLinkClass = ({ isActive }: { isActive: boolean }) =>
    `${navLinkClasses} ${isActive ? activeLinkClasses : inactiveLinkClasses} group`;

  const NavLinkContent: React.FC<{ children: React.ReactNode, isActive: boolean }> = ({ children, isActive }) => (
    <>
      {children}
      <span className={`absolute bottom-0 left-0 w-full h-0.5 bg-accent-pink transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300 ease-out ${isActive ? 'scale-x-100' : ''}`} />
    </>
  );

  return (
    <>
      <header className={`sticky top-0 z-50 transition-all duration-300 ${isScrolled ? 'bg-black/50 backdrop-blur-lg shadow-2xl shadow-primary/20' : 'bg-transparent'}`}>
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            <Link to="/" className="flex items-center space-x-4 group">
              <span className="font-orbitron text-2xl font-bold tracking-wider text-white transition-colors duration-300 group-hover:text-gray-200">
                AWFUL WAFFLE STUDIO
              </span>
            </Link>

            <nav className="hidden md:flex items-center space-x-6">
              <NavLink to="/games/artillery-tycoon" className={getNavLinkClass} end>
                {({ isActive }) => <NavLinkContent isActive={isActive}>Artillery Tycoon</NavLinkContent>}
              </NavLink>
              <NavLink to="/" className={getNavLinkClass} end>
                {({ isActive }) => <NavLinkContent isActive={isActive}>Home</NavLinkContent>}
              </NavLink>
              <NavLink to="/games" className={getNavLinkClass}>
                {({ isActive }) => <NavLinkContent isActive={isActive}>Games</NavLinkContent>}
              </NavLink>
              <NavLink to="/services" className={getNavLinkClass}>
                {({ isActive }) => <NavLinkContent isActive={isActive}>Services</NavLinkContent>}
              </NavLink>
              <NavLink to="/blog" className={getNavLinkClass}>
                {({ isActive }) => <NavLinkContent isActive={isActive}>Blog</NavLinkContent>}
              </NavLink>
              <NavLink to="/news" className={getNavLinkClass}>
                {({ isActive }) => <NavLinkContent isActive={isActive}>News</NavLinkContent>}
              </NavLink>
              <NavLink to="/contact" className={getNavLinkClass}>
                {({ isActive }) => <NavLinkContent isActive={isActive}>Contact</NavLinkContent>}
              </NavLink>
              <NavLink to="/login" className={getNavLinkClass}>
                {({ isActive }) => <NavLinkContent isActive={isActive}>Login</NavLinkContent>}
              </NavLink>
            </nav>

            <div className="md:hidden">
              <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="inline-flex items-center justify-center p-2 rounded-md text-gray-400 hover:text-white hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-accent-pink">
                <span className="sr-only">Open main menu</span>
                <svg className="h-6 w-6" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16m-7 6h7" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className={`fixed top-0 right-0 h-full w-64 bg-dark-bg z-50 transform transition-transform duration-300 ease-in-out md:hidden ${isMenuOpen ? 'translate-x-0' : 'translate-x-full'}`} id="mobile-menu">
        <div className="flex justify-end p-4">
          <button onClick={() => setIsMenuOpen(false)} className="p-2 rounded-md text-gray-400 hover:text-white hover:bg-gray-800">
            <svg className="h-6 w-6" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
          <NavLink to="/" className={({ isActive }) => `block px-3 py-2 rounded-md text-base font-medium ${isActive ? 'bg-accent-pink text-white' : 'text-gray-300 hover:bg-gray-700 hover:text-white'}`} onClick={() => setIsMenuOpen(false)} end>Home</NavLink>
          <NavLink to="/services" className={({ isActive }) => `block px-3 py-2 rounded-md text-base font-medium ${isActive ? 'bg-accent-pink text-white' : 'text-gray-300 hover:bg-gray-700 hover:text-white'}`} onClick={() => setIsMenuOpen(false)}>Services</NavLink>
          <NavLink to="/blog" className={({ isActive }) => `block px-3 py-2 rounded-md text-base font-medium ${isActive ? 'bg-accent-pink text-white' : 'text-gray-300 hover:bg-gray-700 hover:text-white'}`} onClick={() => setIsMenuOpen(false)}>Blog</NavLink>
          <NavLink to="/news" className={({ isActive }) => `block px-3 py-2 rounded-md text-base font-medium ${isActive ? 'bg-accent-pink text-white' : 'text-gray-300 hover:bg-gray-700 hover:text-white'}`} onClick={() => setIsMenuOpen(false)}>News</NavLink>
          <NavLink to="/games" className={({ isActive }) => `block px-3 py-2 rounded-md text-base font-medium ${isActive ? 'bg-accent-pink text-white' : 'text-gray-300 hover:bg-gray-700 hover:text-white'}`} onClick={() => setIsMenuOpen(false)}>Games</NavLink>
          <NavLink to="/contact" className={({ isActive }) => `block px-3 py-2 rounded-md text-base font-medium ${isActive ? 'bg-accent-pink text-white' : 'text-gray-300 hover:bg-gray-700 hover:text-white'}`} onClick={() => setIsMenuOpen(false)}>Contact</NavLink>
          <NavLink to="/login" className={({ isActive }) => `block px-3 py-2 rounded-md text-base font-medium ${isActive ? 'bg-accent-pink text-white' : 'text-gray-300 hover:bg-gray-700 hover:text-white'}`} onClick={() => setIsMenuOpen(false)}>Login</NavLink>
        </div>
      </div>
      {isMenuOpen && <div className="fixed inset-0 bg-black/60 z-40 md:hidden" onClick={() => setIsMenuOpen(false)}></div>}
    </>
  );
};

export default Header;