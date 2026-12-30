import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';
import { CapabilityCard } from './CapabilityCard.js';

type Team = {
  _id?: string;
  name: string;
  mascot?: string;
  members?: unknown[];
};

export default function Teams() {
  const [teams, setTeams] = useState<Team[]>();
  const [error, setError] = useState<string>();

  useEffect(() => {
    let active = true;
    getJson<{ teams: Team[] }>('/api/teams')
      .then(({ teams: result }) => {
        if (active) setTeams(result);
      })
      .catch((cause: unknown) => {
        if (active) setError(cause instanceof Error ? cause.message : 'Unexpected error');
      });
    return () => { active = false; };
  }, []);

  return (
    <CapabilityCard title="Teams" description="Manage teams and members.">
      {error ? <p role="alert">Unable to load teams: {error}</p>
        : teams === undefined ? <p role="status">Loading teams...</p>
          : teams.length === 0 ? <p>No teams yet.</p>
            : <ul className="list-group">
              {teams.map((team, index) => (
                <li className="list-group-item d-flex justify-content-between align-items-center" key={team._id ?? `${team.name}-${index}`}>
                  <span><strong>{team.name}</strong>{team.mascot ? ` - ${team.mascot}` : ''}</span>
                  <span className="badge text-bg-primary rounded-pill">{team.members?.length ?? 0} members</span>
                </li>
              ))}
            </ul>}
    </CapabilityCard>
  );
}
