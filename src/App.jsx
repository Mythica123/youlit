import { useState } from 'react';
import Navbar from './components/Navbar';
import NavigatePage from './pages/NavigatePage';
import ReportsPage from './pages/ReportsPage';
import SettingsPage from './pages/SettingsPage';
export default function App() {
  const [page, setPage] = useState('navigate');
  const [selectedRoute, setSelectedRoute] = useState(null);
  const [activeJourney, setActiveJourney] = useState(null);
  function startJourney(route) {
    if (!route) return;
    setSelectedRoute(route);
    setActiveJourney({...route, startedAt: Date.now()});
    setPage('navigate');
  }
  function endJourney() { setActiveJourney(null); }
  return <div className="app-shell">
    <Navbar page={page} setPage={setPage} hasActiveJourney={activeJourney !== null}/>
    <main className="main-content">
      {page === 'reports' ? <ReportsPage/> : page === 'settings' ? <SettingsPage/> : <NavigatePage onStartJourney={startJourney}/>}
    </main>
    <footer className="app-footer"><span>youlit · Navigate with confidence.</span><span>Hackathon prototype · Not a guarantee of safety</span></footer>
  </div>;
}
