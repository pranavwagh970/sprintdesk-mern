import { useEffect, useRef, useState } from 'react';
import { X, Trash2 } from 'lucide-react';
import { CATEGORIES, emptyTask, PRIORITIES, STATUSES, taskPayload } from '../lib/tasks.js';

export default function TaskEditor({ task, initialStatus, onClose, onSave, onDelete }) {
  const dialog = useRef(null);
  const [values, setValues] = useState(() => ({
    ...emptyTask, ...(task || {}), status: task?.status || initialStatus || 'Planned', dueDate: task?.dueDate || '',
  }));
  const [fields, setFields] = useState({});
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    const element = dialog.current;
    element.showModal();
    return () => element.close();
  }, []);

  function change(event) {
    const { name, value } = event.target;
    setValues((previous) => ({ ...previous, [name]: value }));
    setFields((previous) => ({ ...previous, [name]: undefined }));
    setError('');
  }

  async function submit(event) {
    event.preventDefault();
    if (!values.title.trim()) {
      setFields({ title: 'Enter a task title.' });
      dialog.current?.querySelector('[name=title]')?.focus();
      return;
    }
    setBusy(true);
    setError('');
    try {
      await onSave(taskPayload(values), task?._id);
      onClose();
    } catch (failure) {
      setFields(failure.fields || {});
      const firstField = ['title', 'description', 'status', 'priority', 'category', 'dueDate'].find((name) => failure.fields?.[name]);
      if (firstField) dialog.current?.querySelector('[name=' + firstField + ']')?.focus();
      setError(failure.message);
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    setBusy(true);
    setError('');
    try {
      await onDelete(task._id);
      onClose();
    } catch (failure) {
      setError(failure.message);
      setConfirmDelete(false);
    } finally {
      setBusy(false);
    }
  }

  return (
    <dialog ref={dialog} className="editor-dialog" onCancel={(event) => { event.preventDefault(); if (!busy) onClose(); }}>
      <form onSubmit={submit}>
        <div className="dialog-header">
          <div><span className="dialog-kicker">Task details</span><h2>{task ? 'Edit task' : 'Create task'}</h2></div>
          <button type="button" className="icon-button" aria-label="Close task editor" disabled={busy} onClick={onClose}><X size={20} /></button>
        </div>
        <div className="dialog-fields">
          <label><span>Task title <span className="required">*</span></span>
            <input name="title" aria-required="true" autoFocus maxLength={100} value={values.title} onChange={change} placeholder="What needs to be done?" aria-invalid={Boolean(fields.title)} aria-describedby={fields.title ? 'task-title-error' : undefined} />
            {fields.title && <span id="task-title-error" className="field-error">{fields.title}</span>}
          </label>
          <label>Description
            <textarea name="description" aria-invalid={Boolean(fields.description)} aria-describedby={fields.description ? 'task-description-error' : undefined} maxLength={500} rows={3} value={values.description} onChange={change} placeholder="Add a little context" />
            {fields.description && <span id="task-description-error" className="field-error">{fields.description}</span>}
          </label>
          <div className="field-grid">
            {[
              ['status', 'Status', STATUSES], ['priority', 'Priority', PRIORITIES], ['category', 'Category', CATEGORIES],
            ].map(([name, label, options]) => (
              <label key={name}>{label}
                <select name={name} aria-label={label} aria-invalid={Boolean(fields[name])} aria-describedby={fields[name] ? 'task-' + name + '-error' : undefined} value={values[name]} onChange={change}>
                  {options.map((option) => <option key={option}>{option}</option>)}
                </select>
                {fields[name] && <span id={'task-' + name + '-error'} className="field-error">{fields[name]}</span>}
              </label>
            ))}
            <label>Due date
              <input name="dueDate" type="date" aria-invalid={Boolean(fields.dueDate)} aria-describedby={fields.dueDate ? 'task-date-error' : undefined} value={values.dueDate} onChange={change} />
              {fields.dueDate && <span id="task-date-error" className="field-error">{fields.dueDate}</span>}
            </label>
          </div>
          {error && <p className="form-error" role="alert">{error}</p>}
          {confirmDelete && <div className="delete-confirm">Delete this task permanently?
            <button type="button" onClick={remove} disabled={busy}>Yes, delete</button>
            <button type="button" onClick={() => setConfirmDelete(false)} disabled={busy}>Keep task</button>
          </div>}
        </div>
        <div className="dialog-actions">
          {task && !confirmDelete && <button type="button" className="delete-button" disabled={busy} onClick={() => setConfirmDelete(true)}><Trash2 size={16} />Delete</button>}
          <div className="action-spacer" />
          <button type="button" className="button secondary" disabled={busy} onClick={onClose}>Cancel</button>
          <button type="submit" className="button primary" disabled={busy || confirmDelete}>{busy ? 'Saving…' : task ? 'Save changes' : 'Create task'}</button>
        </div>
      </form>
    </dialog>
  );
}

