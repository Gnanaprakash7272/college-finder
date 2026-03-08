import { useState, useEffect } from 'react';
import axios from 'axios';
import { Search, Loader2, Bookmark, BookmarkCheck } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function Cutoffs() {
  const [cutoffs, setCutoffs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [shortlistingId, setShortlistingId] = useState(null);
  
  // Filters
  const [community, setCommunity] = useState('OC');
  const [year, setYear] = useState('2024');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const navigate = useNavigate();

  const isUserLoggedIn = () => !!localStorage.getItem('token');

  const fetchCutoffs = async () => {
    setLoading(true);
    try {
      const response = await axios.get('http://localhost:8000/api/v1/cutoffs', {
        params: {
          community,
          year,
          page,
          per_page: 20
        }
      });
      // Try to determine if already shortlisted if user is logged in
      const fetchedCutoffs = response.data.cutoffs;
      
      if (isUserLoggedIn()) {
         try {
           const token = localStorage.getItem('token');
           const stRes = await axios.get('http://localhost:8000/api/v1/shortlists', {
             headers: { Authorization: `Bearer ${token}` }
           });
           const shortlists = stRes.data.shortlists || [];
           
           // Map shortlists
           const matchedCutoffs = fetchedCutoffs.map(c => {
             const isShortlisted = shortlists.some(s => s.college_id === c.college_id && s.branch_id === c.branch_id);
             return { ...c, isShortlisted };
           });
           setCutoffs(matchedCutoffs);
         } catch(e) {
           setCutoffs(fetchedCutoffs);
         }
      } else {
        setCutoffs(fetchedCutoffs);
      }
      
      setTotalPages(Math.ceil(response.data.total / 20));
    } catch (error) {
      console.error('Failed to fetch cutoffs', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCutoffs();
  }, [community, year, page]);

  const toggleShortlist = async (cutoff, index) => {
    if (!isUserLoggedIn()) {
      alert("Please login as a student to save colleges to your shortlist.");
      navigate('/login');
      return;
    }

    const token = localStorage.getItem('token');
    setShortlistingId(cutoff.id);

    try {
      if (cutoff.isShortlisted) {
        await axios.delete('http://localhost:8000/api/v1/shortlists', {
          headers: { Authorization: `Bearer ${token}` },
          data: { college_id: cutoff.college_id, branch_id: cutoff.branch_id }
        });
      } else {
        await axios.post('http://localhost:8000/api/v1/shortlists', {
          college_id: cutoff.college_id, 
          branch_id: cutoff.branch_id
        }, {
          headers: { Authorization: `Bearer ${token}` }
        });
      }
      
      // Update UI state
      const updated = [...cutoffs];
      updated[index].isShortlisted = !updated[index].isShortlisted;
      setCutoffs(updated);
      
    } catch (error) {
      console.error('Failed to toggle shortlist', error);
      alert('Failed to update shortlist. Please try again later.');
    } finally {
      setShortlistingId(null);
    }
  };

  return (
    <div className="w-full max-w-7xl mx-auto px-4 py-8">
      
      {/* Header & Filters */}
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 mb-8">
        <h1 className="text-2xl font-bold text-slate-900 mb-6">Cutoff Analytics</h1>
        
        <div className="flex flex-wrap gap-4">
          <div className="flex-1 min-w-[200px]">
            <label className="block text-sm font-medium text-slate-700 mb-2">Community</label>
            <select 
              value={community}
              onChange={(e) => { setCommunity(e.target.value); setPage(1); }}
              className="w-full bg-slate-50 border border-slate-200 text-slate-900 rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 outline-none transition-all"
            >
              <option value="OC">OC (Open Competition)</option>
              <option value="BC">BC (Backward Class)</option>
              <option value="BCM">BCM (BC Muslim)</option>
              <option value="MBC">MBC (Most Backward)</option>
              <option value="SC">SC (Scheduled Caste)</option>
              <option value="SCA">SCA (SC Arunthathiyar)</option>
              <option value="ST">ST (Scheduled Tribe)</option>
            </select>
          </div>
          
          <div className="flex-1 min-w-[200px]">
            <label className="block text-sm font-medium text-slate-700 mb-2">Year</label>
            <select 
              value={year}
              onChange={(e) => { setYear(e.target.value); setPage(1); }}
              className="w-full bg-slate-50 border border-slate-200 text-slate-900 rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 outline-none transition-all"
            >
              <option value="2024">2024 (Actual)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Results */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 text-sm font-semibold">
                <th className="py-4 px-6 w-12"></th>
                <th className="py-4 px-6">College</th>
                <th className="py-4 px-6">Branch</th>
                <th className="py-4 px-6 text-center">Score ({year})</th>
              </tr>
            </thead>
            <tbody>
              {loading && cutoffs.length === 0 ? (
                <tr>
                  <td colSpan="4" className="py-12 text-center text-primary-600">
                    <Loader2 className="animate-spin inline-block mr-2" />
                    Fetching latest cutoffs...
                  </td>
                </tr>
              ) : cutoffs.length === 0 ? (
                <tr>
                  <td colSpan="4" className="py-12 text-center text-slate-500">
                    No cutoff data found for the selected criteria.
                  </td>
                </tr>
              ) : (
                cutoffs.map((cutoff, idx) => (
                  <tr key={cutoff.id} className="border-b border-slate-100 hover:bg-slate-50/80 transition-colors">
                    <td className="py-4 px-6">
                      <button 
                         onClick={() => toggleShortlist(cutoff, idx)}
                         disabled={shortlistingId === cutoff.id}
                         className="p-2 -ml-2 rounded-lg hover:bg-slate-200 transition-colors disabled:opacity-50"
                         title="Save to Shortlist"
                      >
                         {shortlistingId === cutoff.id ? (
                           <Loader2 size={20} className="animate-spin text-slate-400" />
                         ) : cutoff.isShortlisted ? (
                           <BookmarkCheck size={20} className="text-amber-500 fill-amber-500" />
                         ) : (
                           <Bookmark size={20} className="text-slate-400 hover:text-amber-500" />
                         )}
                      </button>
                    </td>
                    <td className="py-4 px-6">
                      <div className="flex flex-col">
                        <span className="font-semibold text-slate-900 line-clamp-1" title={cutoff.college_name}>
                          {cutoff.college_name}
                        </span>
                        <span className="text-xs text-slate-500 mt-1">Code: {cutoff.college_code}</span>
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <div className="flex flex-col">
                        <span className="font-medium text-slate-700">{cutoff.branch_name}</span>
                        {cutoff.branch_code && (
                          <span className="text-xs text-slate-500 mt-1">Branch Code: {cutoff.branch_code}</span>
                        )}
                      </div>
                    </td>
                    <td className="py-4 px-6 text-center">
                      <div className="inline-flex items-center justify-center px-3 py-1 bg-emerald-50 text-emerald-700 rounded-full font-bold shadow-sm">
                        {cutoff.cutoff_score}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination */}
      {!loading && totalPages > 1 && (
        <div className="flex justify-center items-center gap-4 mt-8">
          <button 
            onClick={() => setPage(Math.max(1, page - 1))}
            disabled={page === 1}
            className="px-4 py-2 font-medium bg-white border border-slate-200 text-slate-700 rounded-lg hover:bg-slate-50 disabled:opacity-50 transition-colors"
          >
            Previous
          </button>
          <span className="text-slate-600 font-medium bg-white px-4 py-2 rounded-lg border border-slate-200">
            {page} / {totalPages}
          </span>
          <button 
            onClick={() => setPage(Math.min(totalPages, page + 1))}
            disabled={page === totalPages}
            className="px-4 py-2 font-medium bg-white border border-slate-200 text-slate-700 rounded-lg hover:bg-slate-50 disabled:opacity-50 transition-colors"
          >
            Next
          </button>
        </div>
      )}

    </div>
  );
}
