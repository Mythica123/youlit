import { CheckCircle, MinusCircle, XCircle } from 'lucide-react';

const factors = {
  lighting: {
    label: 'Street lighting',
    good: 'Well-lit streets',
    moderate: 'Mixed street lighting',
    poor: 'Poorly lit streets',
  },
  openBusinesses: {
    label: 'Nearby open businesses',
    good: 'Several nearby businesses likely open',
    moderate: 'Some nearby businesses likely open',
    poor: 'Limited nearby open businesses',
  },
  footTraffic: {
    label: 'Foot traffic',
    good: 'Higher pedestrian activity',
    moderate: 'Moderate pedestrian activity',
    poor: 'Lower pedestrian activity',
  },
};

const statusIcons = {
  good: CheckCircle,
  moderate: MinusCircle,
  poor: XCircle,
};

export default function RouteExplanations({ factors: routeFactors }) {
  return (
    <div className="route-explanations">
      {Object.entries(factors).map(([key, factor]) => {
        const status = routeFactors[key];
        const Icon = statusIcons[status];

        return (
          <div className={`route-explanation explanation-${status}`} key={key}>
            <Icon size={17} aria-hidden="true" />
            <span><strong>{factor.label}:</strong> {factor[status]}</span>
          </div>
        );
      })}
    </div>
  );
}
