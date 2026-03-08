import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { GraduationCap, Search, Filter, LogIn, Menu, X, User, LogOut, LayoutDashboard, Bot, Download } from 'lucide-react';
import { useState, useEffect } from 'react';

export default function Layout() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [user, setUser] = useState(null);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    // Check local storage for user object and token on mount and route changes
    const storedUser = localStorage.getItem('user');
    const token = localStorage.getItem('token');
    if (storedUser && token) {
      setUser(JSON.parse(storedUser));
    } else {
      setUser(null);
    }
  }, [location.pathname]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    navigate('/');
  };

  const navLinks = [
    { name: 'Home', path: '/', icon: <GraduationCap size={20} /> },
    { name: 'Colleges', path: '/colleges', icon: <Search size={20} /> },
    { name: 'Cutoffs', path: '/cutoffs', icon: <Filter size={20} /> },
    { name: 'Choice Filling', path: '/choice-filling', icon: <Download size={20} /> },
    { name: 'AI Assistant', path: '/ai-counselor', icon: <Bot size={20} /> },
  ];

  const isActive = (path) => {
    return location.pathname === path;
  };

  return (
    <div className="min-h-screen flex flex-col font-sans select-none antialiased bg-slate-50">
      {/* Navbar */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center gap-3">
              <Link to="/" className="flex items-center gap-2 group">
                <div className="p-2 bg-primary-600 rounded-xl group-hover:bg-primary-500 transition-colors shadow-sm shadow-primary-500/20">
                  <GraduationCap className="text-white" size={24} strokeWidth={2.5} />
                </div>
                <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-slate-900 to-slate-700">
                  CollegeFinder
                </span>
              </Link>
            </div>

            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center space-x-1">
              {user && navLinks.map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all ${
                    isActive(link.path)
                      ? 'bg-slate-100 text-slate-900 ring-1 ring-slate-200'
                      : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
                  }`}
                >
                  {link.icon}
                  {link.name}
                </Link>
              ))}
              
              {user && <div className="w-px h-6 bg-slate-200 mx-2"></div>}
              
              {user ? (
                <div className="flex items-center gap-2">
                  <Link
                    to="/dashboard"
                    className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium text-primary-700 bg-primary-50 hover:bg-primary-100 transition-all"
                  >
                    <LayoutDashboard size={18} />
                    Dashboard
                  </Link>
                  <Link
                    to="/profile"
                    className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 transition-all"
                    title="Profile Settings"
                  >
                    <User size={18} />
                  </Link>
                  {user.role === 'admin' && (
                    <Link
                      to="/admin"
                      className="p-2 rounded-lg text-indigo-500 hover:bg-slate-100 transition-all font-bold"
                      title="Admin Dashboard"
                    >
                      Admin
                    </Link>
                  )}
                  <button
                    onClick={handleLogout}
                    className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium text-slate-600 hover:bg-red-50 hover:text-red-600 transition-all"
                  >
                    <LogOut size={18} />
                    Logout
                  </button>
                </div>
              ) : (
                <Link
                  to="/login"
                  className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium text-white shadow-sm shadow-primary-500/10 bg-gradient-to-t from-primary-600 to-primary-500 hover:from-primary-500 hover:to-primary-400 active:scale-95 transition-all"
                >
                  <LogIn size={18} />
                  Student Login
                </Link>
              )}
            </div>

            {/* Mobile menu button */}
            <div className="md:hidden flex items-center">
              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="p-2 rounded-md text-slate-500 hover:bg-slate-100 focus:outline-none"
              >
                {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile menu */}
        {isMobileMenuOpen && (
          <div className="md:hidden border-t border-slate-200 bg-white">
            <div className="px-2 pt-2 pb-3 space-y-1">
              {user && navLinks.map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={`flex items-center gap-3 px-3 py-3 rounded-lg font-medium ${
                    isActive(link.path)
                      ? 'bg-primary-50 text-primary-700'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  }`}
                >
                  {link.icon}
                  {link.name}
                </Link>
              ))}
              
              <div className="pt-2 border-t border-slate-100 mt-2">
                {user ? (
                  <>
                    <p className="px-3 pb-2 text-sm font-medium text-slate-500">
                      Logged in as <span className="text-slate-900">{user.name}</span>
                    </p>
                    <Link
                      to="/dashboard"
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="flex items-center gap-3 px-3 py-3 rounded-lg font-medium text-primary-700 bg-primary-50 mb-2"
                    >
                      <LayoutDashboard size={20} />
                      Dashboard
                    </Link>
                    <button
                      onClick={() => {
                        handleLogout();
                        setIsMobileMenuOpen(false);
                      }}
                      className="flex items-center justify-center gap-2 w-full px-4 py-3 rounded-lg text-base font-medium text-slate-700 bg-slate-100 hover:bg-red-50 hover:text-red-600"
                    >
                      <LogOut size={20} />
                      Logout
                    </button>
                  </>
                ) : (
                  <Link
                    to="/login"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="flex items-center justify-center gap-2 w-full px-4 py-3 rounded-lg text-base font-medium text-white shadow-sm bg-primary-600 hover:bg-primary-500"
                  >
                    <LogIn size={20} />
                    Login / Signup
                  </Link>
                )}
              </div>
            </div>
          </div>
        )}
      </nav>

      {/* Main Content Area */}
      <main className="flex-1 mt-16 flex flex-col">
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="mt-auto border-t border-slate-200 bg-white">
        <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-2 opacity-80">
            <GraduationCap className="text-primary-600" size={24} />
            <span className="text-lg font-bold text-slate-900">CollegeFinder</span>
          </div>
          <p className="text-sm text-slate-500 text-center">
            &copy; {new Date().getFullYear()} College Finder Platform. Built for Tamil Nadu Engineering Admissions.
          </p>
        </div>
      </footer>
    </div>
  );
}
