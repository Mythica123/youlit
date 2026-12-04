import { useEffect, useState } from 'react';
import { getAccount, updateAccount } from '../services/accountService';
import Button from '../components/Button';
const field = 'mt-1 w-full rounded-lg border border-[#E8E3EF] bg-[#F8F7FC] p-3 text-sm';
export default function SafetySettings() {
  const [settings, setSettings] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const extract = a => ({ check_in_interval: a.check_in_interval, route_preference: a.route_preference, discreet_mode_enabled: a.discreet_mode_enabled });
  useEffect(() => {
    let alive = true;
    getAccount().then(a => { if (alive) setSettings(extract(a)); }).catch(e => { if (alive) setError(e.message); });
    return () => { alive = false; };
  }, []);
  function change(key, value) { setSettings(s => ({...s, [key]: value})); setNotice(''); }
  async function save(e) {
    e.preventDefault(); setBusy(true); setError(''); setNotice('');
    try { setSettings(extract(await updateAccount(settings))); setNotice('Safety preferences saved.'); }
    catch (e) { setError(e.message); } finally { setBusy(false); }
  }
  if (!settings) return <p role={error ? 'alert' : 'status'} className={error ? 'text-sm text-red-700' : 'text-sm text-slate-600'}>{error || 'Loading safety preferences…'}</p>;
  return <form onSubmit={save} className="space-y-5">
    <fieldset disabled={busy} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm font-medium">Safety check-in interval<select className={field} value={settings.check_in_interval} onChange={e => change('check_in_interval', Number(e.target.value))}>{[...new Set([1, 5, 10, 15, settings.check_in_interval])].sort((a,b)=>a-b).map(n => <option key={n} value={n}>{n} {n === 1 ? 'minute' : 'minutes'}</option>)}</select></label>
        <label className="block text-sm font-medium">Default route preference<select className={field} value={settings.route_preference} onChange={e => change('route_preference', e.target.value)}><option value="safety">Safety-first</option><option value="fastest">Fastest</option></select></label>
      </div>
      <label className="flex items-center justify-between gap-4 rounded-xl bg-[#F8F7FC] p-4"><span><strong className="text-sm">Discreet mode</strong><span className="block text-xs text-slate-600">Save your preference for discreet safety features.</span></span><input type="checkbox" className="h-5 w-5 accent-[#6D3BA8]" checked={settings.discreet_mode_enabled} onChange={e => change('discreet_mode_enabled', e.target.checked)}/></label>
    </fieldset>
    <p className="text-xs text-slate-600">Preferences are saved now; check-ins and discreet mode functionality arrive in Phase 3.</p>
    {error && <p role="alert" className="text-sm text-red-700">{error}</p>}{notice && <p role="status" className="text-sm text-[#167555]">{notice}</p>}
    <Button type="submit" disabled={busy}>{busy ? 'Saving…' : 'Save settings'}</Button>
  </form>;
}
