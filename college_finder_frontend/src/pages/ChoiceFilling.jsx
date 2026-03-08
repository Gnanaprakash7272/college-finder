import { useState, useEffect } from 'react';
import axios from 'axios';
import { jsPDF } from 'jspdf';
import 'jspdf-autotable';
import { Target, Download, Calculator, Loader2, Sparkles, AlertCircle, Building2 } from 'lucide-react';

export default function ChoiceFilling() {
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState([]);
  const [searchParams, setSearchParams] = useState({
    cutoff: '',
    community: '',
    branch: ''
  });

  const [user, setUser] = useState(null);

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      const parsedUser = JSON.parse(storedUser);
      setUser(parsedUser);
      setSearchParams(prev => ({
        ...prev,
        community: parsedUser.community || 'OC'
      }));
    }
  }, []);

  const branchOptions = [
    { value: '', label: 'All Branches' },
    { value: 'Computer Science', label: 'Computer Science (CSE)' },
    { value: 'Information Technology', label: 'Information Technology (IT)' },
    { value: 'Artificial Intelligence', label: 'AI & Data Science (AIDS)' },
    { value: 'Electronics', label: 'Electronics & Communication (ECE)' },
    { value: 'Mechanical', label: 'Mechanical Engineering' },
    { value: 'Civil', label: 'Civil Engineering' }
  ];

  const communityOptions = ['OC', 'BC', 'BCM', 'MBC', 'SC', 'SCA', 'ST'];

  const getProbability = (userCutoff, collegeCutoff) => {
    const diff = userCutoff - collegeCutoff;
    if (diff >= 2) return { text: 'Safe', color: 'bg-emerald-100 text-emerald-700 border-emerald-200' };
    if (diff >= -1) return { text: 'Moderate', color: 'bg-amber-100 text-amber-700 border-amber-200' };
    return { text: 'Tough', color: 'bg-red-100 text-red-700 border-red-200' };
  };

  const handleGenerate = async (e) => {
    e.preventDefault();
    if (!searchParams.cutoff) return;
    
    setLoading(true);
    
    try {
      // In a real app we would hit a specific choice filling endpoint, but we can use the cutoffs endpoint 
      // with a slight variance up to +3 and down to -5 of their mark
      const maxCutoff = parseFloat(searchParams.cutoff) + 3;
      const minCutoff = parseFloat(searchParams.cutoff) - 5;
      
      const response = await axios.get('http://localhost:8000/api/v1/cutoffs', {
        params: {
          min_cutoff: minCutoff,
          max_cutoff: maxCutoff,
          community: searchParams.community,
          branch_name: searchParams.branch,
          limit: 30
        }
      });
      
      // Sort them to create the "Choice order"
      const ordered = response.data.items.sort((a, b) => b.cutoff_score - a.cutoff_score);
      setResults(ordered);
    } catch (error) {
      console.error('Error generating list:', error);
    } finally {
      setLoading(false);
    }
  };

  const downloadPDF = () => {
    const doc = new jsPDF();
    
    // Header
    doc.setFontSize(20);
    doc.setTextColor(79, 70, 229); // Indigo 600
    doc.text('TNEA Optimal Choice Filling List', 14, 22);
    
    doc.setFontSize(11);
    doc.setTextColor(100, 116, 139); // Slate 500
    doc.text(`Generated for: ${user?.name || 'Student'}`, 14, 30);
    doc.text(`Cutoff Score: ${searchParams.cutoff} | Community: ${searchParams.community}`, 14, 36);
    
    const tableData = results.map((item, index) => [
      index + 1,
      item.college_code,
      item.college_name,
      item.branch_name,
      item.cutoff_score.toFixed(2),
      getProbability(searchParams.cutoff, item.cutoff_score).text
    ]);

    doc.autoTable({
      startY: 45,
      head: [['Choice No.', 'Code', 'College Name', 'Branch', 'Prev Cutoff', 'Probability']],
      body: tableData,
      theme: 'grid',
      headStyles: { fillColor: [79, 70, 229], textColor: 255 },
      styles: { fontSize: 9, cellPadding: 3 },
      columnStyles: {
        0: { cellWidth: 20, halign: 'center' },
        1: { cellWidth: 20, halign: 'center' },
        2: { cellWidth: 60 },
        3: { cellWidth: 40 },
        4: { cellWidth: 25, halign: 'center' },
        5: { cellWidth: 25, halign: 'center' }
      },
      didParseCell: function(data) {
        if (data.section === 'body' && data.column.index === 5) {
          const prob = data.cell.raw;
          if (prob === 'Safe') data.cell.styles.textColor = [16, 185, 129]; // Emerald
          if (prob === 'Moderate') data.cell.styles.textColor = [245, 158, 11]; // Amber
          if (prob === 'Tough') data.cell.styles.textColor = [239, 68, 68]; // Red
        }
      }
    });

    doc.save(`TNEA_Choice_List_${searchParams.cutoff}.pdf`);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold text-slate-900 flex items-center gap-3">
          <Target className="text-indigo-600" size={32} />
          Choice Filling Generator
        </h1>
        <p className="mt-2 text-slate-500 max-w-2xl text-lg">
          Generate an optimized TNEA choice-filling order based on your cutoff, category, and branch preferences. Calculate your admission probability instantly.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Form Controls */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
            <h2 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
              <Calculator size={20} className="text-indigo-500"/>
              Your Parameters
            </h2>
            
            <form onSubmit={handleGenerate} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Your Cutoff Mark</label>
                <input
                  type="number"
                  step="0.01"
                  min="100"
                  max="200"
                  required
                  value={searchParams.cutoff}
                  onChange={(e) => setSearchParams({...searchParams, cutoff: e.target.value})}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                  placeholder="e.g. 185.50"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Community Category</label>
                <select
                  value={searchParams.community}
                  onChange={(e) => setSearchParams({...searchParams, community: e.target.value})}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                >
                  {communityOptions.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Preferred Branch (Optional)</label>
                <select
                  value={searchParams.branch}
                  onChange={(e) => setSearchParams({...searchParams, branch: e.target.value})}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                >
                  {branchOptions.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
                </select>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full mt-2 bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 text-white font-bold py-3 rounded-xl shadow-lg shadow-indigo-500/20 transition-all active:scale-[0.98] flex items-center justify-center gap-2"
              >
                {loading ? <Loader2 size={18} className="animate-spin" /> : <Sparkles size={18} />}
                Generate Optimal List
              </button>
            </form>
          </div>
          
          {/* Info Card */}
          <div className="bg-indigo-50 rounded-2xl border border-indigo-100 p-5">
            <h3 className="font-bold text-indigo-900 flex items-center gap-2 mb-2">
              <AlertCircle size={18} className="text-indigo-600"/> How it works
            </h3>
            <p className="text-sm text-indigo-700 leading-relaxed">
              We analyze previous year trends and match them against your cutoff. 
              The list is ordered from highest cutoff (ambitious choices) to safest choices to maximize your chances in TNEA counseling without losing out on top tier colleges.
            </p>
          </div>
        </div>

        {/* Results Area */}
        <div className="lg:col-span-2">
          {results.length > 0 ? (
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden flex flex-col h-[calc(100vh-200px)] min-h-[500px]">
              <div className="bg-slate-50 border-b border-slate-200 px-6 py-4 flex items-center justify-between shrink-0">
                <div>
                  <h3 className="font-bold text-slate-800">Generated Choice List</h3>
                  <p className="text-xs text-slate-500">{results.length} colleges found based on your parameters</p>
                </div>
                <button
                  onClick={downloadPDF}
                  className="flex items-center gap-2 bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 px-4 py-2 rounded-lg font-medium text-sm transition-all shadow-sm"
                >
                  <Download size={16} />
                  Export PDF
                </button>
              </div>
              
              <div className="flex-1 overflow-y-auto p-0">
                <table className="w-full text-left text-sm whitespace-nowrap">
                  <thead className="bg-white sticky top-0 z-10 shadow-sm shadow-slate-100">
                    <tr>
                      <th className="px-6 py-3 font-semibold text-slate-600">Choice</th>
                      <th className="px-6 py-3 font-semibold text-slate-600">College</th>
                      <th className="px-6 py-3 font-semibold text-slate-600">Branch</th>
                      <th className="px-6 py-3 font-semibold text-slate-600">Cutoff</th>
                      <th className="px-6 py-3 font-semibold text-slate-600">Probability</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {results.map((item, idx) => {
                      const prob = getProbability(searchParams.cutoff, item.cutoff_score);
                      return (
                        <tr key={item.id} className="hover:bg-slate-50">
                          <td className="px-6 py-4">
                            <span className="w-6 h-6 rounded-full bg-slate-100 text-slate-600 flex items-center justify-center font-bold text-xs">
                              {idx + 1}
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 rounded shrink-0 bg-slate-50 border border-slate-100 flex items-center justify-center overflow-hidden">
                                {item.website && item.website !== 'N/A' ? (
                                  <img 
                                    src={`https://www.google.com/s2/favicons?domain=${item.website}&sz=64`} 
                                    alt="logo" 
                                    className="w-full h-full object-contain p-1"
                                    onError={(e) => e.target.style.display = 'none'}
                                  />
                                ) : (
                                  <Building2 size={16} className="text-slate-400" />
                                )}
                              </div>
                              <div>
                                <a 
                                  href={item.website || `https://www.google.com/search?q=${encodeURIComponent(item.college_name + " Official Website")}`} 
                                  target="_blank" 
                                  rel="noopener noreferrer"
                                  className="font-medium text-indigo-600 hover:text-indigo-800 hover:underline truncate max-w-[220px] block"
                                  title={item.website ? `Visit ${item.website}` : 'Search online'}
                                >
                                  {item.college_name}
                                </a>
                                <div className="text-xs text-slate-500 mt-1">Code: {item.college_code}</div>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4 text-slate-700">{item.branch_name}</td>
                          <td className="px-6 py-4 font-semibold text-slate-900">{item.cutoff_score.toFixed(2)}</td>
                          <td className="px-6 py-4">
                            <span className={`px-2.5 py-1 rounded-md text-xs font-bold border ${prob.color}`}>
                              {prob.text}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <div className="h-full min-h-[400px] bg-white rounded-2xl shadow-sm border border-slate-200 border-dashed flex items-center justify-center text-center p-6">
              <div>
                <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Target size={28} className="text-slate-400" />
                </div>
                <h3 className="text-lg font-bold text-slate-800">No List Generated Yet</h3>
                <p className="text-slate-500 mt-2 max-w-sm mx-auto">
                  Enter your expected TNEA cutoff and preferences on the left to instantly generate a printable choice-filling list.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
