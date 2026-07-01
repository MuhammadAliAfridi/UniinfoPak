import React from 'react';
import { Link } from 'react-router-dom';

export default function UniversityCard({ uni }) {
  // Handle optional relational checks safe-fallbacks
  const provinceName = uni.provinces?.name || "Pakistan";
  const campusCities = uni.campuses?.map(c => c.city).join(', ') || "Main Location";

  return (
    <div className="bg-white rounded-xl shadow-md border border-slate-100 overflow-hidden hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 flex flex-col justify-between">
      <div className="p-6 relative">
        <span className={`absolute top-4 right-4 text-xs font-semibold px-2.5 py-1 rounded-full ${
          uni.sector === 'Public' ? 'bg-blue-50 text-blue-700' : 'bg-purple-50 text-purple-700'
        }`}>
          {uni.sector} Sector
        </span>
        <div className="flex items-center gap-4 mb-4">
          <img src={uni.logo_url || "https://placeholder.co/60"} alt="Logo" className="w-12 h-12 object-contain rounded" />
          <div>
            <h3 className="font-bold text-slate-800 line-clamp-2 text-lg">{uni.name}</h3>
            <p className="text-xs text-slate-500">📍 {campusCities} ({provinceName})</p>
          </div>
        </div>
        <div className="bg-slate-50 rounded-lg p-3 text-sm mt-4">
          <p className="text-slate-600 font-medium">HEC National Ranking Rank: <span className="text-emerald-700 font-bold">#{uni.hec_ranking}</span></p>
        </div>
      </div>
      <div className="p-6 pt-0">
        <Link to={`/university/${uni.id}`} className="block w-full text-center bg-emerald-800 text-white font-semibold py-2.5 rounded-lg hover:bg-emerald-700 transition">
          Inspect Architecture Profile
        </Link>
      </div>
    </div>
  );
}