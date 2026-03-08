import { useState } from 'react';
import axios from 'axios';
import { User, Lock, Mail, ArrowRight, Loader2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function Login() {
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
  });

  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    try {
      if (isLogin) {
        // Login Request
        const response = await axios.post('http://localhost:8000/api/v1/auth/login', {
          email: formData.email,
          password: formData.password
        });
        localStorage.setItem('token', response.data.access_token);
        localStorage.setItem('user', JSON.stringify(response.data.user));
        navigate('/'); // Redirect to home on success
      } else {
        // Register Request
        const response = await axios.post('http://localhost:8000/api/v1/auth/register', {
          name: formData.name,
          email: formData.email,
          password: formData.password
        });
        localStorage.setItem('token', response.data.access_token);
        localStorage.setItem('user', JSON.stringify(response.data.user));
        navigate('/'); // Redirect to home on success
      }
    } catch (err) {
      setError(
        err.response?.data?.detail || 'An unexpected error occurred. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  return (
    <div className="flex-1 flex items-center justify-center p-4 py-12">
      <div className="w-full max-w-md bg-white p-8 rounded-3xl shadow-xl shadow-slate-900/5 border border-slate-100">
        
        {/* Header */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center p-3 bg-gradient-to-tr from-primary-600 to-indigo-500 rounded-2xl shadow-lg shadow-primary-500/20 mb-6">
            <User className="text-white" size={28} strokeWidth={2.5} />
          </div>
          <h2 className="text-3xl font-bold tracking-tight text-slate-900">
            {isLogin ? 'Welcome back' : 'Create an account'}
          </h2>
          <p className="text-sm font-medium text-slate-500 mt-2">
            {isLogin 
              ? 'Enter your credentials to access your shortlists.' 
              : 'Sign up to get personalized college recommendations.'}
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-5">
          
          {error && (
            <div className="bg-red-50 text-red-600 text-sm font-medium p-4 rounded-xl border border-red-100 flex items-start gap-2">
              <span className="shrink-0 mt-0.5">⚠️</span>
              <p>{typeof error === 'string' ? error : JSON.stringify(error)}</p>
            </div>
          )}

          {!isLogin && (
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Full Name</label>
              <div className="relative">
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required={!isLogin}
                  placeholder="John Doe"
                  className="w-full bg-slate-50 border border-slate-200 text-slate-900 placeholder:text-slate-400 rounded-xl px-4 py-3 pl-11 focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 outline-none transition-all"
                />
                <User className="absolute left-3.5 top-3.5 text-slate-400 pointer-events-none" size={18} />
              </div>
            </div>
          )}

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">Email Address</label>
            <div className="relative">
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                required
                placeholder="you@example.com"
                className="w-full bg-slate-50 border border-slate-200 text-slate-900 placeholder:text-slate-400 rounded-xl px-4 py-3 pl-11 focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 outline-none transition-all"
              />
              <Mail className="absolute left-3.5 top-3.5 text-slate-400 pointer-events-none" size={18} />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">Password</label>
            <div className="relative">
              <input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                required
                placeholder="••••••••"
                minLength={6}
                className="w-full bg-slate-50 border border-slate-200 text-slate-900 placeholder:text-slate-400 rounded-xl px-4 py-3 pl-11 focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 outline-none transition-all"
              />
              <Lock className="absolute left-3.5 top-3.5 text-slate-400 pointer-events-none" size={18} />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-primary-600 to-primary-500 hover:from-primary-500 hover:to-indigo-500 text-white font-semibold py-3.5 rounded-xl shadow-lg shadow-primary-500/25 transition-all active:scale-[0.98] disabled:opacity-70 disabled:pointer-events-none mt-4"
          >
            {loading ? <Loader2 className="animate-spin" size={20} /> : <>{isLogin ? 'Sign In' : 'Sign Up'} <ArrowRight size={18} /></>}
          </button>
        </form>

        {/* Toggle Mode */}
        <div className="mt-8 text-center text-sm font-medium text-slate-500">
          {isLogin ? "Don't have an account?" : "Already have an account?"}{' '}
          <button
            onClick={() => {
              setIsLogin(!isLogin);
              setError('');
              setFormData({ name: '', email: '', password: '' });
            }}
            className="text-primary-600 hover:text-primary-700 hover:underline transition-all"
          >
            {isLogin ? 'Create one now' : 'Sign in here'}
          </button>
        </div>

      </div>
    </div>
  );
}
