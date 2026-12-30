# OctoFit Tracker architecture

OctoFit Tracker is a three-tier application for a school fitness program. The starter code includes API contracts and intentionally incomplete implementation points so you can use GitHub Copilot agent mode in a test-driven loop.

![Three-tier OctoFit architecture](../.github/images/octofit-architecture.svg)

## Tier boundaries

- **Presentation tier**: React 19, Vite, React Router, Bootstrap, and a shared API client in `octofit-tracker/frontend/src`.
- **Logic tier**: Express and TypeScript routes/services in `octofit-tracker/backend/src` expose `/api/*` behavior on port `8000`.
- **Data tier**: Mongoose models and seed data in `octofit-tracker/backend/src/models` and `src/scripts/seed.ts` persist to MongoDB on port `27017`.

## Ports and environment rules

- MongoDB: `27017`
- Express API: `8000`
- Vite frontend: `5173`
- The browser calls relative `/api` paths. Vite proxies them to `http://localhost:8000`, so the unauthenticated API port stays private in Codespaces. `VITE_API_BASE_URL` can override the base URL.

## API contract

| Capability | Method and path | Expected behavior |
| --- | --- | --- |
| Activity tracking | `GET /api/activities`, `POST /api/activities` | List and create valid activity records. POST accepts `userId`, `teamId`, `type`, and `minutes`; `userId` and `teamId` must be well-formed IDs for an existing user and team; otherwise respond with a deliberate 4xx (never a 500 from a cast error). A created activity stores the submitted `user`, `team`, `type`, and `minutes` plus computed `points` and `occurredAt`. |
| Teams | `GET /api/teams`, `POST /api/teams` | List and create teams with members. Created and listed teams keep the submitted `name` and `mascot`. Reject a team without a name with `400`. |
| Leaderboard | `GET /api/leaderboard` | Return teams ordered by the sum of their activity points, highest first. Each entry has `teamName`, `totalPoints`, and a 1-based `rank`. |
| Workout suggestions | `GET /api/workouts/suggestions/:userEmail` | Recommend workouts from recent activity patterns for the matching seeded user's email address. The first suggestion's `focus` matches that user's goal or recent activity, with a `reason` explaining why. An email with no matching user returns a deliberate 4xx (for example, `404`). |

## Implementation Decisions

| Area | Decision | Rationale |
|------|----------|-----------|
| Presentation tier | Use React 19 with reusable components, React Router, Bootstrap, and `src/api/client.ts`. | Keeps API URL construction and fetch behavior centralized while separating the UI from business and data logic. |
| Logic tier | Use Express and TypeScript services/routes under `backend/src`. | Keeps `/api/*` validation and business behavior on the server and behind the private API port. |
| Data tier | Use MongoDB with Mongoose schemas and models under `backend/src/models`, plus `seed.ts`. | Keeps schema validation and persisted demo data in MongoDB on port `27017`. |
| Architecture | Maintain separate presentation, business logic, and data tiers. | Improves maintainability, testing, and separation of responsibilities. |
| API Communication | Use JSON over HTTP for communication between React and Express. | Establishes a consistent interface between frontend and backend. |
| Activity Tracking | Implement activity creation and retrieval through backend APIs. | Ensures activity data is validated and stored consistently. |
| Team Management | Implement team creation, membership management, and retrieval through backend APIs. | Keeps team-related business rules on the server. |
| Leaderboard | Calculate rankings using activity data in the backend. | Ensures consistent rankings across all clients. |
| Workout Suggestions | Generate personalized recommendations using user-specific activity information. | Ensures recommendations are relevant to the selected user. |
| Data Validation | Use Mongoose schema validators and Express request validation. | Prevents invalid data from entering the database. |
| Error Handling | Return appropriate HTTP status codes and consistent JSON error responses. | Allows the frontend to display meaningful error messages. |
| Frontend States | Implement loading, empty, success, and error states for API-backed pages. | Provides a reliable user experience during API requests. |
| Testing | Use automated data, API, and frontend tests. | Verifies functionality independently across application tiers. |
| Build Verification | Run backend and frontend build commands. | Confirms both applications compile successfully. |

