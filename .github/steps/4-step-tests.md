# Step 4 Frontend Test Checks

The Step 4 workflow (`.github/workflows/4-step.yml`) runs these checks:

| Check | Workflow command | Coverage |
| --- | --- | --- |
| Install frontend dependencies | `npm ci --prefix octofit-tracker/frontend` | Installs the locked frontend dependencies. |
| Frontend component tests | `node .github/scripts/grade-step.mjs contract-frontend` | Runs Vitest on `tests/app.contract.test.tsx`. It checks that activities, teams, leaderboard results, and workout suggestions render API data; workout suggestions use the seeded Mona account; and all four routes expose loading, empty, and accessible API-error states. |
| Frontend build | `node .github/scripts/grade-step.mjs build-frontend` | Runs the TypeScript check and creates a Vite production build. |
| Frontend implementation validation | `node .github/scripts/grade-step.mjs step4-frontend` | Checks the React, Bootstrap, and React Router dependencies; shared API-client usage for all four capability screens; and required API routes and accessible states. |

The workflow reports every check, then fails the job if any check failed.

To run the equivalent checks locally:

```bash
npm test --prefix octofit-tracker/frontend
npm run build --prefix octofit-tracker/frontend
node .github/scripts/grade-step.mjs step4-frontend
```
