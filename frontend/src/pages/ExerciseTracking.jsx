import { useCallback, useEffect, useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';
import heroConditioning from '../assets/login-hero-3.jpg';
import BarbellVisualizer from '../components/BarbellVisualizer.jsx';
import ModuleHero from '../components/ModuleHero.jsx';
import ProgressRing from '../components/ProgressRing.jsx';
import api, { getApiErrorMessage } from '../utils/api.js';

const REST_PRESETS = [60, 90, 120, 180];

function todayInputDate() {
  return new Date().toISOString().slice(0, 10);
}

function formatRestTime(seconds) {
  const mins = String(Math.floor(seconds / 60)).padStart(1, '0');
  const secs = String(seconds % 60).padStart(2, '0');
  return `${mins}:${secs}`;
}

const EMPTY_FORM = {
  exerciseId: '',
  exerciseName: '',
  muscleGroup: 'Chest',
  workoutId: '',
  sets: 3,
  reps: 10,
  weightKg: 60,
  durationMinutes: 15,
  calories: 120,
  rpe: 8,
  performedAt: todayInputDate(),
  notes: '',
};

function ExerciseTracking() {
  const location = useLocation();
  const prefill = location.state?.prefillExercise;

  const [logs, setLogs] = useState([]);
  const [exercises, setExercises] = useState([]);
  const [workouts, setWorkouts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);

  const [restPreset, setRestPreset] = useState(90);
  const [restRemaining, setRestRemaining] = useState(90);
  const [restRunning, setRestRunning] = useState(false);

  const [form, setForm] = useState(() => ({
    ...EMPTY_FORM,
    exerciseId: prefill?._id || '',
    exerciseName: prefill?.name || '',
    muscleGroup: prefill?.muscleGroup || 'Chest',
  }));

  const loadData = useCallback(async () => {
    try {
      const [logsRes, exercisesRes, workoutsRes] = await Promise.all([
        api.get('/api/logs'),
        api.get('/api/exercises'),
        api.get('/api/workouts'),
      ]);
      setLogs(logsRes.data);
      setExercises(exercisesRes.data);
      setWorkouts(workoutsRes.data);
      setError('');
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load tracking logs.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    Promise.all([
      api.get('/api/logs'),
      api.get('/api/exercises'),
      api.get('/api/workouts'),
    ])
      .then(([logsRes, exercisesRes, workoutsRes]) => {
        if (active) {
          setLogs(logsRes.data);
          setExercises(exercisesRes.data);
          setWorkouts(workoutsRes.data);
          setError('');
        }
      })
      .catch((err) => {
        if (active) {
          setError(getApiErrorMessage(err, 'Failed to load tracking logs.'));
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
    if (!restRunning) return undefined;
    const timer = setInterval(() => {
      setRestRemaining((prev) => {
        if (prev <= 1) {
          setRestRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [restRunning]);

  const prLogIds = useMemo(() => {
    const bestByExercise = new Map();
    for (const log of logs) {
      const cur = bestByExercise.get(log.exerciseName);
      if (!cur || (log.weightKg || 0) > (cur.weightKg || 0)) {
        bestByExercise.set(log.exerciseName, log);
      }
    }
    return new Set(
      Array.from(bestByExercise.values())
        .filter((l) => (l.weightKg || 0) > 0)
        .map((l) => l._id),
    );
  }, [logs]);

  const filteredLogs = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return logs;
    return logs.filter(
      (log) =>
        log.exerciseName.toLowerCase().includes(query) ||
        log.muscleGroup?.toLowerCase().includes(query),
    );
  }, [logs, search]);

  const numericSets = Number(form.sets) || 0;
  const numericReps = Number(form.reps) || 0;
  const numericWeight = Number(form.weightKg) || 0;
  const liveVolume = numericSets * numericReps * numericWeight;
  const estOneRm =
    numericWeight > 0 && numericReps > 0
      ? Math.round(numericWeight * (1 + numericReps / 30))
      : 0;

  const adjustField = (field, delta, min = 0) => {
    setForm((prev) => ({
      ...prev,
      [field]: Math.max(min, Number(prev[field] || 0) + delta),
    }));
  };

  const handleExerciseSelect = (selectedId) => {
    const match = exercises.find((ex) => ex._id === selectedId);
    if (match) {
      setForm((prev) => ({
        ...prev,
        exerciseId: match._id,
        exerciseName: match.name,
        muscleGroup: match.muscleGroup || prev.muscleGroup,
      }));
    } else {
      setForm((prev) => ({ ...prev, exerciseId: '' }));
    }
  };

  const resetForm = () => {
    setForm({ ...EMPTY_FORM, performedAt: todayInputDate() });
    setEditingId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      const payload = {
        ...form,
        sets: Number(form.sets) || 1,
        reps: Number(form.reps) || 0,
        weightKg: Number(form.weightKg) || 0,
        durationMinutes: Number(form.durationMinutes) || 0,
        calories: Number(form.calories) || 0,
        rpe: form.rpe ? Number(form.rpe) : undefined,
      };
      if (editingId) {
        await api.put(`/api/logs/${editingId}`, payload);
      } else {
        await api.post('/api/logs', payload);
        setRestRemaining(restPreset);
        setRestRunning(true);
      }
      resetForm();
      await loadData();
    } catch (err) {
      setError(getApiErrorMessage(err, 'Unable to save exercise log.'));
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (log) => {
    setEditingId(log._id);
    setForm({
      exerciseId: log.exerciseId || '',
      exerciseName: log.exerciseName || '',
      muscleGroup: log.muscleGroup || 'Full Body',
      workoutId: log.workoutId?._id || log.workoutId || '',
      sets: log.sets ?? 3,
      reps: log.reps ?? 10,
      weightKg: log.weightKg ?? 0,
      durationMinutes: log.durationMinutes ?? 0,
      calories: log.calories ?? 0,
      rpe: log.rpe ?? 8,
      performedAt: log.performedAt
        ? new Date(log.performedAt).toISOString().slice(0, 10)
        : todayInputDate(),
      notes: log.notes || '',
    });
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/api/logs/${id}`);
      if (editingId === id) resetForm();
      setLogs((prev) => prev.filter((item) => item._id !== id));
    } catch (err) {
      setError(getApiErrorMessage(err, 'Unable to delete exercise log.'));
    }
  };

  const restPct =
    restPreset > 0 ? Math.round((restRemaining / restPreset) * 100) : 0;

  return (
    <div className="module-page">
      <ModuleHero
        image={heroConditioning}
        imagePosition="center 28%"
        kicker="04 / Iron & Telemetry"
        title="Exercise Tracking"
        subtitle="Dial in plates, track live 1RM & set volume, and run automatic rest intervals."
      >
        <div className="studio-hero-strip">
          <p className="studio-hero-quote">
            &ldquo;Everything negative &mdash; pressure, challenges &mdash; is
            all an opportunity for me to rise.&rdquo;
            <strong>&mdash; Kobe Bryant</strong>
          </p>
          <span className="badge badge--volt mono">
            {filteredLogs.length} SETS LOGGED
          </span>
        </div>
      </ModuleHero>

      {error && <div className="banner-error">{error}</div>}

      <div className="tracker-top-grid">
        <section className="panel">
          <div className="panel-header">
            <h2 className="panel-title">
              {editingId ? 'Edit Set Entry' : 'Quick Set Logger'}
            </h2>
            {editingId && (
              <button
                type="button"
                className="btn-secondary btn-sm"
                onClick={resetForm}
              >
                Cancel Edit
              </button>
            )}
          </div>

          <form className="module-form" onSubmit={handleSubmit}>
            <div className="form-row">
              {!editingId && (
                <label className="field">
                  <span className="field-label">Library Movement</span>
                  <select
                    className="field-select"
                    value={form.exerciseId}
                    onChange={(e) => handleExerciseSelect(e.target.value)}
                  >
                    <option value="">-- Choose or type below --</option>
                    {exercises.map((ex) => (
                      <option key={ex._id} value={ex._id}>
                        {ex.name} ({ex.muscleGroup})
                      </option>
                    ))}
                  </select>
                </label>
              )}

              <label className="field">
                <span className="field-label">Exercise Name</span>
                <input
                  type="text"
                  className="field-input"
                  value={form.exerciseName}
                  onChange={(e) =>
                    setForm({ ...form, exerciseName: e.target.value })
                  }
                  placeholder="e.g. Barbell Bench Press"
                  required
                  disabled={Boolean(editingId)}
                />
              </label>
            </div>

            <div className="stepper-grid">
              <div className="stepper-box">
                <span className="field-label">Sets</span>
                <div className="stepper-controls">
                  <button
                    type="button"
                    className="stepper-btn"
                    onClick={() => adjustField('sets', -1, 1)}
                  >
                    &minus;
                  </button>
                  <input
                    type="number"
                    min="1"
                    className="stepper-input"
                    value={form.sets}
                    onChange={(e) => setForm({ ...form, sets: e.target.value })}
                  />
                  <button
                    type="button"
                    className="stepper-btn"
                    onClick={() => adjustField('sets', 1, 1)}
                  >
                    +
                  </button>
                </div>
              </div>

              <div className="stepper-box">
                <span className="field-label">Reps</span>
                <div className="stepper-controls">
                  <button
                    type="button"
                    className="stepper-btn"
                    onClick={() => adjustField('reps', -1, 0)}
                  >
                    &minus;
                  </button>
                  <input
                    type="number"
                    min="0"
                    className="stepper-input"
                    value={form.reps}
                    onChange={(e) => setForm({ ...form, reps: e.target.value })}
                  />
                  <button
                    type="button"
                    className="stepper-btn"
                    onClick={() => adjustField('reps', 1, 0)}
                  >
                    +
                  </button>
                </div>
              </div>

              <div className="stepper-box">
                <span className="field-label">Load (kg)</span>
                <div className="stepper-controls">
                  <button
                    type="button"
                    className="stepper-btn"
                    onClick={() => adjustField('weightKg', -2.5, 0)}
                  >
                    &minus;
                  </button>
                  <input
                    type="number"
                    min="0"
                    step="0.5"
                    className="stepper-input"
                    value={form.weightKg}
                    onChange={(e) =>
                      setForm({ ...form, weightKg: e.target.value })
                    }
                  />
                  <button
                    type="button"
                    className="stepper-btn"
                    onClick={() => adjustField('weightKg', 2.5, 0)}
                  >
                    +
                  </button>
                </div>
              </div>
            </div>

            <BarbellVisualizer weightKg={numericWeight} />

            <div className="telemetry-strip">
              <div>
                <span className="hero-metric-label">Volume </span>
                <span className="telemetry-pill-val">
                  {liveVolume.toLocaleString()} kg
                </span>
              </div>
              <div>
                <span className="hero-metric-label">Est. 1RM </span>
                <span className="telemetry-pill-val">{estOneRm} kg</span>
              </div>
              <div className="pill-group">
                {[6, 7, 8, 9, 10].map((rpeVal) => (
                  <button
                    key={rpeVal}
                    type="button"
                    className={`rest-preset-btn ${
                      Number(form.rpe) === rpeVal ? 'active' : ''
                    }`}
                    onClick={() => setForm({ ...form, rpe: rpeVal })}
                  >
                    RPE {rpeVal}
                  </button>
                ))}
              </div>
            </div>

            <div className="form-row-3">
              <label className="field">
                <span className="field-label">Workout Link</span>
                <select
                  className="field-select"
                  value={form.workoutId}
                  onChange={(e) =>
                    setForm({ ...form, workoutId: e.target.value })
                  }
                  disabled={Boolean(editingId)}
                >
                  <option value="">Standalone</option>
                  {workouts.map((w) => (
                    <option key={w._id} value={w._id}>
                      {w.title}
                    </option>
                  ))}
                </select>
              </label>

              <label className="field">
                <span className="field-label">Duration (min)</span>
                <input
                  type="number"
                  min="0"
                  className="field-input"
                  value={form.durationMinutes}
                  onChange={(e) =>
                    setForm({ ...form, durationMinutes: e.target.value })
                  }
                />
              </label>

              <label className="field">
                <span className="field-label">Date</span>
                <input
                  type="date"
                  className="field-input"
                  value={form.performedAt}
                  onChange={(e) =>
                    setForm({ ...form, performedAt: e.target.value })
                  }
                />
              </label>
            </div>

            <button type="submit" className="btn-primary" disabled={saving}>
              {saving
                ? 'Saving...'
                : editingId
                  ? 'Save Changes'
                  : 'Log Set & Start Rest'}
            </button>
          </form>
        </section>

        <aside className="panel panel--dark rest-timer-card">
          <div className="panel-header" style={{ marginBottom: 0 }}>
            <div>
              <span className="hero-metric-label">Recovery Clock</span>
              <h2 className="panel-title">Rest Timer</h2>
            </div>
            <div className="rest-presets">
              {REST_PRESETS.map((sec) => (
                <button
                  key={sec}
                  type="button"
                  className={`rest-preset-btn ${
                    restPreset === sec ? 'active' : ''
                  }`}
                  onClick={() => {
                    setRestPreset(sec);
                    setRestRemaining(sec);
                    setRestRunning(false);
                  }}
                >
                  {sec}s
                </button>
              ))}
            </div>
          </div>

          <div className="rest-timer-body">
            <ProgressRing
              percent={restPct}
              size={116}
              strokeWidth={8}
              trackColor="rgba(255,255,255,0.12)"
              progressColor="#c8ff00"
              label={formatRestTime(restRemaining)}
              sublabel={restRemaining === 0 ? 'GO!' : 'REST'}
              dark
            />

            <div className="list-stack" style={{ flex: 1 }}>
              <button
                type="button"
                className="btn-volt"
                onClick={() => {
                  if (restRemaining === 0) setRestRemaining(restPreset);
                  setRestRunning((prev) => !prev);
                }}
              >
                {restRunning ? 'Pause Timer' : 'Start Rest'}
              </button>
              <button
                type="button"
                className="btn-hero-ghost"
                onClick={() => {
                  setRestRunning(false);
                  setRestRemaining(restPreset);
                }}
              >
                Reset ({restPreset}s)
              </button>
            </div>
          </div>

          <p className="kpi-meta" style={{ color: '#a1a1aa' }}>
            Automatically starts after logging each new set to keep rest
            periods sharp.
          </p>
        </aside>
      </div>

      <section className="panel">
        <div className="panel-header">
          <h2 className="panel-title">Training Log</h2>
          <input
            type="search"
            className="field-input search-input"
            placeholder="Filter by exercise or muscle..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {loading ? (
          <div className="empty-state">Loading tracking history...</div>
        ) : filteredLogs.length === 0 ? (
          <div className="empty-state">
            No logged sets yet. Use the Quick Set Logger above to log your
            first set.
          </div>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Exercise</th>
                  <th>Sets &times; Reps</th>
                  <th>Load</th>
                  <th>Volume</th>
                  <th>RPE</th>
                  <th>Date</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredLogs.map((log) => {
                  const volume =
                    (log.sets || 0) * (log.reps || 0) * (log.weightKg || 0);
                  const isPr = prLogIds.has(log._id);
                  return (
                    <tr key={log._id}>
                      <td>
                        <div className="item-card-meta">
                          <strong>{log.exerciseName}</strong>
                          {isPr && <span className="badge badge--volt">PR</span>}
                        </div>
                        <div className="kpi-meta">
                          {log.muscleGroup}
                          {log.workoutId?.title
                            ? ` · ${log.workoutId.title}`
                            : ''}
                        </div>
                      </td>
                      <td className="mono">
                        {log.sets} &times; {log.reps}
                      </td>
                      <td className="mono">{log.weightKg} kg</td>
                      <td className="mono">{volume.toLocaleString()} kg</td>
                      <td className="mono">{log.rpe ? `${log.rpe}/10` : '—'}</td>
                      <td className="mono">
                        {new Date(log.performedAt).toLocaleDateString()}
                      </td>
                      <td>
                        <div className="module-actions">
                          <button
                            type="button"
                            className="btn-secondary btn-sm"
                            onClick={() => handleEdit(log)}
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            className="btn-ghost-danger"
                            onClick={() => handleDelete(log._id)}
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

export default ExerciseTracking;
