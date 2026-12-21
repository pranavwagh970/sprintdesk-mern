export const STATUSES = ['Planned', 'In progress', 'Done'];
export const PRIORITIES = ['Low', 'Medium', 'High'];
export const CATEGORIES = ['Product', 'Design', 'Engineering', 'Research', 'Operations'];

export class AppError extends Error {
  constructor(status, message, fields) {
    super(message);
    this.status = status;
    this.fields = fields;
  }
}

function isCalendarDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export function parseTask(input, { partial = false } = {}) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    throw new AppError(400, 'Provide a task object.');
  }

  const task = {};
  const fields = {};
  const has = (key) => Object.hasOwn(input, key);

  if (!partial || has('title')) {
    const title = typeof input.title === 'string' ? input.title.trim() : '';
    if (!title || title.length > 100) fields.title = 'Enter a title between 1 and 100 characters.';
    else task.title = title;
  }
  if (!partial || has('description')) {
    const description = input.description ?? '';
    if (typeof description !== 'string' || description.trim().length > 500) {
      fields.description = 'Description must be 500 characters or fewer.';
    } else task.description = description.trim();
  }
  for (const [key, choices, fallback] of [
    ['status', STATUSES, 'Planned'],
    ['priority', PRIORITIES, 'Medium'],
    ['category', CATEGORIES, 'Product'],
  ]) {
    if (!partial || has(key)) {
      const value = has(key) ? input[key] : fallback;
      if (!choices.includes(value)) fields[key] = `Choose a valid ${key}.`;
      else task[key] = value;
    }
  }
  if (!partial || has('dueDate')) {
    const dueDate = input.dueDate == null || input.dueDate === '' ? null : input.dueDate;
    if (dueDate !== null && !isCalendarDate(dueDate)) fields.dueDate = 'Enter a valid date.';
    else task.dueDate = dueDate;
  }
  if (Object.keys(fields).length) throw new AppError(400, 'Check the highlighted fields.', fields);
  if (partial && !Object.keys(task).length) throw new AppError(400, 'Provide at least one task field.');
  return task;
}
