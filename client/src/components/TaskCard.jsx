import { ArrowDownRight, ArrowUpRight, CalendarDays, Minus, MoreHorizontal } from 'lucide-react';
import { formatDueDate, isOverdue } from '../lib/tasks.js';

const priorityIcons = { High: ArrowUpRight, Medium: Minus, Low: ArrowDownRight };

export function PriorityBadge({ priority }) {
  const Icon = priorityIcons[priority] || Minus;
  return <span className={'priority priority-' + priority.toLowerCase()}><Icon size={13} strokeWidth={2.5} />{priority}</span>;
}

export default function TaskCard({ task, onEdit, onDragStart, onDragEnd }) {
  return (
    <article className="task-card" draggable onDragStart={(event) => onDragStart(event, task._id)} onDragEnd={onDragEnd}>
      <div className="card-top">
        <PriorityBadge priority={task.priority} />
        <button className="icon-button card-menu" onClick={() => onEdit(task)} aria-label={'Edit ' + task.title}>
          <MoreHorizontal size={19} />
        </button>
      </div>
      <button className="card-title" onClick={() => onEdit(task)}>{task.title}</button>
      {task.description && <p className="card-description">{task.description}</p>}
      <div className="card-footer">
        <span className={'due-label ' + (isOverdue(task) ? 'overdue' : '')}>
          <CalendarDays size={15} />{formatDueDate(task.dueDate)}
        </span>
        <span className="category-label">{task.category}</span>
      </div>
    </article>
  );
}

