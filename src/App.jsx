import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar.jsx';
import Home from './pages/Home.jsx';
import Search from './pages/Search.jsx';
import Details from './pages/Details.jsx';
import Compare from './pages/Compare.jsx';
import AdminLogin from './pages/AdminLogin.jsx';
import AdminDashboard from './pages/AdminDashboard.jsx';

// 1. Import your newly created Chatbot widget component
import UniversityChatbot from './components/UniversityChatbot.jsx';

export default function App() {
  return (
    <BrowserRouter>
      {/* Your exact layout stays completely untouched and safe */}
      <div className="min-h-screen bg-slate-50 flex flex-col justify-between selection:bg-emerald-800 selection:text-white">
        <div>
          <Navbar />
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/search" element={<Search />} />
            <Route path="/university/:id" element={<Details />} />
            <Route path="/compare" element={<Compare />} />
            <Route path="/admin-login" element={<AdminLogin />} />
            <Route path="/admin-dashboard" element={<AdminDashboard />} />
          </Routes>
        </div>
      </div>

      {/* 2. SAFE ZONE: Place the chatbot right here! */}
      {/* Since the chatbot component uses CSS 'fixed position', putting it here */}
      {/* lets it sit peacefully on top of your website without altering any grid alignment. */}
      <UniversityChatbot />
      
    </BrowserRouter>
  );
}