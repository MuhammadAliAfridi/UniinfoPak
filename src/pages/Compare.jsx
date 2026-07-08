// import React, { useState, useEffect } from 'react';
// import { uniService } from '../services/uniService';

// export default function Compare() {
//   const [universeList, setUniverseList] = useState([]);
//   const [slots, setSlots] = useState({ slotA: "", slotB: "" });
//   const [profiles, setProfiles] = useState({ slotA: null, slotB: null });

//   useEffect(() => {
//     async function loadOptions() {
//       const payload = await uniService.searchUniversities({ searchVal: "" });
//       setUniverseList(payload);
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
//     <div className="max-w-7xl mx-auto px-4 py-12 sm:px-6 lg:px-8">
//       <h2 className="text-3xl font-bold text-slate-800 text-center mb-2">Cross-Institutional System Comparison Workspace</h2>
//       <p className="text-slate-500 text-center mb-12">Side-by-side metric matrix evaluations across distinct campuses</p>

//       <div className="grid md:grid-cols-2 gap-8">
//         {/* Render Slot Component Controllers Dynamically */}
//         {["slotA", "slotB"].map((slotKey, idx) => (
//           <div key={slotKey} className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-6">
//             <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
//               <label className="text-sm font-bold text-slate-600 block mb-2">Select Target Vector Box {idx + 1}</label>
//               <select 
//                 value={slots[slotKey]} 
//                 onChange={(e) => handleSlotSelection(slotKey, e.target.value)}
//                 className="w-full bg-white border border-slate-200 p-2.5 rounded-lg text-sm"
//               >
//                 <option value="">-- Choose Profile --</option>
//                 {universeList.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
//               </select>
//             </div>

//             {/* Matrix Data Rendering Profile */}
//             {profiles[slotKey] ? (
//               <div className="divide-y space-y-4 text-sm">
//                 <div className="pt-4 flex justify-between">
//                   <span className="text-slate-500 font-medium">National HEC Rank Placement:</span>
//                   <span className="font-extrabold text-emerald-800 text-base">#{profiles[slotKey].profile.hec_ranking}</span>
//                 </div>
//                 <div className="pt-4 flex justify-between">
//                   <span className="text-slate-500 font-medium">Operational Base Sector:</span>
//                   <span className="font-bold text-slate-700">{profiles[slotKey].profile.sector} Sector</span>
//                 </div>
//                 <div className="pt-4">
//                   <span className="text-slate-500 font-medium block mb-2">Tuition Index Summary Fees:</span>
//                   <div className="bg-slate-50 p-3 rounded-lg text-xs space-y-1">
//                     {profiles[slotKey].fees.map(f => (
//                       <div key={f.id} className="flex justify-between">
//                         <span className="truncate max-w-[180px]">{f.departments?.name}:</span>
//                         <span className="font-bold text-slate-800">
//   PKR {Array.isArray(f.semester_fee_schedule) && f.semester_fee_schedule.length > 0 
//     ? parseFloat(f.semester_fee_schedule[0]).toLocaleString() 
//     : "0"}
// </span>
//                       </div>
//                     ))}
//                   </div>
//                 </div>
//                 <div className="pt-4">
//                   <span className="text-slate-500 font-medium block mb-2">Available Support Grants ({profiles[slotKey].scholarships.length}):</span>
//                   <ul className="list-disc pl-4 text-xs text-slate-600 space-y-1">
//                     {profiles[slotKey].scholarships.map(s => <li key={s.id} className="font-medium">{s.title} ({s.type})</li>)}
//                   </ul>
//                 </div>
//               </div>
//             ) : (
//               <div className="py-20 text-center text-slate-400 text-sm border-2 border-dashed border-slate-100 rounded-xl">
//                 Please assign an institutional data object parameters above to populate analytics.
//               </div>
//             )}
//           </div>
//         ))}
//       </div>
//     </div>
//   );
// }









// // import React, { useState, useEffect } from 'react';
// // import { uniService } from '../services/uniService';

// // export default function Compare() {
// //   const [universeList, setUniverseList] = useState([]);
// //   const [slots, setSlots] = useState({ slotA: "", slotB: "" });
// //   const [profiles, setProfiles] = useState({ slotA: null, slotB: null });

// //   useEffect(() => {
// //     async function loadOptions() {
// //       const payload = await uniService.searchUniversities({ searchVal: "" });
// //       setUniverseList(payload || []);
// //     }
// //     loadOptions();
// //   }, []);

