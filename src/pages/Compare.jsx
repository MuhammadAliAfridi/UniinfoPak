import React, { useState, useEffect } from 'react';
import { uniService } from '../services/uniService';

export default function Compare() {
  const [universeList, setUniverseList] = useState([]);
  const [slots, setSlots] = useState({ slotA: "", slotB: "" });
  const [profiles, setProfiles] = useState({ slotA: null, slotB: null });

  useEffect(() => {
    async function loadOptions() {
      const payload = await uniService.searchUniversities({ searchVal: "" });
      setUniverseList(payload);
    }
    loadOptions();
  }, []);

  const handleSlotSelection = async (slotId, uniId) => {
    setSlots(prev => ({ ...prev, [slotId]: uniId }));
    if (!uniId) {
      setProfiles(prev => ({ ...prev, [slotId]: null }));
      return;
    }
    const fullProfile = await uniService.getUniversityFullDetails(uniId);
    setProfiles(prev => ({ ...prev, [slotId]: fullProfile }));
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-12 sm:px-6 lg:px-8">
      <h2 className="text-3xl font-bold text-slate-800 text-center mb-2">Cross-Institutional System Comparison Workspace</h2>
      <p className="text-slate-500 text-center mb-12">Side-by-side metric matrix evaluations across distinct campuses</p>

      <div className="grid md:grid-cols-2 gap-8">
        {/* Render Slot Component Controllers Dynamically */}
        {["slotA", "slotB"].map((slotKey, idx) => (
          <div key={slotKey} className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-6">
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
              <label className="text-sm font-bold text-slate-600 block mb-2">Select Target Vector Box {idx + 1}</label>
              <select 
                value={slots[slotKey]} 
                onChange={(e) => handleSlotSelection(slotKey, e.target.value)}
                className="w-full bg-white border border-slate-200 p-2.5 rounded-lg text-sm"
              >
                <option value="">-- Choose Profile --</option>
                {universeList.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
              </select>
            </div>

            {/* Matrix Data Rendering Profile */}
            {profiles[slotKey] ? (
              <div className="divide-y space-y-4 text-sm">
                <div className="pt-4 flex justify-between">
                  <span className="text-slate-500 font-medium">National HEC Rank Placement:</span>
                  <span className="font-extrabold text-emerald-800 text-base">#{profiles[slotKey].profile.hec_ranking}</span>
                </div>
                <div className="pt-4 flex justify-between">
                  <span className="text-slate-500 font-medium">Operational Base Sector:</span>
                  <span className="font-bold text-slate-700">{profiles[slotKey].profile.sector} Sector</span>
                </div>
                <div className="pt-4">
                  <span className="text-slate-500 font-medium block mb-2">Tuition Index Summary Fees:</span>
                  <div className="bg-slate-50 p-3 rounded-lg text-xs space-y-1">
                    {profiles[slotKey].fees.map(f => (
                      <div key={f.id} className="flex justify-between">
                        <span className="truncate max-w-[180px]">{f.departments?.name}:</span>
                        <span className="font-bold text-slate-800">PKR {parseFloat(f.semester_fee).toLocaleString()}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="pt-4">
                  <span className="text-slate-500 font-medium block mb-2">Available Support Grants ({profiles[slotKey].scholarships.length}):</span>
                  <ul className="list-disc pl-4 text-xs text-slate-600 space-y-1">
                    {profiles[slotKey].scholarships.map(s => <li key={s.id} className="font-medium">{s.title} ({s.type})</li>)}
                  </ul>
                </div>
              </div>
            ) : (
              <div className="py-20 text-center text-slate-400 text-sm border-2 border-dashed border-slate-100 rounded-xl">
                Please assign an institutional data object parameters above to populate analytics.
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}









// import React, { useState, useEffect } from 'react';
// import { uniService } from '../services/uniService';

// export default function Compare() {
//   const [universeList, setUniverseList] = useState([]);
//   const [slots, setSlots] = useState({ slotA: "", slotB: "" });
//   const [profiles, setProfiles] = useState({ slotA: null, slotB: null });

//   useEffect(() => {
//     async function loadOptions() {
//       const payload = await uniService.searchUniversities({ searchVal: "" });
//       setUniverseList(payload || []);
//     }
//     loadOptions();
//   }, []);

//   const handleSlotSelection = async (slotId, uniId) => {
//     setSlots(prev => ({ ...prev, [slotId]: uniId }));
//     if (!uniId) {
//       setProfiles(prev => ({ ...prev, [slotId]: null }));
//       return;
//     }
//     const fullProfile = await uniService.getUniversityFullDetails(uniId);
//     setProfiles(prev => ({ ...prev, [slotId]: fullProfile }));
//   };

//   return (
//     <div className="max-w-7xl mx-auto px-4 py-12 sm:px-6 lg:px-8 bg-slate-50 min-h-screen">
//       {/* Professional Header Section */}
//       <div className="text-center mb-12">
//         <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">
//           University Comparison Portal
//         </h2>
//         <p className="mt-2 text-base text-slate-500 max-w-2xl mx-auto">
//           Analyze and compare higher education institutes side-by-side on rankings, fee structures, and scholarship criteria.
//         </p>
//       </div>

//       <div className="grid md:grid-cols-2 gap-8">
//         {["slotA", "slotB"].map((slotKey, idx) => (
//           <div key={slotKey} className="bg-white border border-slate-200 rounded-2xl shadow-sm hover:shadow-md transition-shadow duration-200 overflow-hidden">
            
//             {/* University Selection Header Box */}
//             <div className="p-6 bg-slate-900 text-white border-b border-slate-800">
//               <label className="text-xs font-semibold tracking-wider uppercase text-slate-400 block mb-2">
//                 University Position {idx + 1}
//               </label>
//               <select 
//                 value={slots[slotKey]} 
//                 onChange={(e) => handleSlotSelection(slotKey, e.target.value)}
//                 className="w-full bg-slate-800 border border-slate-700 text-white p-3 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none transition-all cursor-pointer"
//               >
//                 <option value="" className="text-slate-400">-- Select an Institution --</option>
//                 {universeList.map(u => (
//                   <option key={u.id} value={u.id} className="text-slate-900">{u.name}</option>
//                 ))}
//               </select>
//             </div>

//             {/* Matrix Data Rendering Profile */}
//             {profiles[slotKey] ? (
//               <div className="p-6 space-y-6">
                
//                 {/* Metric Line 1: HEC Ranking */}
//                 <div className="flex justify-between items-center pb-4 border-b border-slate-100">
//                   <span className="text-slate-600 font-medium">HEC National Ranking:</span>
//                   <span className="font-bold text-emerald-600 text-lg">
//                     {profiles[slotKey].profile?.hec_ranking ? `#${profiles[slotKey].profile.hec_ranking}` : 'N/A'}
//                   </span>
//                 </div>

//                 {/* Metric Line 2: Sector Category Badge */}
//                 <div className="flex justify-between items-center pb-4 border-b border-slate-100">
//                   <span className="text-slate-600 font-medium">Sector Classification:</span>
//                   <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold tracking-wide ${
//                     profiles[slotKey].profile?.sector === 'Public' 
//                       ? 'bg-blue-50 text-blue-700 border border-blue-200' 
//                       : 'bg-purple-50 text-purple-700 border border-purple-200'
//                   }`}>
//                     {profiles[slotKey].profile?.sector || 'General'} Sector
//                   </span>
//                 </div>

//                 {/* Metric Block 3: Fee Breakdown Block */}
//                 <div>
//                   <span className="text-slate-700 font-semibold block mb-3 text-sm">
//                     Semester Fee Structures:
//                   </span>
//                   {profiles[slotKey].fees && profiles[slotKey].fees.length > 0 ? (
//                     <div className="bg-slate-50 rounded-xl border border-slate-100 overflow-hidden divide-y divide-slate-200/60">
//                       {profiles[slotKey].fees.map(f => {
//                         // Safe extraction from the numeric array column 'semester_fee_schedule'
//                         const feeSchedule = f.semester_fee_schedule;
//                         const displayFee = Array.isArray(feeSchedule) && feeSchedule.length > 0 
//                           ? parseFloat(feeSchedule[0]) 
//                           : 0;

//                         return (
//                           <div key={f.id} className="flex justify-between items-center p-3 hover:bg-slate-100/50 transition-colors">
//                             <span className="text-slate-600 font-medium text-xs truncate max-w-[200px]">
//                               {f.departments?.name || 'General Program'}
//                             </span>
//                             <span className="font-bold text-slate-900 text-xs tracking-tight">
//                               {displayFee > 0 ? (
//                                 `PKR ${displayFee.toLocaleString()}`
//                               ) : (
//                                 <span className="text-emerald-600 font-semibold bg-emerald-50 px-2 py-0.5 rounded text-[10px]">
//                                   Full Coverage / Merit Free
//                                 </span>
//                               )}
//                             </span>
//                           </div>
//                         );
//                       })}
//                     </div>
//                   ) : (
//                     <div className="text-xs text-slate-400 bg-slate-50 text-center py-4 rounded-xl border border-dashed border-slate-200">
//                       No program fee structure records found.
//                     </div>
//                   )}
//                 </div>

//                 {/* Metric Block 4: Support Grants / Scholarships */}
//                 <div>
//                   <span className="text-slate-700 font-semibold block mb-2 text-sm">
//                     Available Scholarships & Financial Aid:
//                   </span>
//                   {profiles[slotKey].scholarships && profiles[slotKey].scholarships.length > 0 ? (
//                     <div className="bg-emerald-50/40 border border-emerald-100 rounded-xl p-4">
//                       <ul className="space-y-2.5">
//                         {profiles[slotKey].scholarships.map(s => (
//                           <li key={s.id} className="flex items-start text-xs text-slate-700">
//                             <span className="text-emerald-500 mr-2 font-bold">✓</span>
//                             <div>
//                               <span className="font-semibold text-slate-800">{s.title}</span>
//                               <span className="text-slate-500 block text-[10px] mt-0.5 uppercase tracking-wider">{s.type}</span>
//                             </div>
//                           </li>
//                         ))}
//                       </ul>
//                     </div>
//                   ) : (
//                     <div className="text-xs text-slate-400 bg-slate-50 text-center py-4 rounded-xl border border-dashed border-slate-200">
//                       No active financial support listings available.
//                     </div>
//                   )}
//                 </div>

//               </div>
//             ) : (
//               /* Clean & Interactive Empty Placeholder Grid Slot */
//               <div className="py-24 px-6 text-center border-t border-slate-100">
//                 <div className="w-12 h-12 rounded-full bg-slate-50 flex items-center justify-center mx-auto mb-4 border border-slate-200">
//                   <span className="text-slate-400 font-bold text-lg">?</span>
//                 </div>
//                 <h4 className="text-slate-700 font-semibold text-sm mb-1">No University Assigned</h4>
//                 <p className="text-xs text-slate-400 max-w-xs mx-auto">
//                   Please select an institute from the dropdown panel above to populate academic analytics.
//                 </p>
//               </div>
//             )}
//           </div>
//         ))}
//       </div>
//     </div>
//   );
// }