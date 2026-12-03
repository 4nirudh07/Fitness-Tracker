import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import slideGoggins from '../assets/slide-goggins.jpg';
import ModuleHero from '../components/ModuleHero.jsx';
import MuscleMapSvg from '../components/MuscleMapSvg.jsx';
import SlideDrawer from '../components/SlideDrawer.jsx';
import api, { getApiErrorMessage } from '../utils/api.js';

const MUSCLE_GROUPS = [
  'All',
  'Chest',
  'Back',
  'Legs',
  'Shoulders',
  'Arms',
  'Core',
  'Cardio',
  'Full Body',
];

const CATEGORIES = ['All', 'Strength', 'Hypertrophy', 'Cardio', 'Mobility'];

const DIFFICULTY_LEVEL = {
  Beginner: 1,
  Intermediate: 2,
  Advanced: 3,
};

const EMPTY_FORM = {
  name: '',
  muscleGroup: 'Chest',
  category: 'Strength',
  equipment: 'Barbell',
  difficulty: 'Intermediate',
  description: '',
};

function ExerciseLibrary() {
  const navigate = useNavigate();
  const [exercises, setExercises] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [muscleFilter, setMuscleFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);

  const loadExercises = useCallback(async () => {
    try {
      const { data } = await api.get('/api/exercises');
      setExercises(data);
      setError('');
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load exercise library.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    api
      .get('/api/exercises')
      .then(({ data }) => {
        if (active) {
          setExercises(data);
          setError('');
        }
      })
      .catch((err) => {
        if (active) {
          setError(getApiErrorMessage(err, 'Failed to load exercise library.'));
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const muscleCounts = useMemo(() => {
    const counts = { All: exercises.length };
    for (const item of exercises) {
      counts[item.muscleGroup] = (counts[item.muscleGroup] || 0) + 1;
    }
    return counts;
  }, [exercises]);

  const filteredExercises = useMemo(() => {
    const query = search.trim().toLowerCase();
    return exercises.filter((item) => {
      const matchesMuscle =
        muscleFilter === 'All' || item.muscleGroup === muscleFilter;
      const matchesCategory =
        categoryFilter === 'All' || item.category === categoryFilter;
      const matchesQuery =
        !query ||
        item.name.toLowerCase().includes(query) ||
        item.equipment?.toLowerCase().includes(query);
      return matchesMuscle && matchesCategory && matchesQuery;
    });
  }, [exercises, search, muscleFilter, categoryFilter]);

  const openCreateDrawer = () => {
    setForm(EMPTY_FORM);
    setEditingId(null);
    setDrawerOpen(true);
  };

  const openEditDrawer = (exercise) => {
    setEditingId(exercise._id);
    setForm({
      name: exercise.name || '',
      muscleGroup: exercise.muscleGroup || 'Chest',
      category: exercise.category || 'Strength',
      equipment: exercise.equipment || 'Bodyweight',
      difficulty: exercise.difficulty || 'Intermediate',
      description: exercise.description || '',
    });
    setDrawerOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      if (editingId) {
        await api.put(`/api/exercises/${editingId}`, form);
      } else {
        await api.post('/api/exercises', form);
      }
      setDrawerOpen(false);
      setEditingId(null);
      setForm(EMPTY_FORM);
      await loadExercises();
    } catch (err) {
      setError(getApiErrorMessage(err, 'Unable to save exercise.'));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    setError('');
    try {
      await api.delete(`/api/exercises/${id}`);
      setExercises((prev) => prev.filter((item) => item._id !== id));
    } catch (err) {
      setError(getApiErrorMessage(err, 'Unable to delete exercise.'));
    }
  };

  return (
    <div className="module-page">
      <ModuleHero
        image={slideGoggins}
        imagePosition="center 22%"
        kicker="02 / Movement Atlas"
        title="Exercise Library"
        subtitle="Click any muscle zone on the anatomical map to filter movements, or jump straight into logging a set."
        actions={
          <button type="button" className="btn-volt" onClick={openCreateDrawer}>
            + New Exercise
          </button>
        }
      >
        <div className="studio-hero-strip">
          <p className="studio-hero-quote">
            &ldquo;You are in danger of living a life so comfortable and soft,
            that you will die without ever realizing your true potential.&rdquo;
            <strong>&mdash; David Goggins</strong>
          </p>
          <span className="badge badge--volt mono">
            {filteredExercises.length} MOVEMENTS
          </span>
        </div>
      </ModuleHero>

      {error && <div className="banner-error">{error}</div>}

      <div className="library-shell">
        <MuscleMapSvg
          selected={muscleFilter}
          counts={muscleCounts}
          onSelect={setMuscleFilter}
        />

        <section>
          <div className="filter-bar">
            <input
              type="search"
              className="field-input search-input"
              placeholder="Search movement or equipment..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

            <select
              className="field-select"
              style={{ width: 'auto', minWidth: '165px' }}
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  Category: {cat}
                </option>
              ))}
            </select>
          </div>

          {loading ? (
            <div className="empty-state">Loading exercise library...</div>
          ) : filteredExercises.length === 0 ? (
            <div className="empty-state">
              No movements match your filters. Try clearing search or add a
              custom exercise.
            </div>
          ) : (
            <div className="cards-grid">
              {filteredExercises.map((exercise) => {
                const level = DIFFICULTY_LEVEL[exercise.difficulty] || 2;
                return (
                  <article key={exercise._id} className="item-card">
                    <div>
                      <div className="item-card-top">
                        <h3 className="item-card-title">{exercise.name}</h3>
                        <span className="badge badge--dark">
                          {exercise.muscleGroup}
                        </span>
                      </div>

                      <div
                        className="item-card-meta"
                        style={{ marginTop: '8px' }}
                      >
                        <span className="badge">{exercise.category}</span>
                        <span className="badge">{exercise.equipment}</span>
                        <span
                          className="difficulty-dots"
                          title={`Difficulty: ${exercise.difficulty}`}
                        >
                          {[1, 2, 3].map((dot) => (
                            <span
                              key={dot}
                              className={`diff-dot ${
                                dot <= level ? 'filled' : ''
                              }`}
                            />
                          ))}
                        </span>
                      </div>

                      {exercise.description && (
                        <p className="item-card-desc">{exercise.description}</p>
                      )}
                    </div>

                    <div className="item-card-actions">
                      <button
                        type="button"
                        className="btn-volt btn-sm"
                        onClick={() =>
                          navigate('/exercise-tracking', {
                            state: { prefillExercise: exercise },
                          })
                        }
                      >
                        Log Set &rarr;
                      </button>

                      <div className="module-actions">
                        <button
                          type="button"
                          className="btn-secondary btn-sm"
                          onClick={() => openEditDrawer(exercise)}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className="btn-ghost-danger"
                          onClick={() => handleDelete(exercise._id)}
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
        </section>
      </div>

      <SlideDrawer
        open={drawerOpen}
        title={editingId ? 'Edit Exercise' : 'New Exercise'}
        onClose={() => setDrawerOpen(false)}
      >
        <form className="module-form" onSubmit={handleSubmit}>
          <label className="field">
            <span className="field-label">Exercise Name</span>
            <input
              type="text"
              className="field-input"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g. Bulgarian Split Squat"
              required
            />
          </label>

          <div className="form-row">
            <label className="field">
              <span className="field-label">Muscle Group</span>
              <select
                className="field-select"
                value={form.muscleGroup}
                onChange={(e) =>
                  setForm({ ...form, muscleGroup: e.target.value })
                }
              >
                {MUSCLE_GROUPS.filter((g) => g !== 'All').map((group) => (
                  <option key={group} value={group}>
                    {group}
                  </option>
                ))}
              </select>
            </label>

            <label className="field">
              <span className="field-label">Category</span>
              <select
                className="field-select"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
              >
                {CATEGORIES.filter((c) => c !== 'All').map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="form-row">
            <label className="field">
              <span className="field-label">Equipment</span>
              <input
                type="text"
                className="field-input"
                value={form.equipment}
                onChange={(e) =>
                  setForm({ ...form, equipment: e.target.value })
                }
              />
            </label>

            <label className="field">
              <span className="field-label">Difficulty</span>
              <select
                className="field-select"
                value={form.difficulty}
                onChange={(e) =>
                  setForm({ ...form, difficulty: e.target.value })
                }
              >
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
            </label>
          </div>

          <label className="field">
            <span className="field-label">Coaching Cues</span>
            <textarea
              className="field-textarea"
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
              placeholder="Form cues, tempo, or range of motion notes..."
            />
          </label>

          <button type="submit" className="btn-primary" disabled={saving}>
            {saving
              ? 'Saving...'
              : editingId
                ? 'Save Changes'
                : 'Add to Library'}
          </button>
        </form>
      </SlideDrawer>
    </div>
  );
}

export default ExerciseLibrary;
