import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';
import { CapabilityCard } from './CapabilityCard.js';

type Ranking = {
  teamName: string;
  totalPoints: number;
  rank: number;
};

export default function Leaderboard() {
  const [leaderboard, setLeaderboard] = useState<Ranking[]>();
  const [error, setError] = useState<string>();

  useEffect(() => {
    let active = true;
    getJson<{ leaderboard: Ranking[] }>('/api/leaderboard')
      .then(({ leaderboard: result }) => {
        if (active) setLeaderboard(result);
      })
      .catch((cause: unknown) => {
        if (active) setError(cause instanceof Error ? cause.message : 'Unexpected error');
      });
    return () => { active = false; };
  }, []);

  return (
    <CapabilityCard title="Leaderboard" description="Compare team point totals.">
      {error ? <p role="alert">Unable to load leaderboard: {error}</p>
        : leaderboard === undefined ? <p role="status">Loading leaderboard...</p>
          : leaderboard.length === 0 ? <p>No leaderboard rankings yet.</p>
            : <div className="table-responsive">
              <table className="table table-striped">
                <caption className="visually-hidden">Team rankings by points</caption>
                <thead><tr><th scope="col">Rank</th><th scope="col">Team</th><th scope="col">Points</th></tr></thead>
                <tbody>{leaderboard.map((entry) => (
                  <tr key={`${entry.rank}-${entry.teamName}`}>
                    <th scope="row">{entry.rank}</th><td>{entry.teamName}</td><td>{entry.totalPoints}</td>
                  </tr>
                ))}</tbody>
              </table>
            </div>}
    </CapabilityCard>
  );
}