// //   const handleSlotSelection = async (slotId, uniId) => {
// //     setSlots(prev => ({ ...prev, [slotId]: uniId }));
// //     if (!uniId) {
// //       setProfiles(prev => ({ ...prev, [slotId]: null }));
// //       return;
// //     }
// //     const fullProfile = await uniService.getUniversityFullDetails(uniId);
// //     setProfiles(prev => ({ ...prev, [slotId]: fullProfile }));
// //   };

// //   return (
// //     <div className="max-w-7xl mx-auto px-4 py-12 sm:px-6 lg:px-8 bg-slate-50 min-h-screen">
// //       {/* Professional Header Section */}
// //       <div className="text-center mb-12">
// //         <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">
// //           University Comparison Portal
// //         </h2>
// //         <p className="mt-2 text-base text-slate-500 max-w-2xl mx-auto">
// //           Analyze and compare higher education institutes side-by-side on rankings, fee structures, and scholarship criteria.
// //         </p>
// //       </div>

// //       <div className="grid md:grid-cols-2 gap-8">
// //         {["slotA", "slotB"].map((slotKey, idx) => (
// //           <div key={slotKey} className="bg-white border border-slate-200 rounded-2xl shadow-sm hover:shadow-md transition-shadow duration-200 overflow-hidden">
            
// //             {/* University Selection Header Box */}
// //             <div className="p-6 bg-slate-900 text-white border-b border-slate-800">
// //               <label className="text-xs font-semibold tracking-wider uppercase text-slate-400 block mb-2">
// //                 University Position {idx + 1}
// //               </label>
// //               <select 
// //                 value={slots[slotKey]} 
// //                 onChange={(e) => handleSlotSelection(slotKey, e.target.value)}
// //                 className="w-full bg-slate-800 border border-slate-700 text-white p-3 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none transition-all cursor-pointer"
// //               >
// //                 <option value="" className="text-slate-400">-- Select an Institution --</option>
// //                 {universeList.map(u => (
// //                   <option key={u.id} value={u.id} className="text-slate-900">{u.name}</option>
// //                 ))}
// //               </select>
// //             </div>

// //             {/* Matrix Data Rendering Profile */}
// //             {profiles[slotKey] ? (
// //               <div className="p-6 space-y-6">
                
// //                 {/* Metric Line 1: HEC Ranking */}
// //                 <div className="flex justify-between items-center pb-4 border-b border-slate-100">
// //                   <span className="text-slate-600 font-medium">HEC National Ranking:</span>
// //                   <span className="font-bold text-emerald-600 text-lg">
// //                     {profiles[slotKey].profile?.hec_ranking ? `#${profiles[slotKey].profile.hec_ranking}` : 'N/A'}
// //                   </span>
// //                 </div>

// //                 {/* Metric Line 2: Sector Category Badge */}
// //                 <div className="flex justify-between items-center pb-4 border-b border-slate-100">
// //                   <span className="text-slate-600 font-medium">Sector Classification:</span>
// //                   <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold tracking-wide ${
// //                     profiles[slotKey].profile?.sector === 'Public' 
// //                       ? 'bg-blue-50 text-blue-700 border border-blue-200' 
// //                       : 'bg-purple-50 text-purple-700 border border-purple-200'
// //                   }`}>
// //                     {profiles[slotKey].profile?.sector || 'General'} Sector
// //                   </span>
// //                 </div>

// //                 {/* Metric Block 3: Fee Breakdown Block */}
// //                 <div>
// //                   <span className="text-slate-700 font-semibold block mb-3 text-sm">
// //                     Semester Fee Structures:
// //                   </span>
// //                   {profiles[slotKey].fees && profiles[slotKey].fees.length > 0 ? (
// //                     <div className="bg-slate-50 rounded-xl border border-slate-100 overflow-hidden divide-y divide-slate-200/60">
// //                       {profiles[slotKey].fees.map(f => {
// //                         // Safe extraction from the numeric array column 'semester_fee_schedule'
// //                         const feeSchedule = f.semester_fee_schedule;
// //                         const displayFee = Array.isArray(feeSchedule) && feeSchedule.length > 0 
// //                           ? parseFloat(feeSchedule[0]) 
// //                           : 0;

