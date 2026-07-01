import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { uniService } from '../services/uniService';
import UniversityCard from '../components/UniversityCard';
import LoadingSpinner from '../components/LoadingSpinner';

export default function Home() {
  const navigate = useNavigate();
  const [provinces, setProvinces] = useState([]);
  const [featured, setFeatured] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    async function loadHomeMatrix() {
      try {
        const provData = await uniService.getAllProvinces();
        setProvinces(provData);
        const topUnis = await uniService.searchUniversities({ searchVal: "" });
        setFeatured(topUnis.slice(0, 3));
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    loadHomeMatrix();
  }, []);

  const executeSearchRedirect = (e) => {
    e.preventDefault();
    navigate(`/search?query=${encodeURIComponent(searchQuery)}`);
  };

  return (
    <div className="bg-slate-50 min-h-screen">
      {/* Hero Section Banner Workspace */}
      <section className="bg-gradient-to-br from-emerald-950 via-emerald-900 to-teal-950 text-white py-20 px-4 text-center">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight mb-6">
            Higher Education & Scholarship Matrix Hub of Pakistan
          </h1>
          <p className="text-lg md:text-xl text-emerald-100/80 mb-8 max-w-2xl mx-auto">
            Discover recognized degree validation tracks, comparative fee outlines, structural closing merits, and institutional grants.
          </p>
          <form onSubmit={executeSearchRedirect} className="bg-white p-2 rounded-full shadow-xl max-w-2xl mx-auto flex items-center">
            <input 
              type="text" 
              placeholder="Enter institutional names, acronym identifiers, or cities..." 
              className="w-full px-6 py-3 text-slate-800 focus:outline-none rounded-full text-base"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <button type="submit" className="bg-emerald-800 text-white font-semibold px-8 py-3 rounded-full hover:bg-emerald-700 transition shadow-md whitespace-nowrap">
              Search Hub
            </button>
          </form>
        </div>
      </section>

      {/* Main Framework Displays */}
      <main className="max-w-7xl mx-auto px-4 py-16 sm:px-6 lg:px-8">
        {/* Province Quick Filter Disks */}
        <div className="mb-16 text-center">
          <h2 className="text-2xl font-bold text-slate-800 mb-6">Explore by Territorial Domain Jurisdiction</h2>
          <div className="flex flex-wrap justify-center gap-4">
            {provinces.map(p => (
              <button 
                key={p.id} 
                onClick={() => navigate(`/search?province=${p.id}`)}
                className="bg-white border border-slate-200 px-6 py-2.5 rounded-full font-medium text-slate-700 shadow-sm hover:border-emerald-700 hover:text-emerald-800 transition-all cursor-pointer"
              >
                {p.name}
              </button>
            ))}
          </div>
        </div>

        {/* Featured Section Grid */}
        <div>
          <h2 className="text-3xl font-bold text-slate-800 mb-2 text-center">National HEC Top-Tier Institutions</h2>
          <p className="text-slate-500 text-center mb-10">Premium research-validated centers matching optimal quality scores</p>
          {loading ? <LoadingSpinner /> : (
            <div className="grid md:grid-cols-3 gap-8">
              {featured.map(uni => <UniversityCard key={uni.id} uni={uni} />)}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}