import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import axios from 'axios';

const API_URL = 'https://6792230fcf994cc68048d81c.mockapi.io/Data';

const FILTERS = [
  { key: 'all', label: 'All' },
  { key: 'active', label: 'Active' },
  { key: 'completed', label: 'Completed' },
];

const SORT_OPTIONS = [
  { key: 'newest', label: 'Newest first' },
  { key: 'oldest', label: 'Oldest first' },
  { key: 'az', label: 'A to Z' },
  { key: 'za', label: 'Z to A' },
];

// MockAPI can return booleans as strings, so normalise them in one place.
const isChecked = (value) => value === true || value === 'true';

const escapeRegExp = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Wraps matching parts of `text` in <mark> so search hits are easy to spot. */
const Highlight = ({ text, query }) => {
  if (!query) return <>{text}</>;
  const parts = text.split(new RegExp(`(${escapeRegExp(query)})`, 'gi'));
  return (
    <>
      {parts.map((part, i) =>
        part.toLowerCase() === query.toLowerCase() ? (
          <mark key={i} className="rounded bg-yellow-200 px-0.5 text-inherit">
            {part}
          </mark>
        ) : (
          <React.Fragment key={i}>{part}</React.Fragment>
        )
      )}
    </>
  );
};

const ConfirmDialog = ({ title, message, confirmLabel, onConfirm, onCancel }) => {
  const cancelRef = useRef(null);

  useEffect(() => {
    cancelRef.current?.focus();
    const onKeyDown = (e) => e.key === 'Escape' && onCancel();
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onCancel]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4"
      onClick={onCancel}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-title"
        className="w-full max-w-sm rounded-lg bg-white p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <h3 id="confirm-title" className="text-lg font-semibold text-gray-900">
          {title}
        </h3>
        <p className="mt-2 text-sm text-gray-600">{message}</p>
        <div className="mt-6 flex justify-end gap-3">
          <button
            ref={cancelRef}
            type="button"
            onClick={onCancel}
            className="rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="rounded-md bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2"
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};

const TaskManager = () => {
  const [tasks, setTasks] = useState([]);
  const [newTask, setNewTask] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [filter, setFilter] = useState('all');
  const [sortBy, setSortBy] = useState('newest');
  const [isLoading, setIsLoading] = useState(true);
  const [isAdding, setIsAdding] = useState(false);
  const [error, setError] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editText, setEditText] = useState('');
  const [pendingConfirm, setPendingConfirm] = useState(null); // 'completed' | 'all' | null

  /* ------------------------------ Data access ------------------------------ */

  const fetchTasks = useCallback(async () => {
    try {
      const { data } = await axios.get(API_URL);
      setTasks(data);
      setError('');
    } catch (err) {
      console.error('Failed to fetch tasks:', err);
      setError("We couldn't load your tasks. Check your connection and try again.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  const handleAddTask = async (event) => {
    event.preventDefault();
    const name = newTask.trim();
    if (!name) {
      setError('Enter a task before adding it.');
      return;
    }

    setIsAdding(true);
    try {
      const { data } = await axios.post(API_URL, { name, check: false });
      setTasks((prev) => [...prev, data]);
      setNewTask('');
      setError('');
    } catch (err) {
      console.error('Failed to add task:', err);
      setError("We couldn't add that task. Please try again.");
    } finally {
      setIsAdding(false);
    }
  };

  const handleToggleTask = async (task) => {
    const completed = !isChecked(task.check);

    // Optimistic update so the checkbox responds instantly.
    setTasks((prev) => prev.map((t) => (t.id === task.id ? { ...t, check: completed } : t)));

    try {
      await axios.put(`${API_URL}/${task.id}`, { check: completed });
    } catch (err) {
      console.error('Failed to update task:', err);
      setError("We couldn't update that task. Please try again.");
      fetchTasks(); // Roll back to the server's state.
    }
  };

  const handleDeleteTask = async (id) => {
    try {
      await axios.delete(`${API_URL}/${id}`);
      setTasks((prev) => prev.filter((t) => t.id !== id));
    } catch (err) {
      console.error('Failed to delete task:', err);
      setError("We couldn't delete that task. Please try again.");
    }
  };

  const startEditing = (task) => {
    setEditingId(task.id);
    setEditText(task.name);
  };

  const cancelEditing = () => {
    setEditingId(null);
    setEditText('');
  };

  const saveEdit = async (task) => {
    const name = editText.trim();
    if (!name) {
      setError('A task needs a name. Type something or press Escape to cancel.');
      return;
    }
    if (name === task.name) {
      cancelEditing();
      return;
    }

    try {
      await axios.put(`${API_URL}/${task.id}`, { name });
      setTasks((prev) => prev.map((t) => (t.id === task.id ? { ...t, name } : t)));
      setError('');
      cancelEditing();
    } catch (err) {
      console.error('Failed to rename task:', err);
      setError("We couldn't save that change. Please try again.");
    }
  };

  const handleConfirmBulkDelete = async () => {
    const scope = pendingConfirm;
    setPendingConfirm(null);

    const targets = scope === 'completed' ? tasks.filter((t) => isChecked(t.check)) : tasks;

    try {
      await Promise.all(targets.map((t) => axios.delete(`${API_URL}/${t.id}`)));
      const removed = new Set(targets.map((t) => t.id));
      setTasks((prev) => prev.filter((t) => !removed.has(t.id)));
    } catch (err) {
      console.error('Bulk delete failed:', err);
      setError("We couldn't delete every task. Please try again.");
      fetchTasks();
    }
  };

  /* ------------------------------ Derived data ------------------------------ */

  const completedCount = useMemo(() => tasks.filter((t) => isChecked(t.check)).length, [tasks]);
  const activeCount = tasks.length - completedCount;
  const progress = tasks.length ? Math.round((completedCount / tasks.length) * 100) : 0;

  const visibleTasks = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const filtered = tasks.filter((t) => {
      const done = isChecked(t.check);
      if (filter === 'active' && done) return false;
      if (filter === 'completed' && !done) return false;
      return !query || (t.name || '').toLowerCase().includes(query);
    });

    const byName = (a, b) => (a.name || '').localeCompare(b.name || '', undefined, { sensitivity: 'base' });
    const byId = (a, b) => Number(a.id) - Number(b.id);

    return [...filtered].sort((a, b) => {
      switch (sortBy) {
        case 'oldest':
          return byId(a, b);
        case 'az':
          return byName(a, b);
        case 'za':
          return byName(b, a);
        default:
          return byId(b, a);
      }
    });
  }, [tasks, searchQuery, filter, sortBy]);

  const countFor = (key) =>
    key === 'all' ? tasks.length : key === 'active' ? activeCount : completedCount;

  const hasActiveSearch = searchQuery.trim() !== '' || filter !== 'all';

  const resetView = () => {
    setSearchQuery('');
    setFilter('all');
  };

  /* --------------------------------- Render --------------------------------- */

  return (
    <main className="mx-auto min-h-screen w-full max-w-2xl px-4 py-10">
      <header className="mb-6">
        <h1 className="text-3xl font-semibold text-gray-900">Task manager</h1>
        <p className="mt-1 text-sm text-gray-500">
          {tasks.length === 0
            ? 'Capture what you need to do and tick it off as you go.'
            : `${completedCount} of ${tasks.length} completed`}
        </p>
        {tasks.length > 0 && (
          <div
            className="mt-3 h-2 overflow-hidden rounded-full bg-gray-200"
            role="progressbar"
            aria-valuenow={progress}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Task completion"
          >
            <div
              className="h-full rounded-full bg-blue-600 transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
        )}
      </header>

      {/* Add task */}
      <form onSubmit={handleAddTask} className="mb-6 flex gap-3">
        <label htmlFor="new-task" className="sr-only">
          New task
        </label>
        <input
          id="new-task"
          type="text"
          value={newTask}
          placeholder="What needs to be done?"
          onChange={(e) => setNewTask(e.target.value)}
          className="flex-1 rounded-md border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <button
          type="submit"
          disabled={isAdding}
          className="rounded-md bg-blue-600 px-4 py-2 font-medium text-white transition hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isAdding ? 'Adding…' : 'Add task'}
        </button>
      </form>

      {error && (
        <div
          role="alert"
          className="mb-4 flex items-start justify-between gap-3 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700"
        >
          <span>{error}</span>
          <button
            type="button"
            onClick={() => setError('')}
            aria-label="Dismiss message"
            className="font-medium hover:text-red-900"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Search, filter, sort */}
      <section aria-label="Find tasks" className="mb-4 space-y-3">
        <div className="relative">
          <label htmlFor="search-tasks" className="sr-only">
            Search tasks
          </label>
          <svg
            aria-hidden="true"
            viewBox="0 0 20 20"
            fill="currentColor"
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400"
          >
            <path
              fillRule="evenodd"
              d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z"
              clipRule="evenodd"
            />
          </svg>
          <input
            id="search-tasks"
            type="search"
            value={searchQuery}
            placeholder="Search tasks"
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Escape' && setSearchQuery('')}
            className="w-full rounded-md border border-gray-300 py-2 pl-9 pr-9 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded px-1.5 text-lg leading-none text-gray-400 hover:text-gray-700"
            >
              ×
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div role="tablist" aria-label="Filter tasks" className="inline-flex rounded-md bg-gray-100 p-1">
            {FILTERS.map(({ key, label }) => (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={filter === key}
                onClick={() => setFilter(key)}
                className={`rounded px-3 py-1 text-sm font-medium transition focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                  filter === key ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                {label} <span className="text-gray-400">{countFor(key)}</span>
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <label htmlFor="sort-tasks" className="text-sm text-gray-500">
              Sort
            </label>
            <select
              id="sort-tasks"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="rounded-md border border-gray-300 bg-white py-1.5 pl-2 pr-8 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {SORT_OPTIONS.map(({ key, label }) => (
                <option key={key} value={key}>
                  {label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {hasActiveSearch && tasks.length > 0 && (
          <p className="text-sm text-gray-500" aria-live="polite">
            Showing {visibleTasks.length} of {tasks.length} {tasks.length === 1 ? 'task' : 'tasks'}
          </p>
        )}
      </section>

      {/* Task list */}
      <section className="overflow-hidden rounded-md bg-white shadow-sm ring-1 ring-gray-200">
        {isLoading ? (
          <p className="px-6 py-10 text-center text-sm text-gray-500">Loading your tasks…</p>
        ) : tasks.length === 0 ? (
          <p className="px-6 py-10 text-center text-sm text-gray-500">
            No tasks yet. Add your first one above.
          </p>
        ) : visibleTasks.length === 0 ? (
          <div className="px-6 py-10 text-center text-sm text-gray-500">
            <p>
              {searchQuery.trim()
                ? `No tasks match “${searchQuery.trim()}”.`
                : `You have no ${filter} tasks.`}
            </p>
            <button
              type="button"
              onClick={resetView}
              className="mt-2 font-medium text-blue-600 hover:text-blue-800 focus:outline-none focus:underline"
            >
              Reset search and filters
            </button>
          </div>
        ) : (
          <ul className="divide-y divide-gray-200">
            {visibleTasks.map((task) => {
              const done = isChecked(task.check);
              const isEditing = editingId === task.id;

              return (
                <li
                  key={task.id}
                  className={`flex gap-3 px-4 py-3 sm:px-5 ${
                    isEditing ? 'flex-col sm:flex-row sm:items-center' : 'items-center'
                  }`}
                >
                  <div className="flex min-w-0 flex-1 items-center gap-3">
                  <input
                    type="checkbox"
                    id={`task-${task.id}`}
                    checked={done}
                    onChange={() => handleToggleTask(task)}
                    aria-label={`Mark “${task.name}” as ${done ? 'not done' : 'done'}`}
                    className="h-4 w-4 shrink-0 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />

                  {isEditing ? (
                    <input
                      type="text"
                      value={editText}
                      autoFocus
                      aria-label="Edit task name"
                      onChange={(e) => setEditText(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') saveEdit(task);
                        if (e.key === 'Escape') cancelEditing();
                      }}
                      className="min-w-0 flex-1 rounded-md border border-blue-400 px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  ) : (
                    <label
                      htmlFor={`task-${task.id}`}
                      className={`min-w-0 flex-1 cursor-pointer break-words text-sm ${
                        done ? 'text-gray-400 line-through' : 'text-gray-900'
                      }`}
                    >
                      <Highlight text={task.name || ''} query={searchQuery.trim()} />
                    </label>
                  )}
                  </div>

                  <div
                    className={`flex shrink-0 items-center gap-4 text-sm font-medium ${
                      isEditing ? 'justify-end' : ''
                    }`}
                  >
                    {isEditing ? (
                      <>
                        <button
                          type="button"
                          onClick={() => saveEdit(task)}
                          className="text-blue-600 hover:text-blue-800 focus:outline-none focus:underline"
                        >
                          Save
                        </button>
                        <button
                          type="button"
                          onClick={cancelEditing}
                          className="text-gray-500 hover:text-gray-700 focus:outline-none focus:underline"
                        >
                          Cancel
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => startEditing(task)}
                          aria-label={`Edit task: ${task.name}`}
                          className="text-gray-500 hover:text-gray-800 focus:outline-none focus:underline"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteTask(task.id)}
                          aria-label={`Delete task: ${task.name}`}
                          className="text-red-600 hover:text-red-800 focus:outline-none focus:underline"
                        >
                          Delete
                        </button>
                      </>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {/* Bulk actions */}
      {tasks.length > 0 && (
        <footer className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-gray-500">
            {activeCount} {activeCount === 1 ? 'task' : 'tasks'} left
          </p>
          <div className="flex gap-3">
            {completedCount > 0 && (
              <button
                type="button"
                onClick={() => setPendingConfirm('completed')}
                className="rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                Clear completed
              </button>
            )}
            <button
              type="button"
              onClick={() => setPendingConfirm('all')}
              className="rounded-md border border-red-200 px-4 py-2 text-sm font-medium text-red-600 transition hover:bg-red-50 focus:outline-none focus:ring-2 focus:ring-red-500"
            >
              Delete all
            </button>
          </div>
        </footer>
      )}

      {pendingConfirm && (
        <ConfirmDialog
          title={pendingConfirm === 'all' ? 'Delete all tasks?' : 'Clear completed tasks?'}
          message={
            pendingConfirm === 'all'
              ? `This permanently removes all ${tasks.length} tasks. This can’t be undone.`
              : `This permanently removes ${completedCount} completed ${
                  completedCount === 1 ? 'task' : 'tasks'
                }. This can’t be undone.`
          }
          confirmLabel={pendingConfirm === 'all' ? 'Delete all' : 'Clear completed'}
          onConfirm={handleConfirmBulkDelete}
          onCancel={() => setPendingConfirm(null)}
        />
      )}
    </main>
  );
};

export default TaskManager;
