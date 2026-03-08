import { ArrowRight, Search, MapPin, Building, Activity } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Home() {
  return (
    <div className="flex-1 flex flex-col items-center justify-center p-4">
      
      {/* Hero Section */}
      <section className="w-full max-w-6xl mx-auto py-20 px-4 text-center">
        <div className="inline-block px-4 py-1.5 rounded-full bg-primary-50 text-primary-700 font-semibold text-sm mb-6 border border-primary-200">
          TNEA Engineering Admissions
        </div>
        
        <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight text-slate-900 mb-8 leading-tight">
          Find your dream <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-600 to-indigo-500">college</span>
          <br className="hidden md:block" /> with confidence.
        </h1>
        
        <p className="text-xl text-slate-600 mb-12 max-w-2xl mx-auto leading-relaxed">
          Accurate cutoff analysis, detailed college profiles, and personalized recommendations based on past year TNEA data.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
          <Link
            to="/colleges"
            className="flex items-center gap-2 bg-slate-900 hover:bg-slate-800 text-white px-8 py-4 rounded-xl font-medium text-lg transition-all active:scale-95 shadow-lg shadow-slate-900/20 w-full sm:w-auto justify-center"
          >
            <Search size={20} />
            Search Colleges
          </Link>
          <Link
            to="/cutoffs"
            className="flex items-center gap-2 bg-white hover:bg-slate-50 text-slate-800 border border-slate-200 px-8 py-4 rounded-xl font-medium text-lg transition-all active:scale-95 w-full sm:w-auto justify-center"
          >
            <Activity size={20} />
            Check Cutoffs
            <ArrowRight size={20} className="ml-1 opacity-70" />
          </Link>
        </div>
      </section>

      {/* Features Grid */}
      <section className="w-full max-w-6xl mx-auto py-16 px-4">
        <div className="grid md:grid-cols-3 gap-8">
          
          <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
            <div className="w-14 h-14 bg-indigo-50 rounded-xl flex items-center justify-center mb-6">
              <Building className="text-indigo-600" size={28} />
            </div>
            <h3 className="text-xl font-bold text-slate-900 mb-3">Complete Directory</h3>
            <p className="text-slate-600 leading-relaxed">
              Browse through a comprehensive list of all engineering colleges in Tamil Nadu. Apply filters for quick discovery.
            </p>
          </div>

          <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden group">
            <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-primary-400 to-primary-600 transform origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-300"></div>
            <div className="w-14 h-14 bg-primary-50 rounded-xl flex items-center justify-center mb-6">
              <Activity className="text-primary-600" size={28} />
            </div>
            <h3 className="text-xl font-bold text-slate-900 mb-3">AI & ML Predicted Cutoffs</h3>
            <p className="text-slate-600 leading-relaxed">
              Check accurate past-year cutoff scores and use our newly integrated <strong>Machine Learning AI</strong> to view the strictly computed Expected Cutoffs for 2026!
            </p>
          </div>

          <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
            <div className="w-14 h-14 bg-emerald-50 rounded-xl flex items-center justify-center mb-6">
              <MapPin className="text-emerald-600" size={28} />
            </div>
            <h3 className="text-xl font-bold text-slate-900 mb-3">Location & Branches</h3>
            <p className="text-slate-600 leading-relaxed">
              View district-wise lists of colleges and the available branches offering BE/BTech degrees.
            </p>
          </div>

        </div>
      </section>
      
    </div>
  );
}
