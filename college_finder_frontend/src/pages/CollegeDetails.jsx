import { useState, useEffect } from 'react';
import axios from 'axios';
import { useParams, useNavigate } from 'react-router-dom';
import { Building, MapPin, Globe, Phone, Mail, Loader2, ArrowLeft, BookOpen, TrendingUp, Users } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function CollegeDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [college, setCollege] = useState(null);
  const [branches, setBranches] = useState([]);
  const [cutoffs, setCutoffs] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Cutoff table state
  const [selectedBranch, setSelectedBranch] = useState('all');
  const [selectedCommunity, setSelectedCommunity] = useState('OC');

  useEffect(() => {
    fetchCollegeData();
  }, [id]);

  const fetchCollegeData = async () => {
    setLoading(true);
    try {
      // Fetch College Info
      const colRes = await axios.get(`http://localhost:8000/api/v1/colleges/${id}`);
      setCollege(colRes.data);

      // Fetch Branches
      const brRes = await axios.get(`http://localhost:8000/api/v1/colleges/${id}/branches`);
      setBranches(brRes.data);

      // Fetch all Cutoffs for this college to build analytics
      const cutRes = await axios.get(`http://localhost:8000/api/v1/cutoffs`, {
        params: { college_id: id, per_page: 200 }
      });
      setCutoffs(cutRes.data.cutoffs || []);

    } catch (error) {
      console.error('Failed to fetch college details', error);
      alert('Could not load college data.');
    } finally {
      setLoading(false);
    }
  };

  const filteredCutoffs = cutoffs.filter(c => 
    (selectedBranch === 'all' || c.branch_id.toString() === selectedBranch) &&
    c.community === selectedCommunity
  );

  // Group by branch for the table
  const getCutoffsByBranch = () => {
    const branchMap = {};
    filteredCutoffs.forEach(c => {
      if (!branchMap[c.branch_id]) {
        branchMap[c.branch_id] = { branch_name: c.branch_name, data: {} };
      }
      branchMap[c.branch_id].data[c.year] = c.cutoff_score;
    });
    return Object.values(branchMap);
  };

  const branchCutoffsData = getCutoffsByBranch();

  if (loading || !college) {
    return (
      <div className="flex-1 flex items-center justify-center min-h-[50vh]">
        <div className="flex flex-col items-center gap-4 text-slate-500">
          <Loader2 className="animate-spin text-primary-600" size={40} />
          <p>Loading comprehensive college details...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-6xl mx-auto px-4 py-8 space-y-8">
      
      {/* Back Button */}
      <div>
        <button 
          onClick={() => navigate('/colleges')}
          className="flex items-center gap-2 text-slate-500 hover:text-primary-600 transition-colors font-medium"
        >
          <ArrowLeft size={20} /> Back to Colleges
        </button>
      </div>

      {/* Hero Section Container */}
      <div className="bg-white rounded-3xl overflow-hidden shadow-sm border border-slate-200">
        
        {/* Placeholder Poster */}
        <div className="w-full h-48 md:h-64 bg-slate-900 relative">
          <img 
            src={`https://images.unsplash.com/photo-1562774053-701939374585?ixlib=rb-4.0.3&auto=format&fit=crop&w=1600&q=80`}
            alt={`${college.name} Campus`}
            className="w-full h-full object-cover opacity-60"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/40 to-transparent"></div>
          
          <div className="absolute bottom-6 left-6 right-6 flex items-end gap-5">
            {/* Dynamic Logo rendering using Google Favicon API if website is present */}
            {college.website && college.website !== 'N/A' && (
               <div className="w-24 h-24 bg-white rounded-2xl p-2 shadow-2xl shrink-0 hidden sm:block border border-slate-100">
                  <img 
                    src={`https://www.google.com/s2/favicons?domain=${college.website}&sz=256`} 
                    alt={`${college.name} Logo`} 
                    className="w-full h-full object-contain"
                    onError={(e) => e.target.style.display = 'none'}
                  />
               </div>
            )}
            <div>
              <div className="flex flex-wrap gap-2 mb-3">
                 <span className="bg-primary-600 text-white px-3 py-1 rounded-full text-xs font-bold shadow-sm">
                   Code: {college.code}
                 </span>
                 <span className="bg-white/20 text-white backdrop-blur-md px-3 py-1 rounded-full text-xs font-medium border border-white/20">
                   {college.district}
                 </span>
                 <span className="bg-white/20 text-white backdrop-blur-md px-3 py-1 rounded-full text-xs font-medium border border-white/20">
                   {college.affiliation || 'Anna University'}
                 </span>
              </div>
              <h1 className="text-3xl md:text-4xl font-extrabold text-white leading-tight drop-shadow-lg">
                {college.name}
              </h1>
            </div>
          </div>
        </div>

        {/* Contact & Basics Bar */}
        <div className="grid grid-cols-1 md:grid-cols-4 divide-y md:divide-y-0 md:divide-x divide-slate-100 bg-white">
          <div 
            className="p-4 flex items-center gap-3 cursor-pointer group hover:bg-red-50/50 transition-colors"
            onClick={() => window.open(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${college.name} ${college.city || college.district} Tamil Nadu`)}`, '_blank')}
            title="Open in Google Maps"
          >
             <div className="w-10 h-10 rounded-full bg-slate-50 group-hover:bg-red-100 flex items-center justify-center shrink-0 transition-colors">
               <MapPin className="text-slate-500 group-hover:text-red-500 transition-colors" size={18} />
             </div>
             <div className="truncate">
               <p className="text-xs text-slate-400 font-medium uppercase tracking-wider group-hover:text-red-400 transition-colors">Location</p>
               <p className="text-sm font-semibold text-slate-700 truncate group-hover:text-red-700 transition-colors">{college.city || college.district}</p>
             </div>
          </div>
          <div className="p-4 flex items-center gap-3">
             <div className="w-10 h-10 rounded-full bg-slate-50 flex items-center justify-center shrink-0">
               <Phone className="text-slate-500" size={18} />
             </div>
             <div className="truncate">
               <p className="text-xs text-slate-400 font-medium uppercase tracking-wider">Contact</p>
               <p className="text-sm font-semibold text-slate-700 truncate">{college.phone || 'N/A'}</p>
             </div>
          </div>
          <div className="p-4 flex items-center gap-3">
             <div className="w-10 h-10 rounded-full bg-slate-50 flex items-center justify-center shrink-0">
               <Mail className="text-slate-500" size={18} />
             </div>
             <div className="truncate">
               <p className="text-xs text-slate-400 font-medium uppercase tracking-wider">Email</p>
               <p className="text-sm font-semibold text-slate-700 truncate">{college.email || 'N/A'}</p>
             </div>
          </div>
          <div 
            className="p-4 flex items-center gap-3 cursor-pointer group" 
            onClick={() => window.open(
              college.website && college.website !== 'N/A' 
                ? `http://${college.website.replace(/^https?:\/\//, '')}` 
                : `https://www.google.com/search?q=${encodeURIComponent(college.name + " Official Website")}`, 
              '_blank'
            )}
            title="Open Website or Search Online"
          >
             <div className={`w-10 h-10 rounded-full bg-slate-50 flex items-center justify-center shrink-0 transition-colors ${college.website && college.website !== 'N/A' ? 'group-hover:bg-primary-50' : 'group-hover:bg-indigo-50'}`}>
               <Globe className={`transition-colors ${college.website && college.website !== 'N/A' ? "text-primary-500 group-hover:text-primary-600" : "text-slate-500 group-hover:text-indigo-500"}`} size={18} />
             </div>
             <div className="truncate">
               <p className="text-xs text-slate-400 font-medium uppercase tracking-wider">Website</p>
               <p className={`text-sm font-semibold truncate transition-colors ${(college.website && college.website !== 'N/A') ? 'text-primary-600 group-hover:underline' : 'text-slate-700 group-hover:text-indigo-600 group-hover:underline'}`}>
                 {(college.website && college.website !== 'N/A') ? college.website : 'Search Online'}
               </p>
             </div>
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-8 items-start">
        
        {/* Left Col - Departments */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm">
            <h3 className="text-xl font-bold text-slate-900 mb-6 flex items-center gap-2">
              <BookOpen className="text-primary-500" />
              Available Departments
            </h3>
            
            {branches.length === 0 ? (
              <p className="text-slate-500 text-center py-4 text-sm bg-slate-50 rounded-xl">No branches discovered yet.</p>
            ) : (
              <div className="space-y-3">
                {branches.map(br => (
                  <div key={br.id} className="p-3 bg-slate-50 rounded-xl border border-slate-100 flex items-center gap-3 overflow-hidden">
                    <div className="w-2 h-2 rounded-full bg-primary-500 shrink-0"></div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-slate-800 text-sm truncate" title={br.name}>{br.name}</p>
                      <p className="text-xs text-slate-500 mt-1">Code: {br.code}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Col - Cutoff Analytics & ML Expectations */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm">
            
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 pb-6 border-b border-slate-100">
              <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                <TrendingUp className="text-emerald-500" />
                Cutoff Analytics & ML Predictions
              </h3>
              
              <div className="flex gap-2">
                <select 
                  value={selectedCommunity}
                  onChange={(e) => setSelectedCommunity(e.target.value)}
                  className="bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-sm font-medium text-slate-700 outline-none"
                >
                  <option value="OC">OC</option>
                  <option value="BC">BC</option>
                  <option value="BCM">BCM</option>
                  <option value="MBC">MBC</option>
                  <option value="SC">SC</option>
                  <option value="SCA">SCA</option>
                  <option value="ST">ST</option>
                </select>
                <select 
                  value={selectedBranch}
                  onChange={(e) => setSelectedBranch(e.target.value)}
                  className="bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-sm font-medium text-slate-700 outline-none max-w-[150px]"
                >
                  <option value="all">All Branches</option>
                  {branches.map(b => (
                    <option key={b.id} value={b.id.toString()}>{b.code}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Cutoff Chart */}
            {branchCutoffsData.length > 0 && branchCutoffsData.some(b => b.data[2024]) && (
              <div className="h-72 mb-8 w-full p-4 bg-white border border-slate-100 shadow-sm rounded-2xl">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart 
                    data={branchCutoffsData.map(b => ({ name: b.branch_name, cutoff: b.data[2024] || 0 })).filter(d => d.cutoff > 0)}
                    margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis 
                      dataKey="name" 
                      tick={{fontSize: 10, fill: '#64748b'}} 
                      axisLine={{stroke: '#e2e8f0'}}
                      tickLine={false}
                      tickFormatter={(value) => value.length > 15 ? value.substring(0, 15) + '...' : value} 
                    />
                    <YAxis 
                      domain={['dataMin - 3', 'dataMax + 1']} 
                      tick={{fontSize: 11, fill: '#64748b'}} 
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip 
                      cursor={{fill: '#f8fafc'}} 
                      contentStyle={{borderRadius: '16px', borderColor: '#e2e8f0', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', padding: '12px'}} 
                      itemStyle={{color: '#4f46e5', fontWeight: 'bold'}}
                    />
                    <Bar dataKey="cutoff" fill="url(#colorIncome)" radius={[6, 6, 0, 0]} name="2024 Cutoff">
                    </Bar>
                    <defs>
                      <linearGradient id="colorIncome" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.9}/>
                        <stop offset="95%" stopColor="#818cf8" stopOpacity={0.8}/>
                      </linearGradient>
                    </defs>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 text-slate-600 text-xs uppercase tracking-wider">
                    <th className="py-3 px-4 font-bold rounded-tl-xl rounded-bl-xl border-y border-l border-slate-200">Department</th>
                    <th className="py-3 px-4 font-bold text-center border-y border-slate-200">2024 Actual</th>
                  </tr>
                </thead>
                <tbody>
                  {branchCutoffsData.length === 0 ? (
                    <tr>
                      <td colSpan="4" className="text-center py-8 text-slate-500">
                        No cutoff data available for this configuration.
                      </td>
                    </tr>
                  ) : (
                    branchCutoffsData.map((bInfo, idx) => (
                      <tr key={idx} className="border-b border-slate-100 last:border-0 hover:bg-slate-50/50 transition-colors">
                        <td className="py-4 px-4">
                          <span className="font-semibold text-slate-800 line-clamp-1" title={bInfo.branch_name}>{bInfo.branch_name}</span>
                        </td>
                        <td className="py-4 px-4 text-center">
                          <span className="inline-block min-w-[3rem] font-bold text-indigo-700">
                            {bInfo.data[2024] || '-'}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
              <div className="mt-4 p-3 bg-indigo-50/50 border border-indigo-100 rounded-lg text-xs text-indigo-800 flex items-start gap-2">
                <span className="mt-0.5">ℹ️</span>
                <p>Cutoff marks are from the official 2024 TNEA results. 2025 cutoffs will be updated shortly after the results are officially announced.</p>
              </div>
            </div>

          </div>
        </div>

      </div>
    </div>
  );
}
