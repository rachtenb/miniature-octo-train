import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';
import { CapabilityCard } from './CapabilityCard.js';

type Activity = {
  _id?: string;
  type: string;
  minutes: number;
  points: number;
  occurredAt?: string;
};

export default function Activities() {
  const [activities, setActivities] = useState<Activity[]>();
  const [error, setError] = useState<string>();

  useEffect(() => {
    let active = true;
    getJson<{ activities: Activity[] }>('/api/activities')
      .then(({ activities: result }) => {
        if (active) setActivities(result);
      })
      .catch((cause: unknown) => {
        if (active) setError(cause instanceof Error ? cause.message : 'Unexpected error');
      });
    return () => { active = false; };
  }, []);

  return (
    <CapabilityCard title="Activities" description="Track student activity minutes and points.">
      {error ? <p role="alert">Unable to load activities: {error}</p>
        : activities === undefined ? <p role="status">Loading activities...</p>
          : activities.length === 0 ? <p>No activities yet.</p>
            : <div className="table-responsive">
              <table className="table table-striped">
                <caption className="visually-hidden">Recorded activities</caption>
                <thead><tr><th scope="col">Activity</th><th scope="col">Minutes</th><th scope="col">Points</th></tr></thead>
                <tbody>{activities.map((activity, index) => (
                  <tr key={activity._id ?? `${activity.type}-${activity.occurredAt ?? index}`}>
                    <td>{activity.type}</td><td>{activity.minutes}</td><td>{activity.points}</td>
                  </tr>
                ))}</tbody>
              </table>
            </div>}
    </CapabilityCard>
  );
}
