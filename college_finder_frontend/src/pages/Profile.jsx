import { useState, useEffect } from 'react';
import axios from 'axios';
import { User, Settings, Save, Loader2, ArrowLeft } from 'lucide-react';
import { useNavigate, Link } from 'react-router-dom';

export default function Profile() {
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [message, setMessage] = useState({ type: '', text: '' });
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: '',
    community: 'OC',
    preferred_branches: '',
    preferred_colleges: ''
  });

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        navigate('/login');
        return;
      }

      const response = await axios.get('http://localhost:8000/api/v1/auth/me', {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      const user = response.data;
      setFormData({
        name: user.name || '',
        community: user.community || 'OC',
        preferred_branches: user.preferred_branches?.join(', ') || '',
        preferred_colleges: user.preferred_colleges?.join(', ') || ''
      });
      
      // Update local storage user data to match DB
      localStorage.setItem('user', JSON.stringify(user));
    } catch (error) {
      console.error('Error fetching profile', error);
      if (error.response?.status === 401) {
        navigate('/login');
      }
    } finally {
      setInitialLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: '', text: '' });

    try {
      const token = localStorage.getItem('token');
      
      // Parse comma-separated strings into arrays
      const payload = {
        name: formData.name,
        community: formData.community,
        preferred_branches: formData.preferred_branches.split(',').map(s => s.trim()).filter(Boolean),
        preferred_colleges: formData.preferred_colleges.split(',').map(s => s.trim()).filter(Boolean),
      };

      const response = await axios.put('http://localhost:8000/api/v1/auth/me', payload, {
        headers: { Authorization: `Bearer ${token}` }
      });

      setMessage({ type: 'success', text: 'Profile updated successfully! Recommendations will now be personalized.' });
      
      // Update local storage and dispatch event to update navbar if needed
      localStorage.setItem('user', JSON.stringify(response.data));
    } catch (error) {
      setMessage({ type: 'error', text: 'Failed to update profile. Please try again.' });
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  if (initialLoading) {
    return (
      <div className="flex-1 flex items-center justify-center min-h-[50vh]">
        <Loader2 className="animate-spin text-primary-600" size={40} />
      </div>
    );
  }

  return (
    <div className="w-full max-w-3xl mx-auto px-4 py-8">
      
      <div className="mb-6 flex items-center gap-4">
        <Link to="/dashboard" className="p-2 bg-white rounded-full border border-slate-200 text-slate-500 hover:text-primary-600 hover:bg-primary-50 transition-colors shadow-sm">
          <ArrowLeft size={20} />
        </Link>
        <h1 className="text-3xl font-bold text-slate-900 flex items-center gap-3">
          <Settings className="text-primary-500" />
          Profile Settings
        </h1>
      </div>

      <div className="bg-white rounded-3xl p-8 border border-slate-200 shadow-sm">
        <p className="text-slate-600 mb-8">
          Update your community and preferences below. The AI Recommendation Engine will use this data to find your perfect matching colleges on your Dashboard.
        </p>

        {message.text && (
          <div className={`p-4 rounded-xl mb-6 flex items-start gap-3 border ${
            message.type === 'success' 
              ? 'bg-emerald-50 border-emerald-100 text-emerald-700' 
              : 'bg-red-50 border-red-100 text-red-600'
          }`}>
            <span className="mt-0.5">{message.type === 'success' ? '✅' : '⚠️'}</span>
            <p className="font-medium">{message.text}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Full Name</label>
              <input
                type="text"
                name="name"
                required
                value={formData.name}
                onChange={handleChange}
                className="w-full bg-slate-50 border border-slate-200 text-slate-900 rounded-xl px-4 py-3 focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 outline-none transition-all"
              />
            </div>
            
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Community</label>
              <select
                name="community"
                value={formData.community}
                onChange={handleChange}
                className="w-full bg-slate-50 border border-slate-200 text-slate-900 rounded-xl px-4 py-3 focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 outline-none transition-all"
              >
                <option value="OC">OC (Open Competition)</option>
                <option value="BC">BC (Backward Class)</option>
                <option value="BCM">BCM (BC Muslim)</option>
                <option value="MBC">MBC (Most Backward)</option>
                <option value="SC">SC (Scheduled Caste)</option>
                <option value="SCA">SCA (SC Arunthathiyar)</option>
                <option value="ST">ST (Scheduled Tribe)</option>
              </select>
              <p className="text-xs text-slate-500 mt-2">Crucial for accurate cutoff recommendations.</p>
            </div>
          </div>

          <div className="border-t border-slate-100 pt-6">
            <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
              <User size={18} className="text-slate-400" />
              Recommendation Preferences
            </h3>
            
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Preferred Branch Codes (Comma-separated)</label>
                <input
                  type="text"
                  name="preferred_branches"
                  value={formData.preferred_branches}
                  onChange={handleChange}
                  placeholder="e.g. CS, IT, EC, ME"
                  className="w-full bg-slate-50 border border-slate-200 text-slate-900 placeholder:text-slate-400 rounded-xl px-4 py-3 focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 outline-none transition-all"
                />
                <p className="text-xs text-slate-500 mt-2">We will prioritize colleges offering these exact branch codes.</p>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Preferred College Codes (Comma-separated)</label>
                <input
                  type="text"
                  name="preferred_colleges"
                  value={formData.preferred_colleges}
                  onChange={handleChange}
                  placeholder="e.g. 1, 2, 2006, 2007"
                  className="w-full bg-slate-50 border border-slate-200 text-slate-900 placeholder:text-slate-400 rounded-xl px-4 py-3 focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 outline-none transition-all"
                />
                <p className="text-xs text-slate-500 mt-2">We will highlight any open branches in these specific colleges.</p>
              </div>
            </div>
          </div>

          <div className="flex justify-end pt-4">
            <button
              type="submit"
              disabled={loading}
              className="flex items-center gap-2 bg-primary-600 hover:bg-primary-500 text-white px-8 py-3 rounded-xl font-medium shadow-sm shadow-primary-500/30 transition-all active:scale-95 disabled:opacity-70 disabled:pointer-events-none"
            >
              {loading ? (
                <><Loader2 size={18} className="animate-spin" /> Saving...</>
              ) : (
                <><Save size={18} /> Save Preferences</>
              )}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
}
