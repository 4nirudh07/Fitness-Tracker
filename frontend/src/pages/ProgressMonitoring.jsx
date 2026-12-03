import { useCallback, useEffect, useMemo, useState } from 'react';
import slideRecovery from '../assets/slide-recovery.jpg';
import ModuleHero from '../components/ModuleHero.jsx';
import MuscleRadarChart from '../components/MuscleRadarChart.jsx';
import VolumeChart from '../components/VolumeChart.jsx';
import api, { getApiErrorMessage } from '../utils/api.js';

function ProgressMonitoring() {
  const [summary, setSummary] = useState(null);
  const [logs, setLogs] = useState([]);
  const [selectedExercise, setSelectedExercise] = useState('ALL');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const refreshData = useCallback(async () => {
    setError('');
    try {
      const [sumRes, logsRes] = await Promise.all([
        api.get('/api/analytics/summary'),
        api.get('/api/logs'),
      ]);
      setSummary(sumRes.data);
      setLogs(logsRes.data);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load progress analytics.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    Promise.all([api.get('/api/analytics/summary'), api.get('/api/logs')])
      .then(([sumRes, logsRes]) => {
        if (active) {
          setSummary(sumRes.data);
          setLogs(logsRes.data);
          setError('');
        }
      })
      .catch((err) => {
        if (active) {
          setError(
            getApiErrorMessage(err, 'Failed to load progress analytics.'),
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const trackedExercises = useMemo(() => {
    const names = new Set(logs.map((l) => l.exerciseName));
    return Array.from(names).sort();
  }, [logs]);

  const chartSeries = useMemo(() => {
    if (selectedExercise === 'ALL') {
      return summary?.dailyTrend || [];
    }
    return logs
      .filter((l) => l.exerciseName === selectedExercise)
      .slice()
      .reverse()
      .map((l) => ({
        date: new Date(l.performedAt).toISOString().slice(0, 10),
        weightKg: l.weightKg || 0,
        durationMinutes: l.durationMinutes || 0,
      }));
  }, [selectedExercise, summary, logs]);

  const personalRecords = summary?.personalRecords || [];
  const muscleDistribution = summary?.muscleDistribution || [];

  return (
    <div className="module-page">
      <ModuleHero
        image={slideRecovery}
        imagePosition="center 24%"
        kicker="05 / Performance Lab"
        title="Progress Monitoring"
        subtitle="Inspect per-lift load progression, muscle symmetry radar, and all-time PRs."
        actions={
          <button
            type="button"
            className="btn-hero-ghost"
            onClick={refreshData}
          >
            Refresh Metrics
          </button>
        }
      >
        <div className="studio-hero-strip">
          <p className="studio-hero-quote">
            &ldquo;Discipline is doing what you hate to do, but nonetheless
            doing it like you love it.&rdquo;
            <strong>&mdash; Mike Tyson</strong>
          </p>
          <span className="badge badge--volt mono">
            {personalRecords.length} PR LIFTS
          </span>
        </div>
      </ModuleHero>

      {error && <div className="banner-error">{error}</div>}

      {loading ? (
        <div className="empty-state">Loading progress analytics...</div>
      ) : (
        <div className="list-stack" style={{ gap: '18px' }}>
          {personalRecords.length > 0 && (
            <section className="cards-grid">
              {personalRecords.slice(0, 4).map((pr) => (
                <div key={pr.exerciseName} className="panel panel--dark">
                  <span className="hero-metric-label">
                    {pr.muscleGroup} PR
                  </span>
                  <h2
                    className="panel-title"
                    style={{ marginTop: '6px', color: '#ffffff' }}
                  >
                    {pr.exerciseName}
                  </h2>
                  <p
                    className="hero-metric-value"
                    style={{ fontSize: '30px', marginTop: '12px' }}
                  >
                    {pr.maxWeightKg} kg
                  </p>
                  <p
                    className="kpi-meta"
                    style={{ color: '#a1a1aa', marginTop: '6px' }}
                  >
                    Est. 1RM: {pr.bestOneRmKg} kg &middot; {pr.sessions} session
                    {pr.sessions === 1 ? '' : 's'}
                  </p>
                </div>
              ))}
            </section>
          )}

          <div className="two-col-grid">
            <section className="panel">
              <div className="panel-header">
                <h2 className="panel-title">
                  {selectedExercise === 'ALL'
                    ? 'Total Volume Curve'
                    : `${selectedExercise} Load Progression`}
                </h2>
                <select
                  className="field-select"
                  style={{ width: 'auto', minWidth: '175px' }}
                  value={selectedExercise}
                  onChange={(e) => setSelectedExercise(e.target.value)}
                >
                  <option value="ALL">All Exercises (Volume)</option>
                  {trackedExercises.map((name) => (
                    <option key={name} value={name}>
                      {name} (Load kg)
                    </option>
                  ))}
                </select>
              </div>

              {chartSeries.length ? (
                <VolumeChart
                  data={chartSeries}
                  valueKey={selectedExercise === 'ALL' ? 'volumeKg' : 'weightKg'}
                  unit="kg"
                  height={220}
                />
              ) : (
                <div className="empty-state">
                  Log exercise sessions in Exercise Tracking to plot your curve.
                </div>
              )}
            </section>

            <section className="panel panel--dark">
              <div className="panel-header">
                <h2 className="panel-title">Muscle Symmetry Radar</h2>
                <span className="badge badge--volt mono">Split Balance</span>
              </div>

              <MuscleRadarChart distribution={muscleDistribution} />

              {muscleDistribution.length > 0 && (
                <div className="atlas-quick-tags" style={{ marginTop: '12px' }}>
                  {muscleDistribution.map((item) => (
                    <span key={item.muscleGroup} className="atlas-chip">
                      {item.muscleGroup} <span>{item.percentage}%</span>
                    </span>
                  ))}
                </div>
              )}
            </section>
          </div>

          <section className="panel">
            <div className="panel-header">
              <h2 className="panel-title">All Personal Records</h2>
              <span className="badge badge--dark mono">
                {personalRecords.length} Lifts
              </span>
            </div>

            {personalRecords.length ? (
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Exercise</th>
                      <th>Muscle Group</th>
                      <th>Best Weight</th>
                      <th>Est. 1RM</th>
                      <th>Best Volume</th>
                      <th>Sessions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {personalRecords.map((pr) => (
                      <tr key={pr.exerciseName}>
                        <td>
                          <strong>{pr.exerciseName}</strong>
                        </td>
                        <td>
                          <span className="badge">{pr.muscleGroup}</span>
                        </td>
                        <td className="mono">{pr.maxWeightKg} kg</td>
                        <td className="mono">{pr.bestOneRmKg} kg</td>
                        <td className="mono">
                          {pr.bestVolumeKg.toLocaleString()} kg
                        </td>
                        <td className="mono">{pr.sessions}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="empty-state">No personal records logged yet.</div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}

export default ProgressMonitoring;
