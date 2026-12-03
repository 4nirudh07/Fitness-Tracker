import { Router } from 'express';
import { requireAuth } from '../middleware/requireAuth.js';
import ExerciseLog from '../models/ExerciseLog.js';
import Goal from '../models/Goal.js';
import Workout from '../models/Workout.js';

const router = Router();

router.use(requireAuth);

function formatDayKey(dateValue) {
  return new Date(dateValue).toISOString().slice(0, 10);
}

function calculateStreak(activeDaySet) {
  let streak = 0;
  const cursor = new Date();
  const todayKey = formatDayKey(cursor);

  if (!activeDaySet.has(todayKey)) {
    cursor.setUTCDate(cursor.getUTCDate() - 1);
  }

  while (activeDaySet.has(formatDayKey(cursor))) {
    streak += 1;
    cursor.setUTCDate(cursor.getUTCDate() - 1);
  }

  return streak;
}

router.get('/summary', async (req, res) => {
  try {
    const userId = req.user.userId;

    const [workouts, logs, goals] = await Promise.all([
      Workout.find({ userId }).populate('exercises').sort({ date: -1 }),
      ExerciseLog.find({ userId }).sort({ performedAt: -1 }),
      Goal.find({ userId }).sort({ createdAt: -1 }),
    ]);

    const completedWorkouts = workouts.filter((w) => w.status === 'completed');
    const plannedWorkouts = workouts.filter((w) => w.status === 'planned');

    let totalVolumeKg = 0;
    let totalDurationMinutes = 0;
    let totalCalories = 0;

    const prMap = new Map();
    const muscleMap = new Map();
    const dailyMap = new Map();
    const activeDaySet = new Set();

    for (const workout of completedWorkouts) {
      activeDaySet.add(formatDayKey(workout.date));
    }

    for (const log of logs) {
      const volume = (log.sets || 0) * (log.reps || 0) * (log.weightKg || 0);
      const estOneRm =
        log.weightKg > 0 && log.reps > 0
          ? Math.round(log.weightKg * (1 + log.reps / 30))
          : 0;

      totalVolumeKg += volume;
      totalDurationMinutes += log.durationMinutes || 0;
      totalCalories += log.calories || 0;

      const existingPr = prMap.get(log.exerciseName) || {
        exerciseName: log.exerciseName,
        muscleGroup: log.muscleGroup || 'Full Body',
        maxWeightKg: 0,
        bestVolumeKg: 0,
        bestOneRmKg: 0,
        sessions: 0,
        lastPerformedAt: log.performedAt,
      };
      existingPr.maxWeightKg = Math.max(existingPr.maxWeightKg, log.weightKg || 0);
      existingPr.bestVolumeKg = Math.max(existingPr.bestVolumeKg, volume);
      existingPr.bestOneRmKg = Math.max(existingPr.bestOneRmKg, estOneRm);
      existingPr.sessions += 1;
      prMap.set(log.exerciseName, existingPr);

      const muscle = log.muscleGroup || 'Full Body';
      muscleMap.set(muscle, (muscleMap.get(muscle) || 0) + 1);

      const dayKey = formatDayKey(log.performedAt);
      activeDaySet.add(dayKey);

      const dayEntry = dailyMap.get(dayKey) || {
        date: dayKey,
        volumeKg: 0,
        durationMinutes: 0,
        calories: 0,
        entries: 0,
      };
      dayEntry.volumeKg += volume;
      dayEntry.durationMinutes += log.durationMinutes || 0;
      dayEntry.calories += log.calories || 0;
      dayEntry.entries += 1;
      dailyMap.set(dayKey, dayEntry);
    }

    const activityDays = [];
    for (let offset = 13; offset >= 0; offset -= 1) {
      const d = new Date();
      d.setUTCDate(d.getUTCDate() - offset);
      const key = formatDayKey(d);
      const logged = dailyMap.get(key);
      activityDays.push({
        date: key,
        active: activeDaySet.has(key),
        entries: logged?.entries || 0,
        volumeKg: logged?.volumeKg || 0,
      });
    }

    const completedGoals = goals.filter((g) => g.status === 'completed').length;
    const avgGoalCompletion =
      goals.length === 0
        ? 0
        : Math.round(
            goals.reduce(
              (sum, g) =>
                sum + Math.min(100, Math.round((g.currentValue / g.targetValue) * 100)),
              0,
            ) / goals.length,
          );

    const dailyTrend = Array.from(dailyMap.values())
      .sort((a, b) => a.date.localeCompare(b.date))
      .slice(-12);

    const personalRecords = Array.from(prMap.values()).sort(
      (a, b) => b.maxWeightKg - a.maxWeightKg || b.sessions - a.sessions,
    );

    const muscleDistribution = Array.from(muscleMap.entries())
      .map(([muscleGroup, count]) => ({
        muscleGroup,
        count,
        percentage: logs.length > 0 ? Math.round((count / logs.length) * 100) : 0,
      }))
      .sort((a, b) => b.count - a.count);

    return res.json({
      kpis: {
        totalWorkouts: workouts.length,
        completedWorkouts: completedWorkouts.length,
        totalLoggedSessions: logs.length,
        totalVolumeKg: Math.round(totalVolumeKg),
        totalDurationMinutes: Math.round(totalDurationMinutes),
        totalCalories: Math.round(totalCalories),
        totalGoals: goals.length,
        completedGoals,
        avgGoalCompletion,
        streakDays: calculateStreak(activeDaySet),
      },
      activityDays,
      recentLogs: logs.slice(0, 5),
      upcomingWorkouts: plannedWorkouts.slice(0, 4),
      goalsOverview: goals.slice(0, 4),
      dailyTrend,
      personalRecords,
      muscleDistribution,
    });
  } catch {
    return res.status(500).json({ message: 'Failed to compute analytics summary' });
  }
});

export default router;
