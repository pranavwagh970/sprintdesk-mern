import { useCallback, useEffect, useMemo, useState } from 'react';
import { CalendarDays, ChevronRight, CircleCheck, ClipboardList, LayoutGrid, ListFilter, LoaderCircle, Plus, Search, SlidersHorizontal, Timer, X } from 'lucide-react';
import Sidebar from './components/Sidebar.jsx';
import TaskCard, { PriorityBadge } from './components/TaskCard.jsx';
import TaskEditor from './components/TaskEditor.jsx';
import { tasksApi } from './lib/api.js';
import { dueThisWeek, formatDueDate, PRIORITIES, sortTasks, STATUSES } from './lib/tasks.js';
import './styles.css';

const stageClass = { Planned: 'planned', 'In progress': 'progress', Done: 'done' };

function Metrics({ tasks }) {
  const items = [
    { label: 'Total tasks', value: tasks.length, detail: 'Across all stages', icon: ClipboardList, tone: 'peach' },
    { label: 'In progress', value: tasks.filter((task) => task.status === 'In progress').length, detail: 'Currently active', icon: Timer, tone: 'blue' },
    { label: 'Completed', value: tasks.filter((task) => task.status === 'Done').length, detail: 'Finished tasks', icon: CircleCheck, tone: 'green' },
  ];
  return <section className="metrics" aria-label="Workspace summary">
    {items.map(({ label, value, detail, icon: Icon, tone }) => (
      <div className="metric-card" key={label}>
        <div className={'metric-icon ' + tone}><Icon size={21} strokeWidth={1.9} /></div>
        <div className="metric-copy"><span>{label}</span><div><strong>{value}</strong><small>{detail}</small></div></div>
      </div>
    ))}
  </section>;
}

