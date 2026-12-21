export const STATUSES = ['Planned', 'In progress', 'Done'];
export const PRIORITIES = ['Low', 'Medium', 'High'];
export const CATEGORIES = ['Product', 'Design', 'Engineering', 'Research', 'Operations'];

export const emptyTask = {
  title: '', description: '', status: 'Planned', priority: 'Medium', category: 'Product', dueDate: '',
};

export function dateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return year + '-' + month + '-' + day;
}

export function dueThisWeek(task, today = new Date()) {
  if (!task.dueDate) return false;
  const start = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  start.setDate(start.getDate() - ((start.getDay() + 6) % 7));
  const end = new Date(start);
  end.setDate(end.getDate() + 6);
  return task.dueDate >= dateKey(start) && task.dueDate <= dateKey(end);
}

export function formatDueDate(value) {
  if (!value) return 'No due date';
  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  return new Intl.DateTimeFormat('en-US', {
    month: 'short', day: 'numeric', ...(year !== new Date().getFullYear() ? { year: 'numeric' } : {}),
  }).format(date);
}

export function isOverdue(task, today = new Date()) {
  return task.status !== 'Done' && Boolean(task.dueDate) && task.dueDate < dateKey(today);
}

export function sortTasks(tasks) {
  return [...tasks].sort((a, b) => {
    if (a.dueDate && b.dueDate && a.dueDate !== b.dueDate) return a.dueDate.localeCompare(b.dueDate);
    if (a.dueDate && !b.dueDate) return -1;
    if (!a.dueDate && b.dueDate) return 1;
    return (b.createdAt || '').localeCompare(a.createdAt || '');
  });
}

export function taskPayload(task) {
  return {
    title: task.title, description: task.description, status: task.status,
    priority: task.priority, category: task.category, dueDate: task.dueDate || null,
  };
}

