# Implementation guide

## How a task is saved

1. `TaskEditor` holds form values and submits a normalized payload through `tasksApi`.
2. The API client sends a POST for a new task or a PATCH for an existing task.
3. Express calls `parseTask` to validate the fields and apply defaults on creation.
4. The repository creates or updates the Mongoose document in MongoDB.
5. The API returns the saved task. React updates its local list and closes the editor.

If a request fails, the editor remains open and displays the returned message. Field errors direct focus to the first invalid field.

## How the board works

`App` loads tasks once, then derives the visible list from the search, priority and quick filter. The board groups that list by status. Dragging a card sends a partial update, and the card moves after the API responds. The editor provides the same status change without dragging. The list view uses the same filtered data.

## Data choices

A due date is stored as a calendar string in `YYYY-MM-DD` form. This keeps a day selected in one time zone from shifting when displayed in another. The date is optional. The API checks that supplied dates exist on the calendar, including leap days.

Status, priority and category use fixed choices. The server supplies defaults for new tasks and validates partial updates. Mongoose also checks the schema when saving.

## Verification

- API tests cover creation, updates, deletion, invalid input, missing records and a repository failure.
- The optional MongoDB integration test runs the same lifecycle through the real repository in a temporary database.
- Client tests cover week boundaries, overdue tasks, ordering and request payloads.
- The Playwright workflow checks editor focus, creation, drag and drop, search, editing and deletion.

## Practice explaining the project

Run the app with sample data, create a task, move it to In progress and refresh the page. Follow the request through `app.js`, `domain/task.js` and `taskRepository.js`. Then try an empty title and explain how the editor responds. These steps demonstrate the main design choices directly.

