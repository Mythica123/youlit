import { useEffect, useRef, useState } from 'react';
import { AlertTriangle, X, MessageSquare } from 'lucide-react';
import Button from '../components/Button';

function coordinates(location) {
  const source = location?.coords ?? location;
  const lat = Array.isArray(source) ? source[0] : source?.latitude ?? source?.lat;
  const lon = Array.isArray(source) ? source[1] : source?.longitude ?? source?.lng ?? source?.lon;
  if (typeof lat !== 'number' || typeof lon !== 'number' || !Number.isFinite(lat) || !Number.isFinite(lon) || Math.abs(lat)>90 || Math.abs(lon)>180) return null;
  return [lat, lon];
}
export default function AlertModal({ isOpen, onClose, contacts = [], route, userLocation }) {
  const dialog = useRef(null);
  const [selected, setSelected] = useState('');
  const available = (Array.isArray(contacts) ? contacts : []).filter(c => typeof c.phone === 'string' && /^\+?\d{7,15}$/.test(c.phone.replace(/[\s().-]/g,'')));
  const contact = available.find(c => String(c.id) === selected);
  useEffect(() => {
    const el = dialog.current;
    if (isOpen) { setSelected(''); if (el && !el.open) el.showModal(); }
    else if (el?.open) el.close();
  }, [isOpen]);
  const point = coordinates(userLocation);
  const message = ["I feel unsafe right now. Could you please check on me?", route?.destination ? `My destination is ${route.destination}.` : '', point ? `My last known location is ${point[0].toFixed(5)}, ${point[1].toFixed(5)}. Map: https://www.openstreetmap.org/?mlat=${point[0]}&mlon=${point[1]}#map=17/${point[0]}/${point[1]}` : 'My GPS location is unavailable.'].filter(Boolean).join('\n');
  const phone = contact?.phone.replace(/[\s().-]/g,'');
  const separator = /iPad|iPhone|iPod/.test(navigator.userAgent) ? '&' : '?';
  const sms = phone ? `sms:${phone}${separator}body=${encodeURIComponent(message)}` : null;
  return <dialog ref={dialog} aria-labelledby="alert-title" onCancel={e => { e.preventDefault(); onClose?.(); }} className="fixed inset-0 m-auto max-h-[85vh] w-[calc(100%-2rem)] max-w-lg overflow-y-auto rounded-2xl border border-[#E8E3EF] bg-white p-6 text-[#18152E] shadow-xl backdrop:bg-black/50">
    <div className="flex items-center gap-3"><AlertTriangle size={25} className="text-red-700"/><h2 id="alert-title" className="flex-1 text-xl font-bold">Contact someone you trust</h2><button type="button" onClick={onClose} aria-label="Close alert" className="rounded-lg p-2"><X size={22}/></button></div>
    <p className="mt-3 text-sm text-slate-600">This opens a prefilled SMS composer. No message is sent automatically; you must confirm sending in your messaging app.</p>
    <p className="mt-2 text-xs text-slate-600">If you are in immediate danger, contact emergency services. For the hackathon, preview only; do not send demo messages.</p>
    {available.length ? <label className="mt-4 block text-sm font-medium">Trusted contact<select value={selected} onChange={e=>setSelected(e.target.value)} className="mt-1 w-full rounded-lg border border-[#E8E3EF] bg-[#F8F7FC] p-3"><option value="">Select a contact</option>{available.map(c=><option key={c.id} value={String(c.id)}>{c.name} · {c.relationship}</option>)}</select></label> : <p role="status" className="mt-4 text-sm text-red-700">No trusted contacts with valid phone numbers. Add a contact in Settings.</p>}
    <div className="mt-4 rounded-xl bg-[#F8F7FC] p-4"><h3 className="mb-2">Message preview</h3><p className="whitespace-pre-wrap break-words text-sm">{message}</p></div>
    <div className="mt-5 flex flex-wrap gap-2">{sms ? <a href={sms} className="btn btn-danger"><MessageSquare size={17}/>Open SMS composer</a> : <Button variant="danger" disabled><MessageSquare size={17}/>Open SMS composer</Button>}<Button variant="secondary" onClick={onClose}>Cancel</Button></div>
  </dialog>;
}
