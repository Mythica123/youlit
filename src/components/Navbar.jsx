import { Navigation, MessageSquareWarning, Settings, ShieldCheck, UserRound } from 'lucide-react';
const tabs = [{id:'navigate',label:'Navigate',icon:Navigation},{id:'reports',label:'Reports',icon:MessageSquareWarning},{id:'settings',label:'Settings',icon:Settings}];
export default function Navbar({page,setPage,hasActiveJourney}) {
  return <header className="navbar"><div className="navbar-inner">
    <button className="brand" onClick={()=>setPage('navigate')} aria-label="youlit home"><div className="brand-icon"><ShieldCheck size={25}/></div><span className="brand-name">youlit<span>.</span></span></button>
    <nav className="nav-tabs" aria-label="Main navigation">{tabs.map(({id,label,icon:Icon})=><button key={id} className={`nav-tab ${page===id?'active':''}`} onClick={()=>setPage(id)} aria-current={page===id?'page':undefined}><Icon size={19}/><span>{label}</span></button>)}</nav>
    <div className="navbar-right">{hasActiveJourney&&<button className="journey-badge" onClick={()=>setPage('navigate')}><span className="status-dot"/>Journey active</button>}<button className="profile-button" onClick={()=>setPage('settings')} aria-label="Open account settings"><div className="profile-avatar"><UserRound size={19}/></div><div className="profile-text"><strong>Jane</strong><small>Demo account</small></div></button></div>
  </div></header>;
}
