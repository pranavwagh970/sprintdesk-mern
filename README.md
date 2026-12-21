# SprintDesk

SprintDesk is a small MERN workspace for planning and tracking project tasks. A board groups work into Planned, In progress and Done. A list view makes the same tasks easy to scan and edit.

![SprintDesk project board with sample tasks](docs/project-board.png)

## Features

- Create, edit and delete tasks with a title, description, status, priority, category and optional due date.
- Move tasks between board columns by dragging them or changing their status in the editor.
- Search titles, descriptions and categories, filter by priority, and use the weekly and completed shortcuts.
- Switch between the board and list views. Summary cards show total, active and completed tasks.
- Field validation, clear error messages, loading states and a confirmation before deletion.
- Store tasks in MongoDB so changes remain after a refresh.

## Technologies

| Layer | Technology |
| --- | --- |
| Interface | React, Vite, Lucide icons, CSS |
| API | Node.js, Express |
| Data | MongoDB, Mongoose |
| Tests | Node.js test runner, Supertest, Playwright |
| Local database | Docker Compose or an existing MongoDB instance |

## Architecture

```text
React interface
    |
    | HTTP /api/tasks
    v
Express routes -> task validation -> task repository
                                      |
                                      v
                               Mongoose model
                                      |
                                      v
                                   MongoDB
```

The client keeps the current view, search and filters in React state. The API validates task fields before calling the repository. The repository owns the database operations. The server also serves the built client when a production build is present.

```text
client/src/components/   Board navigation, task cards and editor
client/src/lib/          API client and date helpers
server/src/domain/       Task rules and validation
server/src/models/       Mongoose schema
server/src/repositories/ Database operations
server/test/             API and MongoDB tests
client/test/             Client helper tests
e2e/                     Browser workflow test
```

## Setup

Install Node.js 22 or later and npm. Use Docker Compose for the local database, or provide a running MongoDB instance.

```bash
npm ci
docker compose up -d mongo
npm run seed
npm run dev
```

Open [http://127.0.0.1:5173](http://127.0.0.1:5173). Vite forwards API requests to the Express server on port 5000. The seed command adds eight sample tasks when the database is empty and leaves existing tasks alone.

For an existing MongoDB instance, set `MONGODB_URI` before running the seed and development commands. You can also copy `server/.env.example` to `server/.env` and edit it. The default URI is `mongodb://127.0.0.1:27017/sprintdesk`. The API port defaults to 5000.

## Run a production build

```bash
npm run build
npm start
```

Open [http://localhost:5000](http://localhost:5000). MongoDB must be running. The build is served by Express.

## Hosted deployment

- [SprintDesk on Vercel](https://sprintdesk-mern.vercel.app) hosts the React interface.
- [SprintDesk on Render](https://sprintdesk-mern.onrender.com) hosts the Express API.

Vercel forwards `/api` requests to Render using `vercel.json`. Render needs a MongoDB connection string in its `MONGODB_URI` environment variable. The free Render instance may take a minute to start after inactivity.

For a fork, create a Render web service using `render.yaml`, set `MONGODB_URI` in the Render dashboard, and update the API destination in `vercel.json` to your service URL before deploying to Vercel.

## Testing

```bash
npm test
```

The default suite tests API responses with an in-memory repository and tests the client date and sorting helpers. To also exercise the real MongoDB lifecycle, set `TEST_MONGODB_URI` to a running MongoDB URI before `npm test`. The integration test creates and removes its own uniquely named test database.

For the browser workflow, install the Playwright Chromium browser and start MongoDB, then run the test while the development server is stopped.

```bash
npx playwright install chromium
npm run test:e2e
```

The browser test starts its own development server and uses `sprintdesk_e2e` by default. Set `E2E_MONGODB_URI` to use a different test database. It creates a task, moves it, filters the list, edits the status and deletes the task. On a machine with Edge installed, `PLAYWRIGHT_BROWSER_CHANNEL=msedge` can select Edge instead of downloading Chromium.

To refresh the screenshot, start the app with sample data and run `npm run capture`. The script writes `docs/project-board.png`.

## API

| Method | Path | Result |
| --- | --- | --- |
| GET | `/api/health` | Service status |
| GET | `/api/tasks` | List tasks |
| POST | `/api/tasks` | Create a task |
| PATCH | `/api/tasks/:id` | Update supplied fields |
| DELETE | `/api/tasks/:id` | Delete a task |

Successful responses use a `data` property. Validation errors return HTTP 400 with an `error` message and field details. Missing tasks return HTTP 404. Deletion returns HTTP 204.

## AI development experience

Codex helped draft the implementation and tests. Code0 was used in VS Code for focused explanations and suggestions during validation and refinement. The [Code0 development notes](docs/code0-notes.md) record the prompts, checks and outcomes for each activity.

## Limitations

SprintDesk is a single shared workspace intended for local evaluation. It has no accounts, assignments, notifications or live updates between browser tabs. The client loads the full task list, so a larger installation would need pagination and server-side filtering.

## Implementation walkthrough

The [implementation guide](docs/implementation-guide.md) explains the request flow, design decisions and verification steps. Review it alongside the source before presenting the project.

