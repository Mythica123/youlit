import { Check, Clock, ShieldCheck } from 'lucide-react';
import RouteExplanations from './RouteExplanations';

export default function RouteCard({ route, selected, onSelect }) {
  const isSafetyFirst = route.type === 'safety-first';
  const Icon = isSafetyFirst ? ShieldCheck : Clock;
  const title = isSafetyFirst ? 'Safety-first' : 'Fastest';

  return (
    <article className={`route-card ${isSafetyFirst ? 'route-safety' : ''} ${selected ? 'route-selected' : ''}`}>
      <div className="route-card-header">
        <div className="route-title">
          <div className={`route-icon ${isSafetyFirst ? 'safety-icon' : ''}`}>
            <Icon size={20} aria-hidden="true" />
          </div>
          <div>
            <h3>{title}</h3>
            <span className="muted-text">
              {isSafetyFirst ? 'Unverified alternative' : 'Estimated walking time'}
            </span>
          </div>
        </div>
        <div className="route-duration">{route.durationMinutes}<small> min</small></div>
      </div>
      <RouteExplanations factors={route.factors} />
      <button
        type="button"
        className={`btn ${selected ? 'btn-secondary' : 'btn-primary'} full-width route-select-button`}
        aria-pressed={selected}
        onClick={() => onSelect(route)}
      >
        {selected ? <><Check size={17} /> Selected route</> : 'Choose this route'}
      </button>
    </article>
  );
}
