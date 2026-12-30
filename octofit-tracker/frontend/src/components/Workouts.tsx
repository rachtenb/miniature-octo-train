import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';
import { CapabilityCard } from './CapabilityCard.js';

type WorkoutSuggestion = {
  _id?: string;
  title: string;
  focus?: string;
  minutes?: number;
  difficulty?: string;
  reason?: string;
};

export default function Workouts() {
  const [suggestions, setSuggestions] = useState<WorkoutSuggestion[]>();
  const [error, setError] = useState<string>();

  useEffect(() => {
    let active = true;
    const userEmail = 'mona@example.com';
    getJson<{ suggestions: WorkoutSuggestion[] }>(`/api/workouts/suggestions/${encodeURIComponent(userEmail)}`)
      .then(({ suggestions: result }) => {
        if (active) setSuggestions(result);
      })
      .catch((cause: unknown) => {
        if (active) setError(cause instanceof Error ? cause.message : 'Unexpected error');
      });
    return () => { active = false; };
  }, []);

  return (
    <CapabilityCard title="Workout suggestions" description="Recommend workouts from activity patterns.">
      {error ? <p role="alert">Unable to load workout suggestions: {error}</p>
        : suggestions === undefined ? <p role="status">Loading workout suggestions...</p>
          : suggestions.length === 0 ? <p>No workout suggestions yet.</p>
            : <div className="row g-3">
              {suggestions.map((workout, index) => (
                <div className="col-md-6" key={workout._id ?? `${workout.title}-${index}`}>
                  <article className="card h-100">
                    <div className="card-body">
                      <h3 className="h5">{workout.title}</h3>
                      {workout.focus && <p className="mb-1">Focus: {workout.focus}</p>}
                      {workout.minutes !== undefined && <p className="mb-1">Duration: {workout.minutes} minutes</p>}
                      {workout.difficulty && <p className="mb-1">Difficulty: {workout.difficulty}</p>}
                      {workout.reason && <p className="mb-0">{workout.reason}</p>}
                    </div>
                  </article>
                </div>
              ))}
            </div>}
    </CapabilityCard>
  );
}
