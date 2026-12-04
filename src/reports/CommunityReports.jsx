import { useEffect, useState } from 'react';
import { Lightbulb, Users, AlertTriangle, Store, MessageSquare, MapPin } from 'lucide-react';
import { getReports } from '../services/reportsService';
const icons = { 'Poor lighting': Lightbulb, 'Poor street lighting': Lightbulb, 'Isolated area': Users, 'Uncomfortable encounter': AlertTriangle, 'Harassment': AlertTriangle, 'Closed businesses': Store };
export default function CommunityReports({ refreshKey = 0 }) {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  useEffect(() => {
    let alive = true; setLoading(true); setError('');
    getReports().then(rows => { if (alive) setReports(rows ?? []); }).catch(e => { if (alive) setError(e.message); }).finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
  }, [refreshKey]);
  if (loading) return <p role="status" className="text-sm text-slate-600">Loading community reports…</p>;
  if (error) return <p role="alert" className="text-sm text-red-700">{error}</p>;
  if (!reports.length) return <div className="rounded-xl border border-dashed border-[#E8E3EF] p-8 text-center text-sm text-slate-600">No reports yet.</div>;
  return <div className="space-y-3">
    <p className="text-xs text-slate-600">Unverified community submissions. Reports do not change route recommendations.</p>
    {reports.map(report => {
      const Icon = icons[report.category] || MessageSquare;
      return <article key={report.id} className="rounded-xl border border-[#E8E3EF] bg-white p-4">
        <div className="flex items-start gap-3"><div className="rounded-lg bg-[#F2E9FA] p-2 text-[#6D3BA8]"><Icon size={20}/></div><div className="min-w-0 flex-1"><h3 className="break-words">{report.category}</h3><p className="mt-1 flex items-center gap-1 text-xs text-slate-600"><MapPin size={14}/><span className="break-words">{report.location_name}</span></p></div></div>
        <p className="mt-3 whitespace-pre-wrap break-words text-sm text-[#18152E]">{report.description}</p>
        <time dateTime={report.created_at} className="mt-3 block text-xs text-slate-500">{new Date(report.created_at).toLocaleString()}</time>
      </article>;
    })}
  </div>;
}
