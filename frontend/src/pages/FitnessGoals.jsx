import { useCallback, useEffect, useState } from 'react';
import slideSculpt from '../assets/slide-sculpt.jpg';
import ModuleHero from '../components/ModuleHero.jsx';
import ProgressRing from '../components/ProgressRing.jsx';
import SlideDrawer from '../components/SlideDrawer.jsx';
import api, { getApiErrorMessage } from '../utils/api.js';

const GOAL_CATEGORIES = [
  'Strength',
  'Endurance',
  'Consistency',
  'Body Composition',
];

const EMPTY_FORM = {
  title: '',
  category: 'Strength',
  currentValue: 0,
  targetValue: 100,
  unit: 'kg',
  deadline: '',
};

function daysRemainingLabel(deadline, nowMs) {
  if (!deadline) return null;
  const diffDays = Math.ceil(
    (new Date(deadline).getTime() - nowMs) / (1000 * 60 * 60 * 24),
  );
  if (diffDays < 0) return 'Past target date';
  if (diffDays === 0) return 'Due today';
  return `${diffDays}d left`;
}

function FitnessGoals() {
  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [nowMs] = useState(() => Date.now());

  const loadGoals = useCallback(async () => {
    try {
      const { data } = await api.get('/api/goals');
      setGoals(data);
      setError('');
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load fitness goals.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    api
      .get('/api/goals')
      .then(({ data }) => {
        if (active) {
          setGoals(data);
          setError('');
        }
      })
      .catch((err) => {
        if (active) {
          setError(getApiErrorMessage(err, 'Failed to load fitness goals.'));
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const openCreateDrawer = () => {
    setForm(EMPTY_FORM);
    setEditingId(null);
    setDrawerOpen(true);
  };

  const openEditDrawer = (goal) => {
    setEditingId(goal._id);
    setForm({
      title: goal.title || '',
      category: goal.category || 'Strength',
      currentValue: goal.currentValue ?? 0,
      targetValue: goal.targetValue ?? 100,
      unit: goal.unit || 'kg',
      deadline: goal.deadline
        ? new Date(goal.deadline).toISOString().slice(0, 10)
        : '',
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
        currentValue: Number(form.currentValue) || 0,
        targetValue: Number(form.targetValue),
        deadline: form.deadline || undefined,
      };
      if (editingId) {
        await api.put(`/api/goals/${editingId}`, payload);
      } else {
        await api.post('/api/goals', payload);
      }
      setDrawerOpen(false);
      setEditingId(null);
      await loadGoals();
    } catch (err) {
      setError(getApiErrorMessage(err, 'Unable to save fitness goal.'));
    } finally {
      setSaving(false);
    }
  };

  const bumpGoal = async (goal, delta) => {
    const nextValue = Math.max(0, Number(goal.currentValue || 0) + delta);
    setError('');
    try {
      const { data } = await api.put(`/api/goals/${goal._id}`, {
        currentValue: nextValue,
      });
      setGoals((prev) =>
        prev.map((item) => (item._id === goal._id ? data : item)),
      );
    } catch (err) {
      setError(getApiErrorMessage(err, 'Unable to update goal progress.'));
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/api/goals/${id}`);
      setGoals((prev) => prev.filter((item) => item._id !== id));
    } catch (err) {
      setError(getApiErrorMessage(err, 'Unable to delete goal.'));
    }
  };

  const completedCount = goals.filter((g) => g.status === 'completed').length;

  return (
    <div className="module-page">
      <ModuleHero
        image={slideSculpt}
        imagePosition="88% 35%"
        imageFit="contain"
        kicker="06 / Carve Your Standard"
        title="Fitness Goals"
        subtitle="Track milestones with live completion rings and one-tap progress increments."
        actions={
          <button type="button" className="btn-volt" onClick={openCreateDrawer}>
            + New Goal
          </button>
        }
      >
        <div className="studio-hero-strip">
          <p className="studio-hero-quote">
            &ldquo;Strength does not come from winning. Your struggles develop
            your strengths.&rdquo;
            <strong>&mdash; Arnold Schwarzenegger</strong>
          </p>
          <span className="badge badge--volt mono">
            {completedCount}/{goals.length} ACHIEVED
          </span>
        </div>
      </ModuleHero>

      {error && <div className="banner-error">{error}</div>}

      {loading ? (
        <div className="empty-state">Loading fitness goals...</div>
      ) : goals.length === 0 ? (
        <div className="empty-state">
          No milestones set yet. Click &ldquo;+ New Goal&rdquo; to lock in your
          next target.
        </div>
      ) : (
        <div className="cards-grid">
          {goals.map((goal) => {
            const pct = Math.min(
              100,
              Math.round((goal.currentValue / goal.targetValue) * 100),
            );
            const isDone = goal.status === 'completed';
            const countdown = daysRemainingLabel(goal.deadline, nowMs);

            return (
              <article key={goal._id} className="item-card">
                <div className="item-card-top">
                  <div style={{ flex: 1 }}>
                    <div
                      className="item-card-meta"
                      style={{ marginBottom: '8px' }}
                    >
                      <span className="badge">{goal.category}</span>
                      {countdown && (
                        <span className="badge mono">{countdown}</span>
                      )}
                      {isDone && (
                        <span className="badge badge--volt">Achieved</span>
                      )}
                    </div>

                    <h3 className="item-card-title">{goal.title}</h3>
                    <p className="kpi-meta mono" style={{ marginTop: '6px' }}>
                      {goal.currentValue} / {goal.targetValue} {goal.unit}
                    </p>
                  </div>

                  <ProgressRing
                    percent={pct}
                    size={76}
                    strokeWidth={7}
                    progressColor={isDone ? '#65a30d' : '#09090b'}
                    label={`${pct}%`}
                  />
                </div>

                <div className="item-card-actions">
                  <div className="module-actions">
                    <button
                      type="button"
                      className="btn-volt btn-sm"
                      onClick={() => bumpGoal(goal, 1)}
                    >
                      +1 {goal.unit}
                    </button>
                    <button
                      type="button"
                      className="btn-secondary btn-sm"
                      onClick={() => bumpGoal(goal, 5)}
                    >
                      +5
                    </button>
                  </div>

                  <div className="module-actions">
                    <button
                      type="button"
                      className="btn-secondary btn-sm"
                      onClick={() => openEditDrawer(goal)}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className="btn-ghost-danger"
                      onClick={() => handleDelete(goal._id)}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <SlideDrawer
        open={drawerOpen}
        title={editingId ? 'Edit Goal' : 'New Fitness Goal'}
        onClose={() => setDrawerOpen(false)}
      >
        <form className="module-form" onSubmit={handleSubmit}>
          <label className="field">
            <span className="field-label">Goal Title</span>
            <input
              type="text"
              className="field-input"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g. Bench Press 100 kg"
              required
            />
          </label>

          <div className="form-row">
            <label className="field">
              <span className="field-label">Category</span>
              <select
                className="field-select"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
              >
                {GOAL_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </label>

            <label className="field">
              <span className="field-label">Unit</span>
              <input
                type="text"
                className="field-input"
                value={form.unit}
                onChange={(e) => setForm({ ...form, unit: e.target.value })}
                placeholder="kg, km, sessions..."
              />
            </label>
          </div>

          <div className="form-row">
            <label className="field">
              <span className="field-label">Current Value</span>
              <input
                type="number"
                min="0"
                step="any"
                className="field-input"
                value={form.currentValue}
                onChange={(e) =>
                  setForm({ ...form, currentValue: e.target.value })
                }
              />
            </label>

            <label className="field">
              <span className="field-label">Target Value</span>
              <input
                type="number"
                min="1"
                step="any"
                className="field-input"
                value={form.targetValue}
                onChange={(e) =>
                  setForm({ ...form, targetValue: e.target.value })
                }
                required
              />
            </label>
          </div>

          <label className="field">
            <span className="field-label">Target Date (optional)</span>
            <input
              type="date"
              className="field-input"
              value={form.deadline}
              onChange={(e) => setForm({ ...form, deadline: e.target.value })}
            />
          </label>

          <button type="submit" className="btn-primary" disabled={saving}>
            {saving ? 'Saving...' : editingId ? 'Save Goal' : 'Create Goal'}
          </button>
        </form>
      </SlideDrawer>
    </div>
  );
}

export default FitnessGoals;
