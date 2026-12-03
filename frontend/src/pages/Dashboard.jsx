import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import heroSprint from '../assets/login-hero.jpg';
import ModuleHero from '../components/ModuleHero.jsx';
import ProgressRing from '../components/ProgressRing.jsx';
import VolumeChart from '../components/VolumeChart.jsx';
import api, { getApiErrorMessage } from '../utils/api.js';

function getStoredUserName() {
  try {
    const raw = localStorage.getItem('user');
    return raw ? JSON.parse(raw)?.name || 'Athlete' : 'Athlete';
  } catch {
    return 'Athlete';
  }
}

function Dashboard() {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const userName = getStoredUserName();

  const fetchSummary = useCallback(async () => {
    const { data } = await api.get('/api/analytics/summary');
    return data;
  }, []);

  useEffect(() => {
    let active = true;
    fetchSummary()
      .then((data) => {
        if (active) {
          setSummary(data);
          setError('');
        }
      })
      .catch((err) => {
        if (active) {
          setError(getApiErrorMessage(err, 'Failed to load dashboard.'));
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [fetchSummary]);

  const handleCompleteWorkout = async (workoutId) => {
    setError('');
    try {
      await api.put(`/api/workouts/${workoutId}`, { status: 'completed' });
      const data = await fetchSummary();
      setSummary(data);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Unable to update workout.'));
    }
  };

  const kpis = summary?.kpis || {
    totalWorkouts: 0,
    completedWorkouts: 0,
    totalLoggedSessions: 0,
    totalVolumeKg: 0,
    totalDurationMinutes: 0,
    totalCalories: 0,
    totalGoals: 0,
    completedGoals: 0,
    avgGoalCompletion: 0,
    streakDays: 0,
  };

  const activityDays = summary?.activityDays || [];

  return (
    <div className="module-page">
      <ModuleHero
        image={heroSprint}
        imagePosition="center 28%"
        kicker="01 / Command Center"
        title={`Hey ${userName}, lock in.`}
        subtitle="Your training streak, lifted volume, and next sessions in one studio view."
        actions={
          <>
            <Link to="/exercise-tracking" className="btn-volt">
              + Log Set
            </Link>
            <Link to="/workout-management" className="btn-hero-ghost">
              Start Workout
            </Link>
            <Link to="/fitness-goals" className="btn-hero-ghost">
              + Goal
            </Link>
          </>
        }
      >
        <div className="studio-hero-strip">
          <p className="studio-hero-quote">
            &ldquo;Don&apos;t quit. Suffer now and live the rest of your life as
            a champion.&rdquo;
            <strong>&mdash; Muhammad Ali</strong>
          </p>
          <span className="badge badge--volt mono">
            {kpis.streakDays}D STREAK
          </span>
        </div>
      </ModuleHero>

      {error && <div className="banner-error">{error}</div>}

      <section className="bento-top">
        <div className="hero-metric-card">
          <div>
            <span className="hero-metric-label">Total Volume Lifted</span>
            <p className="hero-metric-value">
              {kpis.totalVolumeKg.toLocaleString()} kg
            </p>
          </div>

          <div className="hero-substats">
            <div>
              <span className="hero-substat-val">
                {kpis.totalLoggedSessions}
              </span>
              <span className="hero-substat-lbl">Logged Sets</span>
            </div>
            <div>
              <span className="hero-substat-val">
                {kpis.completedWorkouts}/{kpis.totalWorkouts}
              </span>
              <span className="hero-substat-lbl">Workouts Done</span>
            </div>
            <div>
              <span className="hero-substat-val">
                {kpis.totalDurationMinutes}m
              </span>
              <span className="hero-substat-lbl">Time Under Tension</span>
            </div>
            <div>
              <span className="hero-substat-val">
                {kpis.totalCalories.toLocaleString()}
              </span>
              <span className="hero-substat-lbl">kcal Logged</span>
            </div>
          </div>
        </div>

        <div className="panel heatmap-card">
          <div className="panel-header" style={{ marginBottom: 0 }}>
            <div>
              <h2 className="panel-title">14-Day Consistency</h2>
              <div className="streak-head" style={{ marginTop: '6px' }}>
                <span className="streak-num">{kpis.streakDays}</span>
                <span className="kpi-meta">
                  day{kpis.streakDays === 1 ? '' : 's'} active streak
                </span>
              </div>
            </div>
          </div>

          <div className="heatmap-grid" aria-label="14 day activity heatmap">
            {activityDays.map((day, idx) => (
              <div
                key={day.date}
                title={`${day.date}: ${day.entries} logged sets (${day.volumeKg} kg)`}
                className={`heatmap-cell ${day.active ? 'is-active' : ''} ${
                  idx === activityDays.length - 1 ? 'is-today' : ''
                }`}
              >
                {day.date.slice(8)}
              </div>
            ))}
          </div>
        </div>

        <div className="panel goal-ring-card">
          <ProgressRing
            percent={kpis.avgGoalCompletion}
            size={104}
            strokeWidth={9}
            progressColor="#09090b"
            label={`${kpis.avgGoalCompletion}%`}
            sublabel="Goals"
          />
          <div>
            <h2 className="panel-title">Goal Completion</h2>
            <p className="kpi-meta" style={{ marginTop: '4px' }}>
              {kpis.completedGoals} of {kpis.totalGoals} milestones hit
            </p>
          </div>
        </div>
      </section>

      {loading ? (
        <div className="empty-state">Loading training command center...</div>
      ) : (
        <div className="two-col-grid">
          <section className="panel">
            <div className="panel-header">
              <h2 className="panel-title">Volume Curve</h2>
              <Link to="/progress-monitoring" className="panel-link">
                Deep analytics &rarr;
              </Link>
            </div>
            {summary?.dailyTrend?.length ? (
              <VolumeChart
                data={summary.dailyTrend}
                valueKey="volumeKg"
                unit="kg"
                height={190}
              />
            ) : (
              <div className="empty-state">
                Log your first resistance sets to plot your volume curve.
              </div>
            )}
          </section>

          <section className="panel">
            <div className="panel-header">
              <h2 className="panel-title">Up Next</h2>
              <Link to="/workout-management" className="panel-link">
                Open planner &rarr;
              </Link>
            </div>
            {summary?.upcomingWorkouts?.length ? (
              <div className="list-stack">
                {summary.upcomingWorkouts.map((workout) => (
                  <div key={workout._id} className="list-row">
                    <div>
                      <p className="item-card-title">{workout.title}</p>
                      <p className="kpi-meta">
                        {workout.focusArea} &middot; {workout.durationMinutes}{' '}
                        min &middot;{' '}
                        {new Date(workout.date).toLocaleDateString()}
                      </p>
                    </div>
                    <button
                      type="button"
                      className="btn-primary btn-sm"
                      onClick={() => handleCompleteWorkout(workout._id)}
                    >
                      Complete
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="empty-state">
                No queued workouts. Build a split in Workout Management.
              </div>
            )}
          </section>

          <section className="panel">
            <div className="panel-header">
              <h2 className="panel-title">Recent Sets</h2>
              <Link to="/exercise-tracking" className="panel-link">
                Log new set &rarr;
              </Link>
            </div>
            {summary?.recentLogs?.length ? (
              <div className="list-stack">
                {summary.recentLogs.map((log) => (
                  <div key={log._id} className="list-row">
                    <div>
                      <p className="item-card-title">{log.exerciseName}</p>
                      <p className="kpi-meta">
                        {log.sets} &times; {log.reps} @ {log.weightKg} kg
                      </p>
                    </div>
                    <span className="badge badge--dark mono">
                      {(log.sets * log.reps * log.weightKg).toLocaleString()} kg
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="empty-state">
                No sets logged yet. Hit &ldquo;+ Log Set&rdquo; to begin.
              </div>
            )}
          </section>

          <section className="panel">
            <div className="panel-header">
              <h2 className="panel-title">Top Personal Records</h2>
              <Link to="/progress-monitoring" className="panel-link">
                All PRs &rarr;
              </Link>
            </div>
            {summary?.personalRecords?.length ? (
              <div className="list-stack">
                {summary.personalRecords.slice(0, 4).map((pr) => (
                  <div key={pr.exerciseName} className="list-row">
                    <div>
                      <p className="item-card-title">{pr.exerciseName}</p>
                      <p className="kpi-meta">
                        {pr.muscleGroup} &middot; {pr.sessions} session
                        {pr.sessions === 1 ? '' : 's'}
                      </p>
                    </div>
                    <div className="item-card-meta">
                      <span className="badge badge--volt mono">
                        {pr.maxWeightKg} kg max
                      </span>
                      {pr.bestOneRmKg > 0 && (
                        <span className="badge mono">
                          ~{pr.bestOneRmKg} kg 1RM
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="empty-state">
                Log weighted sets to unlock your personal record board.
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}

export default Dashboard;
