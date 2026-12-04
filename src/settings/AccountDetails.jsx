import { useEffect, useState } from 'react';
import { getAccount } from '../services/accountService';

export default function AccountDetails() {
  const [account, setAccount] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => {
    let alive = true;
    getAccount().then(a => { if (alive) setAccount(a); }).catch(e => { if (alive) setError(e.message); });
    return () => { alive = false; };
  }, []);
  if (error) return <p role="alert" className="text-sm text-red-700">{error}</p>;
  if (!account) return <p role="status" className="text-sm text-slate-500">Loading account…</p>;
  const initials = account.name.trim().split(/\s+/).slice(0, 2).map(n => n[0]).join('').toUpperCase();
  return <div className="flex flex-wrap items-center gap-4 rounded-xl border border-[#E8E3EF] bg-[#F8F7FC] p-4">
    <div className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-[#F2E9FA] text-xl font-bold text-[#6D3BA8]">{initials}</div>
    <div className="min-w-0 flex-1"><h3 className="font-semibold">{account.name}</h3><p className="break-all text-sm text-slate-600">{account.email}</p><span className="mt-2 inline-block rounded-full bg-[#F2E9FA] px-3 py-1 text-xs text-[#6D3BA8]">Default demo account</span></div>
  </div>;
}
