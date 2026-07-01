import React from 'react';

export default function LoadingSpinner() {
  return (
    <div className="flex flex-col justify-center items-center py-20 space-y-4">
      <div className="animate-spin rounded-full h-12 w-12 border-4 border-emerald-800 border-t-transparent"></div>
      <p className="text-sm font-medium text-slate-500 animate-pulse">Resolving entity mapping registers...</p>
    </div>
  );
}