// //                         return (
// //                           <div key={f.id} className="flex justify-between items-center p-3 hover:bg-slate-100/50 transition-colors">
// //                             <span className="text-slate-600 font-medium text-xs truncate max-w-[200px]">
// //                               {f.departments?.name || 'General Program'}
// //                             </span>
// //                             <span className="font-bold text-slate-900 text-xs tracking-tight">
// //                               {displayFee > 0 ? (
// //                                 `PKR ${displayFee.toLocaleString()}`
// //                               ) : (
// //                                 <span className="text-emerald-600 font-semibold bg-emerald-50 px-2 py-0.5 rounded text-[10px]">
// //                                   Full Coverage / Merit Free
// //                                 </span>
// //                               )}
// //                             </span>
// //                           </div>
// //                         );
// //                       })}
// //                     </div>
// //                   ) : (
// //                     <div className="text-xs text-slate-400 bg-slate-50 text-center py-4 rounded-xl border border-dashed border-slate-200">
// //                       No program fee structure records found.
// //                     </div>
// //                   )}
// //                 </div>

// //                 {/* Metric Block 4: Support Grants / Scholarships */}
// //                 <div>
// //                   <span className="text-slate-700 font-semibold block mb-2 text-sm">
// //                     Available Scholarships & Financial Aid:
// //                   </span>
// //                   {profiles[slotKey].scholarships && profiles[slotKey].scholarships.length > 0 ? (
// //                     <div className="bg-emerald-50/40 border border-emerald-100 rounded-xl p-4">
// //                       <ul className="space-y-2.5">
// //                         {profiles[slotKey].scholarships.map(s => (
// //                           <li key={s.id} className="flex items-start text-xs text-slate-700">
// //                             <span className="text-emerald-500 mr-2 font-bold">✓</span>
// //                             <div>
// //                               <span className="font-semibold text-slate-800">{s.title}</span>
// //                               <span className="text-slate-500 block text-[10px] mt-0.5 uppercase tracking-wider">{s.type}</span>
// //                             </div>
// //                           </li>
// //                         ))}
// //                       </ul>
// //                     </div>
// //                   ) : (
// //                     <div className="text-xs text-slate-400 bg-slate-50 text-center py-4 rounded-xl border border-dashed border-slate-200">
// //                       No active financial support listings available.
// //                     </div>
// //                   )}
// //                 </div>

// //               </div>
// //             ) : (
// //               /* Clean & Interactive Empty Placeholder Grid Slot */
// //               <div className="py-24 px-6 text-center border-t border-slate-100">
// //                 <div className="w-12 h-12 rounded-full bg-slate-50 flex items-center justify-center mx-auto mb-4 border border-slate-200">
// //                   <span className="text-slate-400 font-bold text-lg">?</span>
// //                 </div>
// //                 <h4 className="text-slate-700 font-semibold text-sm mb-1">No University Assigned</h4>
// //                 <p className="text-xs text-slate-400 max-w-xs mx-auto">
// //                   Please select an institute from the dropdown panel above to populate academic analytics.
// //                 </p>
// //               </div>
// //             )}
// //           </div>
// //         ))}
// //       </div>
// //     </div>
// //   );
// // }



import React, { useState, useEffect } from 'react';
import { uniService } from '../services/uniService';

