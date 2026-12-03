import { useCallback, useEffect, useMemo, useState } from 'react';
import heroStrength from '../assets/login-hero-2.jpg';
import ModuleHero from '../components/ModuleHero.jsx';
import SlideDrawer from '../components/SlideDrawer.jsx';
import api, { getApiErrorMessage } from '../utils/api.js';

const FOCUS_AREAS = [
  'Full Body',
  'Push',
  'Pull',
  'Legs',
  'Upper Body',
  'Conditioning',
];

function todayInputDate() {
  return new Date().toISOString().slice(0, 10);
}

function formatClock(totalSeconds) {
  const mins = String(Math.floor(totalSeconds / 60)).padStart(2, '0');
  const secs = String(totalSeconds % 60).padStart(2, '0');
  return `${mins}:${secs}`;
}

const EMPTY_FORM = {
  title: '',
  focusArea: 'Full Body',
  durationMinutes: 45,
  date: todayInputDate(),
  status: 'planned',
  notes: '',
  exercises: [],
};

function WorkoutManagement() {
  const [workouts, setWorkouts] = useState([]);
  const [exercises, setExercises] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);

  const [activeSession, setActiveSession] = useState(null);
  const [checkedIds, setCheckedIds] = useState([]);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  const loadData = useCallback(async () => {
    try {
      const [workoutsRes, exercisesRes] = await Promise.all([
        api.get('/api/workouts'),
        api.get('/api/exercises'),
      ]);
      setWorkouts(workoutsRes.data);
      setExercises(exercisesRes.data);
      setError('');
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load workouts.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    Promise.all([api.get('/api/workouts'), api.get('/api/exercises')])
      .then(([workoutsRes, exercisesRes]) => {
        if (active) {
          setWorkouts(workoutsRes.data);
          setExercises(exercisesRes.data);
          setError('');
        }
      })
      .catch((err) => {
        if (active) {
          setError(getApiErrorMessage(err, 'Failed to load workouts.'));
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!activeSession) return undefined;
    const timer = setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [activeSession]);

  const filteredWorkouts = useMemo(() => {
    if (statusFilter === 'all') return workouts;
    return workouts.filter((w) => w.status === statusFilter);
  }, [workouts, statusFilter]);

  const toggleExercisePick = (exerciseId) => {
    setForm((prev) => {
      const exists = prev.exercises.includes(exerciseId);
      return {
        ...prev,
        exercises: exists
          ? prev.exercises.filter((id) => id !== exerciseId)
          : [...prev.exercises, exerciseId],
      };
    });
  };

  const openCreateDrawer = () => {
    setForm({ ...EMPTY_FORM, date: todayInputDate() });
    setEditingId(null);
    setDrawerOpen(true);
  };

  const openEditDrawer = (workout) => {
    setEditingId(workout._id);
    setForm({
      title: workout.title || '',
      focusArea: workout.focusArea || 'Full Body',
      durationMinutes: workout.durationMinutes || 45,
      date: workout.date
        ? new Date(workout.date).toISOString().slice(0, 10)
        : todayInputDate(),
      status: workout.status || 'planned',
      notes: workout.notes || '',
      exercises: (workout.exercises || []).map((ex) => ex._id || ex),
    });
    setDrawerOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      const payload = {
        ...form,
        durationMinutes: Number(form.durationMinutes) || 45,
      };
      if (editingId) {
        await api.put(`/api/workouts/${editingId}`, payload);
      } else {
        await api.post('/api/workouts', payload);
      }
      setDrawerOpen(false);
      setEditingId(null);
      await loadData();
    } catch (err) {
      setError(getApiErrorMessage(err, 'Unable to save workout.'));
    } finally {
      setSaving(false);
    }
  };

  const startLiveSession = (workout) => {
    setActiveSession(workout);
    setCheckedIds([]);
    setElapsedSeconds(0);
  };

  const finishLiveSession = async () => {
    if (!activeSession) return;
    const elapsedMinutes = Math.max(
      1,
      Math.round(elapsedSeconds / 60) || activeSession.durationMinutes || 1,
    );
    try {
      const { data } = await api.put(`/api/workouts/${activeSession._id}`, {
        status: 'completed',
        durationMinutes: elapsedMinutes,
      });
      setWorkouts((prev) =>
        prev.map((w) => (w._id === activeSession._id ? data : w)),
      );
      setActiveSession(null);
      setCheckedIds([]);
      setElapsedSeconds(0);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Unable to complete live session.'));
    }
  };

  const handleToggleStatus = async (workout) => {
    const nextStatus = workout.status === 'completed' ? 'planned' : 'completed';
    try {
      const { data } = await api.put(`/api/workouts/${workout._id}`, {
        status: nextStatus,
      });
      setWorkouts((prev) =>
        prev.map((item) => (item._id === workout._id ? data : item)),
      );
    } catch (err) {
      setError(getApiErrorMessage(err, 'Unable to update workout status.'));
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/api/workouts/${id}`);
      if (activeSession?._id === id) setActiveSession(null);
      setWorkouts((prev) => prev.filter((item) => item._id !== id));
    } catch (err) {
      setError(getApiErrorMessage(err, 'Unable to delete workout.'));
    }
  };

  return (
    <div className="module-page">
      <ModuleHero
        image={heroStrength}
        imagePosition="center 26%"
        kicker="03 / Split Architect"
        title="Workout Management"
        subtitle="Build structured training splits and launch an interactive live session clock."
        actions={
          <button type="button" className="btn-volt" onClick={openCreateDrawer}>
            + New Routine
          </button>
        }
      >
        <div className="studio-hero-strip">
          <p className="studio-hero-quote">
            &ldquo;The real workout starts when you want to stop.&rdquo;
            <strong>&mdash; Ronnie Coleman</strong>
          </p>
          <span className="badge badge--volt mono">
            {filteredWorkouts.length} ROUTINES
          </span>
        </div>
      </ModuleHero>

      {error && <div className="banner-error">{error}</div>}

      {activeSession && (
        <section className="runner-banner" aria-label="Active workout session">
          <div className="runner-top">
            <div>
              <span className="hero-metric-label">Live Session Active</span>
              <h2
                className="panel-title"
                style={{ color: '#ffffff', marginTop: '4px' }}
              >
                {activeSession.title} ({activeSession.focusArea})
              </h2>
            </div>

            <div className="module-actions">
              <span className="runner-clock">{formatClock(elapsedSeconds)}</span>
              <button
                type="button"
                className="btn-volt"
                onClick={finishLiveSession}
              >
                Finish &amp; Save
              </button>
              <button
                type="button"
                className="btn-hero-ghost"
                onClick={() => setActiveSession(null)}
              >
                Cancel
              </button>
            </div>
          </div>

          {activeSession.exercises?.length > 0 ? (
            <div className="runner-checklist">
              {activeSession.exercises.map((ex) => {
                const id = ex._id || ex;
                const isChecked = checkedIds.includes(id);
                return (
                  <label
                    key={id}
                    className={`runner-item ${isChecked ? 'is-checked' : ''}`}
                  >
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={() =>
                        setCheckedIds((prev) =>
                          prev.includes(id)
                            ? prev.filter((item) => item !== id)
                            : [...prev, id],
                        )
                      }
                    />
                    <span>{ex.name || 'Exercise'}</span>
                  </label>
                );
              })}
            </div>
          ) : (
            <p className="kpi-meta" style={{ color: '#d4d4d8' }}>
              Clock is running &mdash; click Finish &amp; Save when your session
              wraps.
            </p>
          )}
        </section>
      )}

      <div className="filter-bar">
        <div className="pill-group">
          {['all', 'planned', 'completed'].map((tab) => (
            <button
              key={tab}
              type="button"
              className={`filter-pill ${statusFilter === tab ? 'active' : ''}`}
              onClick={() => setStatusFilter(tab)}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="empty-state">Loading workouts...</div>
      ) : filteredWorkouts.length === 0 ? (
        <div className="empty-state">
          No workouts yet. Click &ldquo;+ New Routine&rdquo; to build your
          split.
        </div>
      ) : (
        <div className="cards-grid">
          {filteredWorkouts.map((workout) => (
            <article key={workout._id} className="item-card">
              <div>
                <div className="item-card-top">
                  <div>
                    <h3 className="item-card-title">{workout.title}</h3>
                    <p className="kpi-meta" style={{ marginTop: '4px' }}>
                      {workout.focusArea} &middot; {workout.durationMinutes}{' '}
                      min &middot; {new Date(workout.date).toLocaleDateString()}
                    </p>
                  </div>

                  <span
                    className={`badge ${
                      workout.status === 'completed'
                        ? 'badge--success'
                        : 'badge--volt'
                    }`}
                  >
                    {workout.status === 'completed' ? 'Completed' : 'Planned'}
                  </span>
                </div>

                {workout.exercises?.length > 0 && (
                  <div className="item-card-meta" style={{ marginTop: '12px' }}>
                    {workout.exercises.map((ex) => (
                      <span key={ex._id || ex} className="badge">
                        {ex.name || 'Exercise'}
                      </span>
                    ))}
                  </div>
                )}

                {workout.notes && (
                  <p className="item-card-desc">{workout.notes}</p>
                )}
              </div>

              <div className="item-card-actions">
                <div className="module-actions">
                  {workout.status !== 'completed' && (
                    <button
                      type="button"
                      className="btn-volt btn-sm"
                      onClick={() => startLiveSession(workout)}
                    >
                      Start Session
                    </button>
                  )}
                  <button
                    type="button"
                    className="btn-secondary btn-sm"
                    onClick={() => handleToggleStatus(workout)}
                  >
                    {workout.status === 'completed' ? 'Reopen' : 'Mark Done'}
                  </button>
                </div>

                <div className="module-actions">
                  <button
                    type="button"
                    className="btn-secondary btn-sm"
                    onClick={() => openEditDrawer(workout)}
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    className="btn-ghost-danger"
                    onClick={() => handleDelete(workout._id)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      <SlideDrawer
        open={drawerOpen}
        title={editingId ? 'Edit Routine' : 'New Workout Routine'}
        onClose={() => setDrawerOpen(false)}
      >
        <form className="module-form" onSubmit={handleSubmit}>
          <label className="field">
            <span className="field-label">Workout Title</span>
            <input
              type="text"
              className="field-input"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g. Heavy Push Day"
              required
            />
          </label>

          <div className="form-row">
            <label className="field">
              <span className="field-label">Focus Area</span>
              <select
                className="field-select"
                value={form.focusArea}
                onChange={(e) =>
                  setForm({ ...form, focusArea: e.target.value })
                }
              >
                {FOCUS_AREAS.map((area) => (
                  <option key={area} value={area}>
                    {area}
                  </option>
                ))}
              </select>
            </label>

            <label className="field">
              <span className="field-label">Target Duration (min)</span>
              <input
                type="number"
                min="5"
                className="field-input"
                value={form.durationMinutes}
                onChange={(e) =>
                  setForm({ ...form, durationMinutes: e.target.value })
                }
              />
            </label>
          </div>

          <div className="form-row">
            <label className="field">
              <span className="field-label">Date</span>
              <input
                type="date"
                className="field-input"
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
              />
            </label>

            <label className="field">
              <span className="field-label">Status</span>
              <select
                className="field-select"
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
              >
                <option value="planned">Planned</option>
                <option value="completed">Completed</option>
              </select>
            </label>
          </div>

          <div className="field">
            <span className="field-label">
              Exercises ({form.exercises.length} selected)
            </span>
            <div className="exercise-picker">
              {exercises.map((exercise) => (
                <label key={exercise._id} className="exercise-pick-row">
                  <span className="exercise-pick-left">
                    <input
                      type="checkbox"
                      checked={form.exercises.includes(exercise._id)}
                      onChange={() => toggleExercisePick(exercise._id)}
                    />
                    <span>{exercise.name}</span>
                  </span>
                  <span className="badge">{exercise.muscleGroup}</span>
                </label>
              ))}
            </div>
          </div>

          <label className="field">
            <span className="field-label">Session Notes</span>
            <textarea
              className="field-textarea"
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              placeholder="Warmup protocol, rest targets, intensity..."
            />
          </label>

          <button type="submit" className="btn-primary" disabled={saving}>
            {saving
              ? 'Saving...'
              : editingId
                ? 'Save Routine'
                : 'Create Routine'}
          </button>
        </form>
      </SlideDrawer>
    </div>
  );
}

export default WorkoutManagement;
