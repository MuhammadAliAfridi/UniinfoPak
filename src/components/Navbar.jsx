import React, { useState } from 'react';
import { Link } from 'react-router-dom';

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <nav className="bg-emerald-900 text-white shadow-lg sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          <Link to="/" className="text-2xl font-bold tracking-wide flex items-center gap-2">
            <span>🇵🇰</span> UniInfoPak
          </Link>

          {/* Desktop links */}
          <div className="hidden md:flex space-x-8 font-medium items-center">
            <Link to="/" className="hover:text-emerald-300 transition">Home</Link>
            <Link to="/search" className="hover:text-emerald-300 transition">Search Institutes</Link>
            <Link to="/compare" className="hover:text-emerald-300 transition">Comparison Engine</Link>
            <Link to="/admin-login" className="bg-emerald-700 px-4 py-1.5 rounded-md hover:bg-emerald-600 transition">Admin Panel</Link>
          </div>

          {/* Mobile hamburger button */}
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="md:hidden p-2 rounded-md hover:bg-emerald-800 transition text-2xl leading-none"
            aria-label="Toggle menu"
          >
            {isOpen ? '✕' : '☰'}
          </button>
        </div>

        {/* Mobile dropdown menu */}
        {isOpen && (
          <div className="md:hidden flex flex-col space-y-1 pb-4 font-medium">
            <Link to="/" onClick={() => setIsOpen(false)} className="px-2 py-2 rounded hover:bg-emerald-800 transition">Home</Link>
            <Link to="/search" onClick={() => setIsOpen(false)} className="px-2 py-2 rounded hover:bg-emerald-800 transition">Search Institutes</Link>
            <Link to="/compare" onClick={() => setIsOpen(false)} className="px-2 py-2 rounded hover:bg-emerald-800 transition">Comparison Engine</Link>
            <Link to="/admin-login" onClick={() => setIsOpen(false)} className="bg-emerald-700 px-4 py-2 rounded-md hover:bg-emerald-600 transition text-center">Admin Panel</Link>
          </div>
        )}
      </div>
    </nav>
  );
}