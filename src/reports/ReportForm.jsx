import { useState, useRef } from 'react';
import { LocateFixed, FileText } from 'lucide-react';
import { createReport } from '../services/reportsService';
import Button from '../components/Button';
const blank = { location_name: '', category: '', description: '', latitude: '', longitude: '' };
const categories = ['Poor lighting', 'Isolated area', 'Uncomfortable encounter', 'Closed businesses', 'Other'];
const field = 'mt-1 w-full rounded-lg border border-[#E8E3EF] bg-[#F8F7FC] p-3 text-sm';
export default function ReportForm({ onReportSubmitted }) {
  const [draft, setDraft] = useState(blank);
  const [busy, setBusy] = useState(false);
  const [locating, setLocating] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [gpsNote, setGpsNote] = useState('');
  const request = useRef(0);
  function change(key, value) { setDraft(d => ({...d, [key]: value})); setNotice(''); }
  function locate() {
    setGpsNote('');
    if (!navigator.geolocation) { setGpsNote('Location is unavailable in this browser. Enter a fictional location manually.'); return; }
    const token = ++request.current; setLocating(true);
    navigator.geolocation.getCurrentPosition(({coords}) => {
      if (request.current !== token) return;
      setDraft(d => ({...d, latitude: coords.latitude.toFixed(5), longitude: coords.longitude.toFixed(5)}));
      setGpsNote('Location filled locally. Remove real coordinates before submitting demo data.'); setLocating(false);
    }, e => {
      if (request.current !== token) return;
      setGpsNote(e.code === 1 ? 'Location permission denied. You can still submit without coordinates.' : 'Could not retrieve location. Coordinates are optional.'); setLocating(false);
    }, { enableHighAccuracy: false, timeout: 10000, maximumAge: 60000 });
  }
  async function submit(e) {
    e.preventDefault(); setError(''); setNotice('');
    if (!draft.location_name.trim() || !draft.description.trim() || !categories.includes(draft.category)) { setError('Enter a location, category and description.'); return; }
    const lat = draft.latitude.trim() === '' ? null : Number(draft.latitude);
    const lon = draft.longitude.trim() === '' ? null : Number(draft.longitude);
    if ((lat === null) !== (lon === null) || (lat !== null && (!Number.isFinite(lat) || Math.abs(lat)>90 || !Number.isFinite(lon) || Math.abs(lon)>180))) { setError('Enter both valid coordinates or leave both blank.'); return; }
    if (lat !== null && !window.confirm('Coordinates are visible to anyone using this demo database. Confirm these are fictional demo coordinates, not your real location.')) return;
    setBusy(true);
    try { await createReport({...draft, location_name: draft.location_name.trim(), description: draft.description.trim(), latitude: lat, longitude: lon}); }
    catch (e) { setError(e.message); setBusy(false); return; }
    setDraft(blank); setGpsNote(''); setNotice('Report submitted successfully.'); setBusy(false); onReportSubmitted?.();
  }
  return <form onSubmit={submit} className="space-y-4">
    <p className="text-xs text-slate-600">Public demo database: submit fictional concerns only. Do not include identifying information or real personal locations.</p>
    <fieldset disabled={busy} className="space-y-4">
      <label className="block text-sm font-medium">Location name<input required maxLength={160} className={field} value={draft.location_name} onChange={e => change('location_name', e.target.value)} placeholder="Enter a demo location"/></label>
      <label className="block text-sm font-medium">Category<select required className={field} value={draft.category} onChange={e => change('category', e.target.value)}><option value="">Select a category</option>{categories.map(c => <option key={c}>{c}</option>)}</select></label>
      <label className="block text-sm font-medium">Description<textarea required maxLength={1000} rows={4} className={field} value={draft.description} onChange={e => change('description', e.target.value)} placeholder="Describe the fictional concern…"/></label>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">{['latitude','longitude'].map(key => <label key={key} className="block text-sm font-medium capitalize">{key} (optional)<input type="number" step="any" min={key === 'latitude' ? -90 : -180} max={key === 'latitude' ? 90 : 180} className={field} value={draft[key]} onChange={e => change(key, e.target.value)}/></label>)}</div>
      <div className="flex flex-wrap gap-2"><Button variant="secondary" disabled={locating || busy} onClick={locate}><LocateFixed size={17}/>{locating ? 'Locating…' : 'Use Current Location'}</Button><Button variant="secondary" onClick={() => { ++request.current; setLocating(false); setDraft(d => ({...d, latitude:'', longitude:''})); setGpsNote(''); }}>Clear coordinates</Button></div>
      {gpsNote && <p role="status" className="text-xs text-slate-600">{gpsNote}</p>}
    </fieldset>
    {error && <p role="alert" className="text-sm text-red-700">{error}</p>}{notice && <p role="status" className="text-sm text-[#167555]">{notice}</p>}
    <Button type="submit" disabled={busy || locating} className="full-width"><FileText size={17}/>{busy ? 'Submitting…' : 'Submit Report'}</Button>
  </form>;
}
