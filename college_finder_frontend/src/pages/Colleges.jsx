import { useState, useEffect } from 'react';
import axios from 'axios';
import { Search, MapPin, Building2, Code, ChevronRight, Loader2 } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Colleges() {
  const [colleges, setColleges] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const fetchColleges = async () => {
    setLoading(true);
    try {
      const response = await axios.get('http://localhost:8000/api/v1/colleges', {
        params: {
          name: search || undefined,
          page,
          per_page: 12
        }
      });
      setColleges(response.data.colleges);
      setTotalPages(Math.ceil(response.data.total / 12));
    } catch (error) {
      console.error('Failed to fetch colleges', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchColleges();
  }, [search, page]);

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1); // Reset page on new search
  };

  return (
    <div className="w-full max-w-7xl mx-auto px-4 py-8">
      
      {/* Header & Search */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-10">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Engineering Colleges</h1>
          <p className="text-slate-500 mt-2">Browse the full directory of TNEA colleges.</p>
        </div>
        
        <form onSubmit={handleSearch} className="w-full md:w-96 relative">
          <input 
            type="text" 
            placeholder="Search by college name..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-12 pr-4 py-3 rounded-xl bg-white border border-slate-200 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 shadow-sm transition-all text-slate-900"
          />
          <Search className="absolute left-4 top-3.5 text-slate-400" size={20} />
        </form>
      </div>

      {/* Loading state */}
      {loading && colleges.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-primary-600">
          <Loader2 className="animate-spin mb-4" size={40} />
          <p className="font-medium text-slate-500">Loading colleges...</p>
        </div>
      ) : (
        <>
          {/* Grid View */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {colleges.map((college) => (
              <Link to={`/colleges/${college.id}`} key={college.id} className="bg-white border border-slate-200 rounded-2xl p-6 hover:shadow-lg hover:shadow-primary-500/5 transition-all group flex flex-col h-full cursor-pointer">
                <div className="mb-4">
                  <div className="flex justify-between items-start gap-4">
                    <h2 className="text-lg font-bold text-slate-900 leading-tight group-hover:text-primary-600 transition-colors line-clamp-2">
                      {college.name}
                    </h2>
                    <span className="bg-slate-100 text-slate-600 px-2 py-1 rounded text-xs font-bold shrink-0">
                      TNEA: {college.code}
                    </span>
                  </div>
                </div>
                
                <div className="space-y-3 mt-auto mb-6">
                  {college.city && (
                    <div className="flex items-center gap-2 text-sm text-slate-600">
                      <MapPin size={16} className="text-slate-400" />
                      <span>{college.city}</span>
                    </div>
                  )}
                  {college.type && (
                    <div className="flex items-center gap-2 text-sm text-slate-600">
                      <Building2 size={16} className="text-slate-400" />
                      <span>{college.type}</span>
                    </div>
                  )}
                </div>

                <div className="mt-auto pt-4 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-sm font-medium text-primary-600">View College Profile</span>
                  <div className="w-8 h-8 rounded-full bg-primary-50 flex items-center justify-center group-hover:bg-primary-600 transition-colors">
                    <ChevronRight size={16} className="text-primary-600 group-hover:text-white transition-colors" />
                  </div>
                </div>
              </Link>
            ))}
          </div>

          {/* Empty State */}
          {!loading && colleges.length === 0 && (
            <div className="text-center py-20 bg-white rounded-2xl border border-dashed border-slate-300">
              <Building2 size={48} className="mx-auto text-slate-300 mb-4" />
              <h3 className="text-lg font-bold text-slate-900">No colleges found</h3>
              <p className="text-slate-500 mt-2">Try adjusting your search terms.</p>
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex justify-center items-center gap-4 mt-12 bg-white px-6 py-4 rounded-xl shadow-sm border border-slate-200 w-max mx-auto">
              <button 
                onClick={() => setPage(Math.max(1, page - 1))}
                disabled={page === 1}
                className="px-4 py-2 font-medium bg-slate-100 text-slate-700 rounded-lg hover:bg-slate-200 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                Previous
              </button>
              <span className="text-slate-600 font-medium">Page {page} of {totalPages}</span>
              <button 
                onClick={() => setPage(Math.min(totalPages, page + 1))}
                disabled={page === totalPages}
                className="px-4 py-2 font-medium bg-secondary-100 text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