- Presentation tier decision: Use React 19, Vite, React Router, Bootstrap, and the shared API client to render accessible loading, success, empty, and error states.
- Logic tier decision: Use Express and TypeScript route and service functions for `/api/*` validation and business behavior, with deliberate 4xx responses for invalid input.
- Data tier decision: Use Mongoose models and MongoDB on port `27017`, with required schema validation and idempotent seed upserts.
- Activity tracking approach: Validate references, compute points, store the activity, and expose list/create behavior through the API.
- Team management approach: Validate names, preserve mascots and member IDs, and create/list teams through the API.
- Leaderboard approach: Aggregate activity points by team in the backend and assign ranks from highest to lowest.
- Workout suggestions approach: Match the user by email, infer a goal or recent activity focus, and return a relevant reason and workout.

## Test plan

### Objective

Verify that the OctoFit Tracker application meets its
data, API, and frontend requirements.

Testing will be performed independently across the
three application tiers.

### Test Commands and Results

| Test | Command | Result | Interpretation |
|------|---------|--------|----------------|
| Data Model Tests | `npm run test:data --prefix octofit-tracker/backend` | FAIL - 4 tests failed, 1 passed | Required Mongoose schema validation is missing for users, teams, activities, and workouts. The seed-data test passed. |
| API Tests | `npm run test:api --prefix octofit-tracker/backend` | FAIL - 4 tests failed | Activity and team creation validation returns HTTP 501. Leaderboard results are empty, and workout suggestions do not match user-specific goals and activities. |
| Frontend Tests | `npm test --prefix octofit-tracker/frontend` | FAIL - 15 tests failed | React components contain placeholders or lack required API integration and loading, success, empty, and error states. |
| Backend Build | `npm run build --prefix octofit-tracker/backend` | PASS | Backend TypeScript compilation completed successfully. |
| Frontend Build | `npm run build --prefix octofit-tracker/frontend` | PASS | Frontend production build completed successfully. |

### Test Failure Interpretation

#### Data Tier

The data model tests identified missing Mongoose
schema validators.

Required validation must be implemented for:
- Users
- Teams
- Activities
- Workouts

The seed-data test passed, indicating that the
existing seed implementation satisfies its test.

#### Logic Tier

The API tests identified incomplete backend functionality.

Required improvements include:
- Implement activity creation and validation.
- Implement team creation and validation.
- Calculate leaderboard rankings from activity data.
- Generate personalized workout suggestions.
- Return appropriate HTTP 4xx errors for invalid requests.

#### Presentation Tier

The frontend tests identified incomplete React
components and missing API-backed functionality.

Required improvements include:
- Implement activity tracking pages.
- Implement team management pages.
- Display leaderboard rankings.
- Display personalized workout suggestions.
- Handle loading, success, empty, and error states.

### Implementation and Retesting Strategy

Complete and verify the smallest dependent layer at each step:

1. Complete Mongoose schemas, validation, and seed behavior in the data tier.
2. Run data model tests until all pass.
3. Implement Express services and routes for the API contract.
4. Run API tests until all pass.
5. Implement React components and shared API-client integration in the presentation tier.
6. Run frontend tests until all pass.
7. Run backend and frontend production builds.
8. Review test results and stop before committing or pushing.

### Acceptance Criteria

The implementation will be considered complete when:

- All data model tests pass.
- All API contract tests pass.
- All frontend contract tests pass.
- Backend production build succeeds.
- Frontend production build succeeds.
- No outstanding test failures remain.

### Current Status

Baseline testing completed.

Data, API, and frontend contract tests currently fail
because the starter application is not fully implemented.

Both production builds pass.

These failures establish the baseline for subsequent
implementation steps and do not prevent completion
of the architecture documentation .