export default function Compare() {
  const [universeList, setUniverseList] = useState([]);
  const [slots, setSlots] = useState({ slotA: "", slotB: "" });
  const [profiles, setProfiles] = useState({ slotA: null, slotB: null });

  // 🚀 Search input states for the university fields
  const [searchInputs, setSearchInputs] = useState({ slotA: "", slotB: "" });
  const [showDropdown, setShowDropdown] = useState({ slotA: false, slotB: false });

  // Cascading Dropdown Filter States for Departments/Programs
  const [selectedDepts, setSelectedDepts] = useState({ slotA: "", slotB: "" });
  const [selectedSubDepts, setSelectedSubDepts] = useState({ slotA: "", slotB: "" });

  useEffect(() => {
    async function loadOptions() {
      const payload = await uniService.searchUniversities({ searchVal: "" });
      setUniverseList(payload || []);
    }
    loadOptions();
  }, []);

  const handleSelectUniversity = async (slotId, university) => {
    setSlots(prev => ({ ...prev, [slotId]: university.id }));
    setSearchInputs(prev => ({ ...prev, [slotId]: university.name }));
    setShowDropdown(prev => ({ ...prev, [slotId]: false }));
    
    // Clear dropdown selection overlays immediately when institution switches
    setSelectedDepts(prev => ({ ...prev, [slotId]: "" }));
    setSelectedSubDepts(prev => ({ ...prev, [slotId]: "" }));

    const fullProfile = await uniService.getUniversityFullDetails(university.id);
    setProfiles(prev => ({ ...prev, [slotId]: fullProfile }));
  };

  const handleClearSlot = (slotId) => {
    setSlots(prev => ({ ...prev, [slotId]: "" }));
    setSearchInputs(prev => ({ ...prev, [slotId]: "" }));
    setProfiles(prev => ({ ...prev, [slotId]: null }));
    setSelectedDepts(prev => ({ ...prev, [slotId]: "" }));
    setSelectedSubDepts(prev => ({ ...prev, [slotId]: "" }));
  };

  const handleDeptChange = (slotKey, deptValue) => {
    setSelectedDepts(prev => ({ ...prev, [slotKey]: deptValue }));
    setSelectedSubDepts(prev => ({ ...prev, [slotKey]: "" }));
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-12 sm:px-6 lg:px-8 bg-slate-50 min-h-screen">
      {/* Professional Header Section */}
      <div className="text-center mb-12">
        <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">
          University Comparison Portal
        </h2>
        <p className="mt-2 text-base text-slate-500 max-w-2xl mx-auto">
          Analyze and compare higher education institutes side-by-side on rankings, fee structures, and scholarship criteria.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-8">
        {["slotA", "slotB"].map((slotKey, idx) => {
          const profileData = profiles[slotKey];
          const feeRecords = profileData?.fees || [];
          const departmentRecords = profileData?.departments || [];

          // Filter university options dynamically based on what user types
          const filteredUniOptions = universeList.filter(u => 
            u.name.toLowerCase().includes(searchInputs[slotKey].toLowerCase())
          );

          // Get Unique Departments from full dataset
          const uniqueDepartments = Array.from(
            new Map(
              departmentRecords
                .filter(d => d && d.name)
                .map(d => [d.name, d])
            ).values()
          );

          // Extract programs array based on the selected Department Name
          const currentDeptSelection = selectedDepts[slotKey];
          const selectedDeptObj = departmentRecords.find(d => d.name === currentDeptSelection);
          const uniqueSubDepartments = selectedDeptObj?.programs || [];

          // Filter Fee Matrix based on selections
          const filteredFees = feeRecords.filter(f => {
            const matchesDept = !currentDeptSelection || f.departments?.name === currentDeptSelection;
            const currentSubDeptSelection = selectedSubDepts[slotKey];
            const matchesSubDept = !currentSubDeptSelection || 
              f.programs?.name === currentSubDeptSelection ||
              f.sub_department?.name === currentSubDeptSelection ||
              f.sub_departments?.name === currentSubDeptSelection;

            return matchesDept && matchesSubDept;
          });

          return (
            <div key={slotKey} className="bg-white border border-slate-200 rounded-2xl shadow-sm hover:shadow-md transition-shadow duration-200 overflow-hidden">
              
              {/* 🚀 NEW: Searchable Autocomplete Header Box */}
              <div className="p-6 bg-slate-900 text-white border-b border-slate-800 relative z-30">
                <label className="text-xs font-semibold tracking-wider uppercase text-slate-400 block mb-2">
                  University Position {idx + 1}
                </label>
                
                <div className="relative">
                  <input 
                    type="text"
                    placeholder="🔍 Type university name to search..."
                    value={searchInputs[slotKey]}
                    onFocus={() => setShowDropdown(prev => ({ ...prev, [slotKey]: true }))}
                    onChange={(e) => {
                      setSearchInputs(prev => ({ ...prev, [slotKey]: e.target.value }));
                      setShowDropdown(prev => ({ ...prev, [slotKey]: true }));
                    }}
                    className="w-full border border-slate-700 bg-slate-950 text-white p-3 pr-10 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none transition-all"
                  />
                  
                  {searchInputs[slotKey] && (
                    <button 
                      onClick={() => handleClearSlot(slotKey)}
                      className="absolute right-3 top-3.5 text-slate-400 hover:text-white text-xs font-bold bg-slate-800 hover:bg-slate-700 px-1.5 py-0.5 rounded-full cursor-pointer"
                    >
                      ✕
                    </button>
                  )}
                </div>

                {/* Search Overlay Dropdown Menu */}
                {showDropdown[slotKey] && (
                  <>
                    <div className="fixed inset-0 z-40" onClick={() => setShowDropdown(prev => ({ ...prev, [slotKey]: false }))} />
                    <ul className="absolute left-6 right-6 mt-1 bg-white border border-slate-200 rounded-xl max-h-60 overflow-y-auto shadow-xl z-50 text-slate-800 divide-y divide-slate-100 animate-in fade-in slide-in-from-top-2 duration-150">
                      {filteredUniOptions.length > 0 ? (
                        filteredUniOptions.map(u => (
                          <li 
                            key={u.id}
                            onClick={() => handleSelectUniversity(slotKey, u)}
                            className="p-3 text-xs font-medium hover:bg-emerald-50 hover:text-emerald-900 cursor-pointer transition-colors"
                          >
                            {u.name}
                          </li>
                        ))
                      ) : (
                        <li className="p-4 text-xs text-slate-400 text-center italic">No matching institutions found</li>
                      )}
                    </ul>
                  </>
                )}
              </div>

              {/* Matrix Data Rendering Profile */}
              {profileData ? (
                <div className="p-6 space-y-6">
                  
                  {/* Metric Line 1: HEC Ranking */}
                  <div className="flex justify-between items-center pb-4 border-b border-slate-100">
                    <span className="text-slate-600 font-medium">HEC National Ranking:</span>
                    <span className="font-bold text-emerald-600 text-lg">
                      {profileData.profile?.hec_ranking ? `#${profileData.profile.hec_ranking}` : 'N/A'}
                    </span>
                  </div>

                  {/* Metric Line 2: Sector Category Badge */}
                  <div className="flex justify-between items-center pb-4 border-b border-slate-100">
                    <span className="text-slate-600 font-medium">Sector Classification:</span>
                    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold tracking-wide ${
                      profileData.profile?.sector === 'Public' 
                        ? 'bg-blue-50 text-blue-700 border border-blue-200' 
                        : 'bg-purple-50 text-purple-700 border border-purple-200'
                    }`}>
                      {profileData.profile?.sector || 'General'} Sector
                    </span>
                  </div>

                  {/* Cascading Program Filters */}
                  <div className="bg-slate-50 p-4 rounded-xl border border-slate-200/60 space-y-3">
                    <span className="text-xs font-bold text-slate-700 uppercase tracking-wider block">Filter Programs Matrix</span>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-[11px] text-slate-500 font-medium block mb-1">Department</label>
                        <select
                          value={selectedDepts[slotKey]}
                          onChange={(e) => handleDeptChange(slotKey, e.target.value)}
                          className="w-full bg-white border border-slate-200 p-2 rounded-lg text-xs font-medium text-slate-700 focus:outline-none focus:ring-1 focus:ring-slate-400"
                        >
                          <option value="">All Departments</option>
                          {uniqueDepartments.map(d => (
                            <option key={d.id || d.name} value={d.name}>{d.name}</option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="text-[11px] text-slate-500 font-medium block mb-1">Sub Department / Degree</label>
                        <select
                          value={selectedSubDepts[slotKey]}
                          onChange={(e) => setSelectedSubDepts(prev => ({ ...prev, [slotKey]: e.target.value }))}
                          disabled={!selectedDepts[slotKey]}
                          className="w-full bg-white border border-slate-200 p-2 rounded-lg text-xs font-medium text-slate-700 disabled:opacity-50 disabled:bg-slate-100 focus:outline-none focus:ring-1 focus:ring-slate-400"
                        >
                          <option value="">All Program Types</option>
                          {uniqueSubDepartments.map(sd => (
                            <option key={sd.id || sd.name} value={sd.name}>{sd.name}</option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </div>

                  {/* Metric Block 3: Complete Step-by-Step Fee & Merit Breakdown */}
                  <div>
                    <span className="text-slate-700 font-semibold block mb-3 text-sm">
                      Fee Schedule & Merit Limits:
                    </span>
                    {filteredFees.length > 0 ? (
                      <div className="space-y-4">
                        {filteredFees.map(f => {
                          const feeSchedule = f.semester_fee_schedule || [];
                          const admissionFee = parseFloat(f.admission_fee || 0);
                          
                          const totalTuitionFee = feeSchedule.reduce((total, val) => total + parseFloat(val || 0), 0);
                          const estimatedTotalDegreeFee = totalTuitionFee + admissionFee;

                          const subTitleDisplay = f.programs?.name || f.sub_department?.name || '';
                          const closingMerit = f.programs?.clearance_pool || null;

                          return (
                            <div key={f.id} className="bg-slate-50 rounded-xl border border-slate-200 overflow-hidden">
                              <div className="p-3 bg-slate-100/70 border-b border-slate-200 flex justify-between items-start gap-2">
                                <div className="truncate">
                                  <span className="text-slate-800 font-bold text-xs block truncate">
                                    {f.departments?.name || 'General Department'}
                                  </span>
                                  {subTitleDisplay && (
                                    <span className="text-slate-500 text-[10px] font-medium block truncate mt-0.5">
                                      🎓 {subTitleDisplay}
                                    </span>
                                  )}
                                </div>
                                
                                {closingMerit && (
                                  <div className="text-right flex-shrink-0">
                                    <span className="block text-[9px] uppercase font-bold tracking-wider text-slate-400">Closing Merit</span>
                                    <span className="inline-block bg-emerald-100 border border-emerald-300 px-2 py-0.5 rounded text-[10px] font-extrabold text-emerald-800 mt-0.5">
                                      {closingMerit}%
                                    </span>
                                  </div>
                                )}
                              </div>

                              <div className="p-3 space-y-1.5 text-xs border-b border-slate-200/60">
                                {feeSchedule.map((semesterAmount, index) => {
                                  const amt = parseFloat(semesterAmount || 0);
                                  return (
                                    <div key={index} className="flex justify-between items-center text-slate-600">
                                      <span>Semester {index + 1}</span>
                                      <span className="font-semibold text-slate-700">
                                        {amt > 0 ? `PKR ${amt.toLocaleString()}` : 'PKR 0'}
                                      </span>
                                    </div>
                                  );
                                })}

                                {admissionFee > 0 && (
                                  <div className="flex justify-between items-center text-slate-600 pt-1 border-t border-dashed border-slate-200">
                                    <span>Admission Fee (One-time)</span>
                                    <span className="font-semibold text-slate-700">
                                      {`PKR ${admissionFee.toLocaleString()}`}
                                    </span>
                                  </div>
                                )}
                              </div>

                              <div className="p-3 bg-emerald-50/50 flex justify-between items-center text-xs">
                                <span className="text-emerald-900 font-bold uppercase tracking-wide text-[10px]">
                                  Total Degree Fee
                                </span>
                                <span className="font-extrabold text-emerald-700 text-sm tracking-tight">
                                  {estimatedTotalDegreeFee > 0 ? `PKR ${estimatedTotalDegreeFee.toLocaleString()}` : 'N/A'}
                                </span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <div className="text-xs text-slate-400 bg-slate-50 text-center py-4 rounded-xl border border-dashed border-slate-200">
                        No matching fee records found.
                      </div>
                    )}
                  </div>

                  {/* Metric Block 4: Support Grants / Scholarships */}
                  <div>
                    <span className="text-slate-700 font-semibold block mb-2 text-sm">
                      Available Scholarships & Financial Aid:
                    </span>
                    {profileData.scholarships && profileData.scholarships.length > 0 ? (
                      <div className="bg-emerald-50/40 border border-emerald-100 rounded-xl p-4">
                        <ul className="space-y-2.5">
                          {profileData.scholarships.map(s => (
                            <li key={s.id} className="flex items-start text-xs text-slate-700">
                              <span className="text-emerald-500 mr-2 font-bold">✓</span>
                              <div>
                                <span className="font-semibold text-slate-800">{s.title}</span>
                                <span className="text-slate-500 block text-[10px] mt-0.5 uppercase tracking-wider">{s.type}</span>
                              </div>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ) : (
                      <div className="text-xs text-slate-400 bg-slate-50 text-center py-4 rounded-xl border border-dashed border-slate-200">
                        No active financial support listings available.
                      </div>
                    )}
                  </div>

                </div>
              ) : (
                <div className="py-24 px-6 text-center border-t border-slate-100">
                  <div className="w-12 h-12 rounded-full bg-slate-50 flex items-center justify-center mx-auto mb-4 border border-slate-200">
                    <span className="text-slate-400 font-bold text-lg">?</span>
                  </div>
                  <h4 className="text-slate-700 font-semibold text-sm mb-1">No University Assigned</h4>
                  <p className="text-xs text-slate-400 max-w-xs mx-auto">
                    Please use the search panel above to pick an institute and populate academic analytics.
                  </p>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}