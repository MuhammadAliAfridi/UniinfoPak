import React from 'react';
import { Link } from 'react-router-dom';

export default function Navbar() {
  return (
    <nav className="bg-emerald-900 text-white shadow-lg sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          <Link to="/" className="text-2xl font-bold tracking-wide flex items-center gap-2">
            <span>🇵🇰</span> UniInfoPak
          </Link>
          <div className="hidden md:flex space-x-8 font-medium">
            <Link to="/" className="hover:text-emerald-300 transition">Home</Link>
            <Link to="/search" className="hover:text-emerald-300 transition">Search Institutes</Link>
            <Link to="/compare" className="hover:text-emerald-300 transition">Comparison Engine</Link>
            <Link to="/admin-login" className="bg-emerald-700 px-4 py-1.5 rounded-md hover:bg-emerald-600 transition">Admin Panel</Link>
          </div>
        </div>
      </div>
    </nav>
  );
}