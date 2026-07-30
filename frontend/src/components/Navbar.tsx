/**
 * Navbar.tsx
 * Landing page navigation — logo, links, Launch App CTA button.
 * Sticky, blurs on scroll, transparent → white transition.
 */

import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'bg-white/90 backdrop-blur-md shadow-card border-b border-slate-100'
          : 'bg-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">

        {/* Logo */}
        <Link to="/" className="flex items-center gap-2.5 flex-shrink-0" aria-label="HeatOps home">
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center shadow-sm">
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
              <path d="M9 2C9 2 5 6 5 10a4 4 0 008 0C13 6 9 2 9 2z" fill="white" opacity="0.9"/>
              <path d="M9 7C9 7 7 9.5 7 11a2 2 0 004 0C11 9.5 9 7 9 7z" fill="white"/>
            </svg>
          </div>
          <span className={`font-bold text-base tracking-tight ${scrolled ? 'text-slate-900' : 'text-white'}`}>
            HeatOps
          </span>
        </Link>

        {/* Desktop nav links */}
        <nav className="hidden md:flex items-center gap-8" aria-label="Main navigation">
          {['Product', 'How it Works', 'About'].map((item) => (
            <a
              key={item}
              href={`#${item.toLowerCase().replace(/\s+/g, '-')}`}
              className={`text-sm font-medium transition-colors ${
                scrolled
                  ? 'text-slate-600 hover:text-slate-900'
                  : 'text-white/80 hover:text-white'
              }`}
            >
              {item}
            </a>
          ))}
        </nav>

        {/* CTA */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/auth')}
            className={`hidden sm:block text-sm font-medium transition-colors ${
              scrolled ? 'text-slate-600 hover:text-slate-900' : 'text-white/80 hover:text-white'
            }`}
          >
            Sign in
          </button>
          <button
            onClick={() => navigate('/auth')}
            className="flex items-center gap-2 bg-[#c8f135] hover:bg-[#b8e020] text-slate-900 font-bold text-sm px-4 py-2 rounded-full transition-all duration-150 shadow-sm hover:shadow-md"
            aria-label="Launch HeatOps app"
          >
            Launch App
            <span className="w-5 h-5 rounded-full bg-slate-900 flex items-center justify-center flex-shrink-0" aria-hidden="true">
              <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                <path d="M2 8L8 2M8 2H4M8 2V6" stroke="white" strokeWidth="1.5" strokeLinecap="round"/>
              </svg>
            </span>
          </button>

          {/* Mobile hamburger */}
          <button
            className="md:hidden p-2 rounded-lg"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle menu"
            aria-expanded={menuOpen}
          >
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
              <path
                d={menuOpen ? 'M4 4l12 12M16 4L4 16' : 'M3 5h14M3 10h14M3 15h14'}
                stroke={scrolled ? '#263238' : 'white'}
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="md:hidden bg-white border-t border-slate-100 px-4 py-4 space-y-3">
          {['Product', 'How it Works', 'About'].map((item) => (
            <a
              key={item}
              href={`#${item.toLowerCase().replace(/\s+/g, '-')}`}
              className="block text-sm font-medium text-slate-700 py-1"
              onClick={() => setMenuOpen(false)}
            >
              {item}
            </a>
          ))}
          <button
            onClick={() => { setMenuOpen(false); navigate('/auth'); }}
            className="w-full bg-primary text-white font-semibold text-sm py-2 rounded-lg mt-2"
          >
            Launch App
          </button>
        </div>
      )}
    </header>
  );
}