function TaskList({ tasks, onEdit }) {
  return (
    <div className="list-table-wrap">
      <table className="list-table">
        <thead><tr><th>Task</th><th>Status</th><th>Priority</th><th>Category</th><th>Due date</th><th><span className="sr-only">Edit</span></th></tr></thead>
        <tbody>{tasks.map((task) => (
          <tr key={task._id}>
            <td><button className="table-title" onClick={() => onEdit(task)}>{task.title}</button></td>
            <td><span className="table-status"><i className={'stage-dot ' + stageClass[task.status]} />{task.status}</span></td>
            <td><PriorityBadge priority={task.priority} /></td>
            <td>{task.category}</td><td>{formatDueDate(task.dueDate)}</td>
            <td><button className="text-button" onClick={() => onEdit(task)}>Edit</button></td>
          </tr>
        ))}</tbody>
      </table>
      {!tasks.length && <div className="empty-list">No tasks match your filters.</div>}
    </div>
  );
}

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [notice, setNotice] = useState(null);
  const [view, setView] = useState('board');
  const [filter, setFilter] = useState('all');
  const [query, setQuery] = useState('');
  const [priority, setPriority] = useState('All');
  const [editor, setEditor] = useState(null);
  const [dragged, setDragged] = useState(null);
  const [dropStage, setDropStage] = useState(null);
  const [moving, setMoving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setLoadError('');
    try { setTasks(await tasksApi.list()); }
    catch (error) { setLoadError(error.message); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);
  useEffect(() => {
    if (!notice || notice.type === 'error') return undefined;
    const timeout = setTimeout(() => setNotice(null), 4000);
    return () => clearTimeout(timeout);
  }, [notice]);

  const counts = useMemo(() => ({
    all: tasks.length,
    week: tasks.filter((task) => dueThisWeek(task)).length,
    done: tasks.filter((task) => task.status === 'Done').length,
  }), [tasks]);

  const visible = useMemo(() => {
    const search = query.trim().toLowerCase();
    return sortTasks(tasks.filter((task) => {
      if (filter === 'week' && !dueThisWeek(task)) return false;
      if (filter === 'done' && task.status !== 'Done') return false;
      if (priority !== 'All' && task.priority !== priority) return false;
      return !search || [task.title, task.description, task.category].some((value) => value.toLowerCase().includes(search));
    }));
  }, [tasks, filter, priority, query]);

  function openNew(status = 'Planned') { setEditor({ status }); }
  function openEdit(task) { setEditor({ task }); }

  async function saveTask(payload, id) {
    const saved = id ? await tasksApi.update(id, payload) : await tasksApi.create(payload);
    setTasks((previous) => id ? previous.map((task) => task._id === id ? saved : task) : [saved, ...previous]);
    setNotice({ type: 'success', message: id ? 'Task updated.' : 'Task created.' });
  }

  async function deleteTask(id) {
    await tasksApi.remove(id);
    setTasks((previous) => previous.filter((task) => task._id !== id));
    setNotice({ type: 'success', message: 'Task deleted.' });
  }

  function startDrag(event, id) {
    if (moving) { event.preventDefault(); return; }
    event.dataTransfer.effectAllowed = 'move';
    event.dataTransfer.setData('text/plain', id);
    setDragged(id);
  }

  function endDrag() { setDragged(null); setDropStage(null); }

  async function dropTask(event, status) {
    event.preventDefault();
    const id = dragged;
    endDrag();
    const task = tasks.find((item) => item._id === id);
    if (!task || task.status === status || moving) return;
    setMoving(true);
    try {
      const saved = await tasksApi.update(id, { status });
      setTasks((previous) => previous.map((item) => item._id === id ? saved : item));
      setNotice({ type: 'success', message: 'Task moved to ' + status + '.' });
    } catch (error) {
      setNotice({ type: 'error', message: error.message });
    } finally { setMoving(false); }
  }

  const pageTitle = view === 'board' ? 'Project board' : 'Task list';
  const hasFilters = filter !== 'all' || priority !== 'All' || Boolean(query.trim());
  const today = new Intl.DateTimeFormat('en-US', { weekday: 'short', month: 'short', day: 'numeric' }).format(new Date());

  return (
    <div className="app-shell">
      <Sidebar view={view} filter={filter} counts={counts} onView={setView} onFilter={setFilter} />
      <div className="main-area">
        <header className="topbar">
          <div className="breadcrumbs"><LayoutGrid size={17} /><span>Workspace</span><ChevronRight size={15} /><strong>{pageTitle}</strong></div>
          <div className="today"><CalendarDays size={16} />{today}</div>
        </header>
        <main className="main-content">
          <section className="page-heading">
            <div><div className="eyebrow"><span />Project workspace</div><h1>{pageTitle}</h1>
              <p>Plan and track work from first idea to done.</p></div>
            <button className="button primary new-task" onClick={() => openNew()}><Plus size={19} />New task</button>
          </section>
          <Metrics tasks={tasks} />
          <section className="workflow" aria-label={view === 'board' ? 'Task workflow' : 'Task list'}>
            <div className="workflow-heading">
              <div className="workflow-title"><h2>{view === 'board' ? 'Task workflow' : 'All tasks'}</h2><span className="count-badge">{visible.length}</span></div>
              <div className="toolbar">
                <div className="search-box"><Search size={17} />
                  <input aria-label="Search tasks" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search tasks..." />
                  {query && <button className="clear-search" type="button" aria-label="Clear search" onClick={() => setQuery('')}><X size={15} /></button>}
                </div>
                <label className="priority-select"><SlidersHorizontal size={16} /><span className="sr-only">Filter by priority</span>
                  <select value={priority} onChange={(event) => setPriority(event.target.value)}>
                    <option value="All">Priority</option>{PRIORITIES.map((option) => <option key={option}>{option}</option>)}
                  </select>
                </label>
              </div>
            </div>
            {hasFilters && <div className="filter-summary"><ListFilter size={15} />Showing {visible.length} of {tasks.length} tasks
              <button onClick={() => { setFilter('all'); setPriority('All'); setQuery(''); }}>Clear filters</button></div>}
            {notice && <div className={'notice ' + notice.type} role={notice.type === 'error' ? 'alert' : 'status'}>
              {notice.message}<button className="icon-button" aria-label="Dismiss message" onClick={() => setNotice(null)}><X size={16} /></button>
            </div>}
            {loading ? <div className="state-panel"><LoaderCircle className="spin" size={21} />Loading tasks…</div>
              : loadError ? <div className="state-panel error-panel" role="alert"><span>{loadError}</span><button className="button secondary" onClick={load}>Retry</button></div>
              : view === 'list' ? <TaskList tasks={visible} onEdit={openEdit} />
              : <div className="board">
                {STATUSES.map((status) => {
                  const items = visible.filter((task) => task.status === status);
                  return <section key={status} className={'lane ' + (dropStage === status ? 'drop-target' : '')}
                    onDragOver={(event) => { if (dragged) { event.preventDefault(); setDropStage(status); } }}
                    onDragLeave={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setDropStage(null); }}
                    onDrop={(event) => dropTask(event, status)}>
                    <div className="lane-header"><div className="lane-name"><i className={'stage-dot ' + stageClass[status]} /><h3>{status}</h3><span>{items.length}</span></div>
                      <button className="icon-button lane-add" aria-label={'Add task to ' + status} onClick={() => openNew(status)}><Plus size={18} /></button>
                    </div>
                    <div className="lane-cards">{items.map((task) => <TaskCard key={task._id} task={task} onEdit={openEdit} onDragStart={startDrag} onDragEnd={endDrag} />)}
                      {!items.length && <button className="empty-lane" onClick={() => openNew(status)}><Plus size={15} />Add a task</button>}
                    </div>
                  </section>;
                })}
              </div>}
          </section>
        </main>
      </div>
      {editor && <TaskEditor task={editor.task} initialStatus={editor.status} onClose={() => setEditor(null)} onSave={saveTask} onDelete={deleteTask} />}
    </div>
  );
}

