import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { uniService } from '../services/uniService';
import LoadingSpinner from '../components/LoadingSpinner';

export default function Details() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [dataset, setDataset] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("about");

  useEffect(() => {
    async function fetchPayload() {
      try {
        setLoading(true);
        const payload = await uniService.getUniversityFullDetails(id);
        setDataset(payload);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    fetchPayload();
  }, [id]);

  if (loading) return <LoadingSpinner />;
  if (!dataset) return <div className="text-center py-20 text-red-600 font-bold">Failed to load institutional profile context schema.</div>;

  // Extracted profile, scholarships, admissions, fees, departments, and our new matching data array
  const { profile, scholarships, admissions, fees, departments, allUniversitiesList } = dataset;

  // Helper calculation to pull related branches out of our matching string logic
  const currentCoreName = profile.name ? profile.name.split('(')[0].trim() : '';
  const sisterCampuses = allUniversitiesList.filter(u => 
    u.name.split('(')[0].trim() === currentCoreName && u.id !== profile.id
  );

  return (
    <div className="bg-slate-50 min-h-screen pb-20">
      {/* Immersive Image Display Frame Header */}
      <div className="h-64 md:h-80 w-full relative bg-slate-900">
        <img src={profile.banner_url || "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=1200&h=400&fit=crop&auto=format"} alt="Banner" className="w-full h-full object-cover opacity-60" />
        <div className="absolute -bottom-12 left-8 md:left-16 flex items-end gap-6">
          <img src={profile.logo_url || "https://images.unsplash.com/photo-1592280771190-3e2e4d571952?w=150&h=150&fit=crop&auto=format"} alt="Logo" className="w-24 h-24 md:w-32 md:h-32 bg-white p-2 rounded-xl shadow-md border object-contain z-10" />
          <div className="mb-4 text-white drop-shadow-md hidden sm:block">
            <h1 className="text-2xl md:text-3xl font-bold">{profile.name}</h1>
            <p className="text-emerald-300 font-medium">📍 {profile.provinces?.name || "Pakistan"}</p>
          </div>
        </div>
      </div>

      {/* Small Screen Fallback Header */}
      <div className="sm:hidden px-6 pt-16 pb-4 bg-white shadow-sm">
        <h1 className="text-xl font-bold text-slate-800">{profile.name}</h1>
        <p className="text-emerald-700 text-sm font-semibold">📍 {profile.provinces?.name || "Pakistan"}</p>
      </div>

      {/* Navigation Sub-Tabs Bar */}
      <div className="max-w-7xl mx-auto px-4 mt-16 sm:px-6 lg:px-8 grid md:grid-cols-4 gap-8">
        <div className="md:col-span-3 space-y-6">
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 flex overflow-x-auto whitespace-nowrap scrollbar-none">
            {["about", "academics", "fees", "scholarships", "admissions"].map(tab => (
              <button 
                key={tab} 
                onClick={() => setActiveTab(tab)}
                className={`px-6 py-4 font-semibold text-sm capitalize transition cursor-pointer border-b-2 ${
                  activeTab === tab ? 'border-emerald-800 text-emerald-800 bg-emerald-50/40' : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          {/* Dynamic Tab Panel Components Rendering Router */}
          <div className="bg-white rounded-xl p-8 border border-slate-200 shadow-sm">
            {activeTab === "about" && (
              <div className="space-y-6">
                <h3 className="text-xl font-bold text-slate-800">About the Institution</h3>
                <p className="text-slate-600 leading-relaxed text-base">{profile.about || "No profile narrative provided yet."}</p>
              </div>
            )}

            {activeTab === "academics" && (
              <div className="space-y-6">
                <h3 className="text-xl font-bold text-slate-800">Departments & Academic Program Operations</h3>
                {departments.map(d => (
                  <div key={d.id} className="border border-slate-100 rounded-xl p-6 bg-slate-50/50">
                    <h4 className="font-bold text-slate-800 text-lg border-b pb-2 mb-4 text-emerald-900">{d.name}</h4>
                    <div className="grid gap-4 sm:grid-cols-2">
                      {d.programs?.map(p => (
                        <div key={p.id} className="bg-white border rounded-lg p-4 shadow-sm">
                          <div className="flex justify-between items-start">
                            <h5 className="font-bold text-slate-800 text-sm">{p.name}</h5>
                            <span className="text-xs bg-slate-100 px-2 py-0.5 rounded font-bold text-slate-500">{p.degree_level}</span>
                          </div>
                          <p className="text-xs text-slate-500 mt-2">Duration: {p.duration_years} Years | Credits: {p.credit_hours} CH</p>
{p.clearance_pool && (
  <div className="mt-2 pt-2 border-t border-dashed flex justify-between items-center text-xs">
    <span className="text-slate-600 font-medium">Merit stop on:</span>
    <span className="font-bold text-emerald-700">{p.clearance_pool}%</span>
  </div>
)}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}

           {activeTab === "fees" && (
  <div className="space-y-6 animate-in fade-in duration-150">
    <div className="flex justify-between items-center border-b pb-3">
      <h3 className="text-xl font-bold text-slate-800">Fee Configuration Protocols</h3>
      <span className="text-xs font-bold text-emerald-800 bg-emerald-50 px-3 py-1 rounded-full">
        Database Sync: Live Array Tracking
      </span>
    </div>

    {fees && fees.length > 0 ? (
      <div className="space-y-6">
        {fees.map((f) => (
          <div key={f.id} className="border border-slate-200 rounded-xl overflow-hidden shadow-sm bg-white">
            
            {/* Header section detailing the Program Name */}
            <div className="bg-slate-900 text-white px-5 py-3.5 flex justify-between items-center">
              <div>
                <h4 className="font-bold text-sm">{f.programs?.name || "General Track"}</h4>
                <p className="text-[11px] text-slate-400">Department: {f.departments?.name || "N/A"}</p>
              </div>
              <span className="text-xs bg-emerald-800 px-2.5 py-1 rounded font-bold text-emerald-300">
                {f.semester_fee_schedule ? `${f.semester_fee_schedule.length} Semesters` : 'N/A Track'}
              </span>
            </div>

            <div className="p-5 space-y-4">
              {/* Fixed Ancillary Institutional Costs */}
              <div className="grid grid-cols-3 gap-3 text-center bg-slate-50 p-3 rounded-lg border border-slate-100 text-xs">
                <div>
                  <span className="block text-slate-400 font-bold uppercase tracking-wider text-[10px] mb-0.5">Admission Fee</span>
                  <span className="font-extrabold text-slate-800">PKR {parseFloat(f.admission_fee || 0).toLocaleString()}</span>
                </div>
                {/* <div>
                  <span className="block text-slate-400 font-bold uppercase tracking-wider text-[10px] mb-0.5">Hostel / Sem</span>
                  <span className="font-extrabold text-slate-800">PKR {parseFloat(f.hostel_fee_semester || 0).toLocaleString()}</span>
                </div>
                <div>
                  <span className="block text-slate-400 font-bold uppercase tracking-wider text-[10px] mb-0.5">Transport / Sem</span>
                  <span className="font-extrabold text-slate-800">PKR {parseFloat(f.transport_fee_semester || 0).toLocaleString()}</span>
                </div> */}
              </div>

              {/* DYNAMIC ITEMIZED SEMESTER FEES GENERATOR */}
              <div className="space-y-1.5">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Semester Breakdown Matrix</span>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {f.semester_fee_schedule && f.semester_fee_schedule.map((semesterAmount, idx) => (
                    <div key={idx} className="flex justify-between items-center px-3 py-2 bg-slate-50/50 rounded-lg border border-slate-100 text-xs">
                      <span className="text-slate-600 font-medium">Semester {idx + 1} Tuition</span>
                      <span className="font-bold text-emerald-800">PKR {parseFloat(semesterAmount).toLocaleString()}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Total Aggregate Sum Footer row */}
              {f.semester_fee_schedule && (
                <div className="pt-3 border-t border-dashed flex justify-between items-center text-xs text-slate-700 bg-emerald-50/30 -mx-5 -mb-5 p-5">
                  <span className="font-bold">Estimated Full Degree Tuition ({f.semester_fee_schedule.length} Semesters):</span>
                  <span className="text-sm font-black text-slate-900">
                    PKR {f.semester_fee_schedule.reduce((total, val) => total + parseFloat(val || 0), 0).toLocaleString()}
                  </span>
                </div>
              )}

            </div>
          </div>
        ))}
      </div>
    ) : (
      <div className="text-center py-12 border border-dashed rounded-xl text-slate-400 text-sm">
        No formal itemized program fee tables have been cataloged for this institution yet.
      </div>
    )}
  </div>
)}

            {activeTab === "scholarships" && (
              <div className="space-y-6">
                <h3 className="text-xl font-bold text-slate-800">Available Support Financial Grants</h3>
                <div className="grid gap-6">
                  {scholarships.map(s => (
                    <div key={s.id} className="border-l-4 border-emerald-800 bg-slate-50 p-6 rounded-r-xl shadow-sm">
                      <div className="flex justify-between items-center mb-2">
                        <h4 className="font-bold text-slate-800 text-lg">{s.title}</h4>
                        <span className="text-xs font-bold bg-emerald-100 text-emerald-800 px-3 py-1 rounded-full">{s.type}</span>
                      </div>
                      <p className="text-sm text-slate-700 font-medium"><strong className="text-slate-900">Financial Coverage:</strong> {s.coverage}</p>
                      <p className="text-sm text-slate-500 mt-2 leading-relaxed"><strong className="text-slate-700">Criteria:</strong> {s.eligibility_criteria}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === "admissions" && (
              <div className="space-y-6">
                <h3 className="text-xl font-bold text-slate-800">Active Admission Calendars</h3>
                {admissions.map(a => (
                  <div key={a.id} className="border border-slate-200 rounded-xl p-6 bg-slate-50/30 space-y-4">
                    <div className="flex flex-col sm:flex-row justify-between sm:items-center border-b pb-3 gap-2">
                      <h4 className="font-bold text-emerald-900 text-lg">{a.session_name} Session Window</h4>
                      
                      {/* Timeline Badges */}
                      <div className="flex items-center gap-2 text-xs font-bold">
                        <span className="bg-emerald-50 text-emerald-700 px-3 py-1 rounded-full border border-emerald-200">
                          Opens: {a.start_date}
                        </span>
                        <span className="bg-red-50 text-red-700 px-3 py-1 rounded-full border border-red-200">
                          Deadline: {a.last_date}
                        </span>
                      </div>
                    </div>

                    {/* Timeline Visual Row */}
                    <div className="grid grid-cols-2 gap-4 max-w-md bg-slate-100/50 p-3 rounded-lg text-xs border border-slate-200/60">
                      <div>
                        <span className="block text-slate-500 font-medium uppercase tracking-wider">Applications Open</span>
                        <span className="text-slate-700 font-semibold text-sm">{new Date(a.start_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                      </div>
                      <div>
                        <span className="block text-slate-500 font-medium uppercase tracking-wider">Closing Date</span>
                        <span className="text-red-600 font-semibold text-sm">{new Date(a.last_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                      </div>
                    </div>

                    <div>
                      <h5 className="font-bold text-sm text-slate-800 mb-1">Prerequisite Matrix</h5>
                      <p className="text-slate-600 text-sm leading-relaxed">{a.eligibility_criteria}</p>
                    </div>

                    
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Metric Box Profile Sidebar */}
        <aside className="space-y-6">
          <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-4 text-sm">
            <h4 className="text-base font-bold text-slate-800 border-b pb-2">Verification Matrix</h4>
            <div className="flex justify-between">
              <span className="text-slate-500">HEC Rank Placement:</span>
              <span className="font-bold text-emerald-800"># {profile.hec_ranking}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">HEC Authorization:</span>
              <span className={`font-bold ${profile.hec_recognized ? 'text-blue-600' : 'text-red-500'}`}>
                {profile.hec_recognized ? "Fully Recognized" : "Halted Status"}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Institutional Governance:</span>
              <span className="font-bold text-slate-700">{profile.sector} System</span>
            </div>
            <hr />
            <div className="space-y-2">
              <p className="font-bold text-slate-800">Primary Contact Desk:</p>
              <p className="text-slate-600">📞 Phone: {profile.phone || "N/A"}</p>
              <p className="text-slate-600">✉️ Email: {profile.email || "N/A"}</p>
            </div>
            <hr />
            {profile.website && (
              <a href={profile.website} target="_blank" rel="noreferrer" className="block w-full text-center bg-slate-100 text-slate-800 font-bold py-2.5 rounded-lg hover:bg-slate-200 transition">
                Visit Official Domain Portal
              </a>
            )}
          </div>

          {/* Simplified Text-Based Campus Network Sidebar Block */}
<div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-3">
  <h4 className="text-base font-bold text-slate-800 border-b pb-2 flex items-center gap-2">
    <span className="w-1.5 h-4 bg-emerald-700 rounded-full inline-block"></span>
    Campus Network
  </h4>
  
  {profile.campus_network ? (
    <div className="space-y-2 pt-1">
      <p className="text-slate-500 text-xs leading-relaxed">
        This institution operates branches across the following cities:
      </p>
      <div className="flex flex-wrap gap-2 pt-1">
        {profile.campus_network.split(',').map((branch, index) => (
          <span 
            key={index} 
            className="bg-slate-100 text-slate-700 text-xs font-medium px-3 py-1.5 rounded-lg border border-slate-200/60"
          >
            📍 {branch.trim()} Campus
          </span>
        ))}
      </div>
    </div>
  ) : (
    <div className="text-slate-400 text-xs bg-slate-50/80 border border-dashed border-slate-200 p-4 rounded-xl text-center">
      Standalone single primary location institution.
    </div>
  )}
</div>
          



        </aside>
      </div>
    </div>
  );
}