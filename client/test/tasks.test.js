import test from 'node:test';
import assert from 'node:assert/strict';
import { dateKey, dueThisWeek, formatDueDate, isOverdue, sortTasks, taskPayload } from '../src/lib/tasks.js';

test('week filter uses Monday through Sunday, including year boundaries', () => {
  const today = new Date(2026, 11, 31);
  assert.equal(dateKey(today), '2026-12-31');
  assert.equal(dueThisWeek({ dueDate: '2026-12-28' }, today), true);
  assert.equal(dueThisWeek({ dueDate: '2027-01-03' }, today), true);
  assert.equal(dueThisWeek({ dueDate: '2027-01-04' }, today), false);
  assert.equal(dueThisWeek({ dueDate: null }, today), false);
});

test('the week changes on Monday after Sunday', () => {
  const sunday = new Date(2026, 11, 27);
  const monday = new Date(2026, 11, 28);
  const task = { dueDate: '2026-12-27', status: 'Planned' };
  assert.equal(dueThisWeek(task, sunday), true);
  assert.equal(dueThisWeek(task, monday), false);
  assert.equal(isOverdue(task, sunday), false);
  assert.equal(isOverdue(task, monday), true);
});

test('overdue excludes completed tasks and undated tasks', () => {
  const today = new Date(2026, 11, 21);
  assert.equal(isOverdue({ status: 'Planned', dueDate: '2026-12-20' }, today), true);
  assert.equal(isOverdue({ status: 'Done', dueDate: '2026-12-20' }, today), false);
  assert.equal(isOverdue({ status: 'Planned', dueDate: null }, today), false);
});

test('task helpers sort dates and prepare API payloads', () => {
  const tasks = [{ title: 'Undated' }, { title: 'Later', dueDate: '2026-12-24' }, { title: 'First', dueDate: '2026-12-21' }];
  assert.deepEqual(sortTasks(tasks).map((task) => task.title), ['First', 'Later', 'Undated']);
  assert.equal(tasks[0].title, 'Undated');
  assert.equal(formatDueDate(null), 'No due date');
  assert.equal(taskPayload({ title: 'Task', dueDate: '', _id: 'ignored' }).dueDate, null);
  assert.equal('_id' in taskPayload({ title: 'Task', dueDate: '', _id: 'ignored' }), false);
});

