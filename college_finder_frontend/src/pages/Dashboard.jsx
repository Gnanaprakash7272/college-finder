import { useState, useEffect } from 'react';
import axios from 'axios';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import { Bookmark, Star, Trash2, ArrowRight, GraduationCap, CheckSquare, X, BarChart2, Download, Bot, Sparkles, Bell, BookOpen, MapPin, Phone, Mail, User2 } from 'lucide-react';
import { useNavigate, Link } from 'react-router-dom';

export default function Dashboard() {
  const [user, setUser] = useState(null);
  const [shortlists, setShortlists] = useState([]);
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Comparison State
  const [selectedForCompare, setSelectedForCompare] = useState([]);
  const [comparisonData, setComparisonData] = useState(null);
  const [isComparing, setIsComparing] = useState(false);
  const [showCompareModal, setShowCompareModal] = useState(false);

  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');
    if (!token || !userData) { navigate('/login'); return; }
    setUser(JSON.parse(userData));
    fetchDashboardData(token);
  }, [navigate]);

  const fetchDashboardData = async (token) => {
    setLoading(true);
    try {
      const shortlistRes = await axios.get('http://localhost:8000/api/v1/shortlists', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setShortlists(shortlistRes.data.shortlists || []);

      const recRes = await axios.get('http://localhost:8000/api/v1/recommendations', {
        params: { limit: 5 },
        headers: { Authorization: `Bearer ${token}` }
      });
      setRecommendations(recRes.data.recommendations || []);
    } catch (error) {
      if (error.response?.status === 401) { localStorage.clear(); navigate('/login'); }
    } finally {
      setLoading(false);
    }
  };

  const removeShortlist = async (collegeId, branchId) => {
    try {
      const token = localStorage.getItem('token');
      await axios.delete('http://localhost:8000/api/v1/shortlists', {
        headers: { Authorization: `Bearer ${token}` },
        data: { college_id: collegeId, branch_id: branchId }
      });
      setShortlists(shortlists.filter(s => !(s.college_id === collegeId && s.branch_id === branchId)));
      setSelectedForCompare(prev => prev.filter(p => !(p.college_id === collegeId && p.branch_id === branchId)));
    } catch (error) { alert('Failed to remove from shortlist.'); }
  };

  const toggleSelection = (collegeId, branchId) => {
    setSelectedForCompare(prev => {
      const exists = prev.find(p => p.college_id === collegeId && p.branch_id === branchId);
      if (exists) return prev.filter(p => !(p.college_id === collegeId && p.branch_id === branchId));
      if (prev.length >= 3) { alert('You can compare up to 3 colleges at a time.'); return prev; }
      return [...prev, { college_id: collegeId, branch_id: branchId }];
    });
  };

  const handleCompare = async () => {
    if (selectedForCompare.length < 2) return;
    setIsComparing(true);
    try {
      const token = localStorage.getItem('token');
      const res = await axios.post('http://localhost:8000/api/v1/shortlists/compare', 
        { pairs: selectedForCompare },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setComparisonData(res.data.items);
      setShowCompareModal(true);
    } catch (err) { alert('Failed to load comparison data.'); } 
    finally { setIsComparing(false); }
  };

  const downloadPDF = () => {
    if (shortlists.length === 0) return;
    const doc = new jsPDF();
    doc.setFontSize(22);
    doc.setTextColor(79, 70, 229);
    doc.text("College Finder - My Shortlist", 14, 20);
    doc.setFontSize(11);
    doc.setTextColor(100, 116, 139);
    doc.text(`Generated on: ${new Date().toLocaleDateString()} by ${user?.name || 'Student'}`, 14, 28);
    const tableData = shortlists.map((item, index) => [
      index + 1, item.college_name, item.branch_name,
      new Date(item.created_at).toLocaleDateString()
    ]);
    doc.autoTable({
      startY: 35,
      head: [['#', 'College Name', 'Branch', 'Added On']],
      body: tableData,
      theme: 'grid',
      headStyles: { fillColor: [79, 70, 229], textColor: 255 },
      styles: { fontSize: 10, cellPadding: 4 },
    });
    doc.save("TNEA_College_Shortlist.pdf");
  };

  if (loading || !user) {
    return (
      <div className="flex-1 flex items-center justify-center min-h-[50vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-7xl mx-auto px-4 py-8 space-y-8">
      
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-primary-600 to-indigo-600 rounded-3xl p-8 text-white shadow-xl shadow-primary-500/20 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10 pointer-events-none">
          <div className="absolute -bottom-4 -right-4 w-80 h-80 bg-white rounded-full"></div>
          <div className="absolute top-4 right-32 w-40 h-40 bg-white rounded-full"></div>
        </div>
        <div className="relative z-10">
          <h1 className="text-3xl font-extrabold mb-2">Welcome back, {user.name}! 👋</h1>
          <p className="opacity-90 max-w-2xl text-base">
            Your personalized TNEA admission dashboard. You have shortlisted <strong>{shortlists.length}</strong> colleges and have <strong>{recommendations.length}</strong> AI recommendations waiting.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <div className="bg-white/20 px-4 py-2 rounded-xl backdrop-blur-sm border border-white/10">
              <span className="opacity-80 text-xs uppercase font-semibold tracking-wider">Community</span>
              <p className="font-bold text-lg">{user.community || 'Not set'}</p>
            </div>
            <div className="bg-white/20 px-4 py-2 rounded-xl backdrop-blur-sm border border-white/10">
              <span className="opacity-80 text-xs uppercase font-semibold tracking-wider">Role</span>
              <p className="font-bold text-lg capitalize">{user.role}</p>
            </div>
            <div className="bg-white/20 px-4 py-2 rounded-xl backdrop-blur-sm border border-white/10">
              <span className="opacity-80 text-xs uppercase font-semibold tracking-wider">Shortlisted</span>
              <p className="font-bold text-lg">{shortlists.length} Colleges</p>
            </div>
          </div>
          <div className="mt-6 flex flex-wrap gap-3">
            <button onClick={() => navigate('/ai-counselor')} className="flex items-center gap-2 bg-white text-primary-700 px-5 py-2.5 rounded-xl font-bold shadow-sm hover:shadow-md transition-all text-sm">
              <Bot size={18} /> Talk to AI Counselor
            </button>
            <button onClick={() => navigate('/cutoffs')} className="flex items-center gap-2 bg-white/15 border border-white/30 text-white px-5 py-2.5 rounded-xl font-bold hover:bg-white/25 transition-all text-sm">
              <BookOpen size={18} /> Browse Cutoffs
            </button>
          </div>
        </div>
      </div>

      {/* Profile Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 bg-amber-50 rounded-xl flex items-center justify-center shrink-0">
            <Star className="text-amber-500" size={22} />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Shortlisted</p>
            <h2 className="text-2xl font-extrabold text-slate-900">{shortlists.length}</h2>
          </div>
        </div>
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 bg-emerald-50 rounded-xl flex items-center justify-center shrink-0">
            <GraduationCap className="text-emerald-500" size={22} />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">AI Picks</p>
            <h2 className="text-2xl font-extrabold text-slate-900">{recommendations.length}</h2>
          </div>
        </div>
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 bg-indigo-50 rounded-xl flex items-center justify-center shrink-0">
            <BarChart2 className="text-indigo-500" size={22} />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Compare</p>
            <h2 className="text-2xl font-extrabold text-slate-900">{selectedForCompare.length}/3</h2>
          </div>
        </div>
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 bg-rose-50 rounded-xl flex items-center justify-center shrink-0">
            <Bell className="text-rose-500" size={22} />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">TNEA Year</p>
            <h2 className="text-2xl font-extrabold text-slate-900">2025</h2>
          </div>
        </div>
      </div>

      {/* AI Counselor CTA Banner */}
      <div className="bg-slate-900 rounded-3xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 relative overflow-hidden shadow-lg">
        <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3 pointer-events-none"></div>
        <div className="relative z-10 flex items-start gap-4">
          <div className="w-12 h-12 bg-indigo-600 rounded-2xl flex items-center justify-center shrink-0 shadow-lg shadow-indigo-500/30">
            <Bot size={26} className="text-white" />
          </div>
          <div>
            <h3 className="text-xl font-extrabold text-white flex items-center gap-2">
              Agentic AI Admission Counselor <Sparkles size={16} className="text-amber-400" />
            </h3>
            <p className="text-slate-300 text-sm mt-1 max-w-lg">
              Not sure which college to apply to? Our AI is directly connected to the live TNEA database. Just type your cutoff score and it will find real matching colleges for your community — instantly!
            </p>
          </div>
        </div>
        <button onClick={() => navigate('/ai-counselor')} className="shrink-0 flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white px-6 py-3 rounded-xl font-bold transition-all shadow-lg shadow-indigo-500/30">
          Start Chat <ArrowRight size={18} />
        </button>
      </div>

      {/* My Profile Card + Shortlists + Recommendations */}
      <div className="grid lg:grid-cols-3 gap-8">

        {/* Profile Info Card */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm lg:col-span-1 flex flex-col">
          <h2 className="text-xl font-bold text-slate-900 mb-5 flex items-center gap-2">
            <User2 size={20} className="text-primary-500" /> My Profile
          </h2>
          <div className="flex flex-col items-center py-4 mb-4 bg-slate-50 rounded-2xl border border-slate-100">
            <div className="w-16 h-16 bg-gradient-to-br from-primary-600 to-indigo-600 rounded-full flex items-center justify-center text-white text-2xl font-extrabold shadow-lg shadow-primary-500/30 mb-3">
              {user.name?.charAt(0).toUpperCase()}
            </div>
            <p className="font-bold text-slate-900 text-lg">{user.name}</p>
            <span className={`mt-1 px-2 py-0.5 text-xs font-bold rounded-md ${user.role === 'admin' ? 'bg-indigo-100 text-indigo-700' : 'bg-emerald-100 text-emerald-700'}`}>
              {user.role}
            </span>
          </div>
          <div className="space-y-3 flex-1">
            <div className="flex items-center gap-3 text-sm">
              <Mail size={16} className="text-slate-400 shrink-0" />
              <span className="text-slate-600 truncate">{user.email}</span>
            </div>
            {user.phone && (
              <div className="flex items-center gap-3 text-sm">
                <Phone size={16} className="text-slate-400 shrink-0" />
                <span className="text-slate-600">{user.phone}</span>
              </div>
            )}
            <div className="flex items-center gap-3 text-sm">
              <GraduationCap size={16} className="text-slate-400 shrink-0" />
              <span className="text-slate-600">Community: <strong>{user.community || 'Not set'}</strong></span>
            </div>
          </div>
          <button onClick={() => navigate('/profile')} className="mt-5 w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 rounded-xl text-sm font-bold transition-all">
            Edit Profile
          </button>
        </div>

        {/* Shortlists Section */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm lg:col-span-2">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 bg-amber-50 rounded-xl">
              <Star className="text-amber-500" size={22} />
            </div>
            <h2 className="text-xl font-bold text-slate-900">My Shortlist</h2>
            <div className="ml-auto flex items-center gap-3">
              <span className="bg-slate-100 text-slate-600 px-3 py-1 rounded-full text-sm font-bold">{shortlists.length}</span>
              {shortlists.length > 0 && (
                <button onClick={downloadPDF} className="flex items-center gap-2 px-3 py-1.5 bg-primary-50 text-primary-700 hover:bg-primary-100 rounded-lg text-sm font-bold transition-colors border border-primary-100">
                  <Download size={16} /> PDF
                </button>
              )}
            </div>
          </div>
          <div className="space-y-3 max-h-[400px] overflow-y-auto pr-1">
            {shortlists.length === 0 ? (
              <div className="text-center py-10 bg-slate-50 text-slate-500 rounded-2xl border border-dashed border-slate-300">
                <Bookmark className="mx-auto mb-3 opacity-50" size={32} />
                <p>No colleges shortlisted yet.</p>
                <button onClick={() => navigate('/cutoffs')} className="text-primary-600 font-medium mt-2 hover:underline">Browse Cutoffs →</button>
              </div>
            ) : (
              shortlists.map((item) => {
                const isSelected = selectedForCompare.some(p => p.college_id === item.college_id && p.branch_id === item.branch_id);
                return (
                  <div key={item.id} className={`p-4 border rounded-2xl hover:bg-slate-50 transition-colors group relative flex gap-4 items-start ${isSelected ? 'border-primary-500 bg-primary-50/30' : 'border-slate-100 bg-slate-50/50'}`}>
                    <button onClick={() => toggleSelection(item.college_id, item.branch_id)} className={`mt-1 shrink-0 w-5 h-5 rounded border flex items-center justify-center transition-colors ${isSelected ? 'bg-primary-600 border-primary-600' : 'border-slate-300 hover:border-primary-500 bg-white'}`}>
                      {isSelected && <CheckSquare className="text-white w-4 h-4" />}
                    </button>
                    <div className="pr-8 flex-1">
                      <Link to={`/colleges/${item.college_id}`} className="font-bold text-slate-900 line-clamp-1 hover:text-primary-600 transition-colors">
                        {item.college_name}
                      </Link>
                      <p className="text-sm font-medium text-slate-600 mt-0.5">{item.branch_name}</p>
                      <p className="text-xs text-slate-400 mt-1">Added {new Date(item.created_at).toLocaleDateString()}</p>
                    </div>
                    <button onClick={() => removeShortlist(item.college_id, item.branch_id)} className="absolute top-4 right-4 p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors opacity-0 group-hover:opacity-100">
                      <Trash2 size={16} />
                    </button>
                  </div>
                );
              })
            )}
          </div>
          {shortlists.length > 0 && (
            <div className="pt-4 mt-4 border-t border-slate-100 flex justify-end">
              <button onClick={handleCompare} disabled={selectedForCompare.length < 2 || isComparing} className="flex items-center gap-2 bg-slate-900 hover:bg-slate-800 disabled:bg-slate-300 text-white px-5 py-2.5 rounded-xl font-bold transition-colors text-sm">
                {isComparing ? <><div className="animate-spin w-4 h-4 border-2 border-white/30 border-t-white rounded-full"></div> Loading...</> : <><BarChart2 size={18} /> Compare ({selectedForCompare.length})</>}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Recommendations Section */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2 bg-emerald-50 rounded-xl">
            <GraduationCap className="text-emerald-500" size={22} />
          </div>
          <h2 className="text-xl font-bold text-slate-900">AI Recommendations for You</h2>
          <p className="text-sm text-slate-400 ml-auto">Based on your community: <strong className="text-slate-700">{user.community}</strong></p>
        </div>
        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
          {recommendations.length === 0 ? (
            <div className="col-span-3 text-center py-10 bg-slate-50 text-slate-500 rounded-2xl border border-dashed border-slate-300">
              <p>Not enough data for recommendations.</p>
              <button onClick={() => navigate('/profile')} className="text-primary-600 font-medium mt-2 hover:underline">Update your Profile →</button>
            </div>
          ) : (
            recommendations.map((item, idx) => (
              <div key={idx} className="p-5 border border-slate-100 rounded-2xl relative overflow-hidden hover:shadow-md transition-shadow">
                <div className="absolute top-0 left-0 w-1 h-full bg-emerald-500 rounded-l-2xl"></div>
                <Link to={`/colleges/${item.college_id}`} className="font-bold text-slate-900 line-clamp-2 hover:text-primary-600 transition-colors block">{item.college_name}</Link>
                <p className="text-sm font-medium text-slate-600 mt-1">{item.branch_name}</p>
                <div className="mt-3 flex items-center gap-2 flex-wrap">
                  <span className="inline-flex items-center gap-1 text-xs font-bold px-2 py-1 bg-emerald-50 text-emerald-700 rounded-md">
                    Cutoff: {item.cutoff_score}
                  </span>
                  <span className="text-xs text-slate-500">{item.community} · {item.year}</span>
                </div>
                <p className="text-xs mt-3 text-emerald-600 font-medium bg-emerald-50 inline-block px-2 py-1 rounded">
                  ✨ {item.match_reason}
                </p>
              </div>
            ))
          )}
        </div>
        {recommendations.length > 0 && (
          <button onClick={() => navigate('/cutoffs')} className="w-full flex justify-center items-center gap-2 py-3 mt-4 text-sm font-bold text-primary-600 bg-primary-50 hover:bg-primary-100 rounded-xl transition-colors">
            View all cutoffs <ArrowRight size={16} />
          </button>
        )}
      </div>

      {/* Comparison Modal */}
      {showCompareModal && comparisonData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
          <div className="bg-white rounded-3xl w-full max-w-4xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between p-6 border-b border-slate-100">
              <h2 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
                <BarChart2 className="text-primary-500" /> College Comparison
              </h2>
              <button onClick={() => setShowCompareModal(false)} className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full">
                <X size={24} />
              </button>
            </div>
            <div className="p-6 overflow-auto">
              <table className="w-full text-left border-collapse min-w-max">
                <thead>
                  <tr>
                    <th className="py-3 px-4 border-b-2 border-slate-200 text-slate-500 text-sm w-32 font-semibold">Community</th>
                    {comparisonData.map((item, i) => (
                      <th key={i} className="py-3 px-4 border-b-2 border-slate-200 align-top">
                        <div className="font-bold text-slate-900 line-clamp-2 max-w-[250px]">{item.college_name}</div>
                        <div className="mt-2 text-sm text-slate-600 bg-slate-50 p-2 rounded-lg border border-slate-100">
                          <div className="font-semibold text-primary-700">{item.branch_name}</div>
                          <div className="text-xs text-slate-400 mt-1">Code: {item.college_code}</div>
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {["OC", "BC", "BCM", "MBC", "SC", "SCA", "ST"].map(comm => (
                    <tr key={comm} className="hover:bg-slate-50/50 border-b border-slate-100 last:border-0">
                      <td className="py-4 px-4 font-bold text-slate-700 bg-slate-50/50">{comm}</td>
                      {comparisonData.map((item, i) => {
                        const score = item.latest_cutoffs[comm];
                        return (
                          <td key={i} className="py-4 px-4">
                            {score ? (
                              <span className="inline-flex px-3 py-1 bg-emerald-50 text-emerald-700 font-bold rounded-full">{score}</span>
                            ) : (
                              <span className="text-slate-300">-</span>
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
              <div className="mt-6 p-4 rounded-xl bg-amber-50 border border-amber-100 flex gap-3 text-amber-800 text-sm">
                <span className="text-amber-500">ℹ️</span>
                <p>Scores shown are the latest available cutoffs for each community across selected branches.</p>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
