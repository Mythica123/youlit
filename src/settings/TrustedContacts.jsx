import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, Phone } from 'lucide-react';
import { getAccount, updateAccount } from '../services/accountService';
import Button from '../components/Button';

const blank = { name: '', relationship: '', phone: '' };
const field = 'w-full rounded-lg border border-[#E8E3EF] bg-[#F8F7FC] p-3 text-sm';
export default function TrustedContacts() {
  const [contacts, setContacts] = useState(null);
  const [draft, setDraft] = useState(blank);
  const [editing, setEditing] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  useEffect(() => {
    let alive = true;
    getAccount().then(a => { if (alive) setContacts(a.trusted_contacts ?? []); }).catch(e => { if (alive) setError(e.message); });
    return () => { alive = false; };
  }, []);
  function open(contact) {
    setDraft(contact ? { name: contact.name, relationship: contact.relationship, phone: contact.phone } : { ...blank });
    setEditing(contact ? contact.id : 'new'); setError(''); setNotice('');
  }
  async function saveList(next, message) {
    setBusy(true); setError(''); setNotice('');
    try {
      const account = await updateAccount({ trusted_contacts: next });
      setContacts(account.trusted_contacts ?? []); setEditing(null); setDraft(blank); setNotice(message);
    } catch (e) { setError(e.message); } finally { setBusy(false); }
  }
  async function submit(e) {
    e.preventDefault();
    const name = draft.name.trim(), relationship = draft.relationship.trim();
    const phone = draft.phone.trim().replace(/[\s().-]/g, '');
    if (!name || !relationship || !/^\+?[0-9]{7,15}$/.test(phone)) { setError('Enter a name, relationship and valid phone number (7–15 digits).'); return; }
    const contact = { id: editing === 'new' ? crypto.randomUUID() : editing, name, relationship, phone };
    await saveList(editing === 'new' ? [...contacts, contact] : contacts.map(c => c.id === editing ? contact : c), 'Contact saved.');
  }
  async function remove(contact) {
    if (!window.confirm(`Remove ${contact.name} from trusted contacts?`)) return;
    await saveList(contacts.filter(c => c.id !== contact.id), 'Contact removed.');
  }
  return <div className="space-y-4">
    <p className="text-xs text-slate-600">Demo only: use fictional contacts, not real personal information.</p>
    {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
    {notice && <p role="status" className="text-sm text-[#167555]">{notice}</p>}
    {contacts === null ? (!error && <p role="status">Loading contacts…</p>) : <>
      {contacts.length === 0 && <p className="text-sm text-slate-600">No trusted contacts yet.</p>}
      {contacts.map(c => <div key={c.id} className="flex flex-wrap items-center gap-3 rounded-xl border border-[#E8E3EF] p-3">
        <Phone size={20} className="text-[#6D3BA8]"/><div className="min-w-0 flex-1"><h3>{c.name}</h3><p className="break-all text-xs text-slate-600">{c.relationship} · {c.phone}</p></div>
        <button type="button" disabled={busy} onClick={() => open(c)} aria-label={`Edit ${c.name}`} className="rounded-lg p-2 text-[#6D3BA8]"><Pencil size={17}/></button>
        <button type="button" disabled={busy} onClick={() => remove(c)} aria-label={`Remove ${c.name}`} className="rounded-lg p-2 text-red-700"><Trash2 size={17}/></button>
      </div>)}
      {editing === null ? <Button variant="secondary" className="full-width" disabled={busy} onClick={() => open(null)}><Plus size={18}/>Add Trusted Contact</Button> : <form onSubmit={submit} className="space-y-3 rounded-xl bg-[#F8F7FC] p-4">
        <h3>{editing === 'new' ? 'New contact' : 'Edit contact'}</h3>
        {['name', 'relationship', 'phone'].map(key => <label key={key} className="block text-sm font-medium capitalize">{key}<input className={`${field} mt-1`} type={key === 'phone' ? 'tel' : 'text'} required disabled={busy} value={draft[key]} onChange={e => setDraft(d => ({...d, [key]: e.target.value}))} placeholder={key === 'phone' ? '+12025550124' : ''}/></label>)}
        <div className="flex flex-wrap gap-2"><Button type="submit" disabled={busy}>{busy ? 'Saving…' : 'Save contact'}</Button><Button variant="secondary" disabled={busy} onClick={() => { setEditing(null); setError(''); }}>Cancel</Button></div>
      </form>}
    </>}
  </div>;
}
