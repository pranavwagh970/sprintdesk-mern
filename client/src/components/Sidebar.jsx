import { CheckCircle2, LayoutGrid, List, CalendarDays, Layers3 } from 'lucide-react';

export function BrandMark() {
  return (
    <svg className="brand-mark" viewBox="0 0 40 40" aria-hidden="true">
      <rect width="40" height="40" rx="12" fill="currentColor" />
      <path d="M10 13.5h12.5l-2.2 4H8zM14 19h15l-2.2 4H11.8zM17.9 24.5H32l-2.2 4H15.7z" fill="white" />
    </svg>
  );
}

export default function Sidebar({ view, filter, onView, onFilter, counts }) {
  const navigation = [
    { id: 'board', label: 'Project board', icon: LayoutGrid },
    { id: 'list', label: 'Task list', icon: List },
  ];
  const filters = [
    { id: 'all', label: 'All tasks', icon: Layers3 },
    { id: 'week', label: 'Due this week', icon: CalendarDays },
    { id: 'done', label: 'Completed', icon: CheckCircle2 },
  ];
  return (
    <aside className="sidebar">
      <div className="brand">
        <BrandMark />
        <div><strong>SprintDesk</strong><span>Project workspace</span></div>
      </div>
      <div className="sidebar-content">
        <div className="nav-heading">Workspace</div>
        <nav className="nav-group" aria-label="Workspace views">
          {navigation.map(({ id, label, icon: Icon }) => (
            <button key={id} className={'nav-item ' + (view === id ? 'selected' : '')}
              aria-current={view === id ? 'page' : undefined} onClick={() => onView(id)}>
              <Icon size={18} strokeWidth={1.8} /><span>{label}</span>
            </button>
          ))}
        </nav>
        <div className="nav-heading filter-heading">Quick filters</div>
        <nav className="nav-group" aria-label="Quick filters">
          {filters.map(({ id, label, icon: Icon }) => (
            <button key={id} className={'nav-item filter-item ' + (filter === id && id !== 'all' ? 'filter-selected' : '')}
              aria-pressed={filter === id} onClick={() => onFilter(id)}>
              <Icon size={17} strokeWidth={1.8} /><span>{label}</span><small>{counts[id]}</small>
            </button>
          ))}
        </nav>
      </div>
      <div className="workspace-footer">
        <div className="workspace-avatar"><Layers3 size={19} /></div>
        <div><strong>My workspace</strong><span>Shared task board</span></div>
      </div>
    </aside>
  );
}

