import { Router } from 'express';
import { requireAuth } from '../middleware/requireAuth.js';
import Exercise from '../models/Exercise.js';
import ExerciseLog from '../models/ExerciseLog.js';

const router = Router();

router.use(requireAuth);

router.get('/', async (req, res) => {
  try {
    const { search = '' } = req.query;
    const filter = { userId: req.user.userId };
    if (search.trim()) {
      filter.exerciseName = { $regex: search.trim(), $options: 'i' };
    }

    const logs = await ExerciseLog.find(filter)
      .populate('workoutId', 'title')
      .sort({ performedAt: -1, createdAt: -1 });
    return res.json(logs);
  } catch (err) {
    return res.status(400).json({ message: err.message });
  }
});

router.post('/', async (req, res) => {
  try {
    const {
      exerciseId,
      exerciseName,
      muscleGroup,
      workoutId,
      sets = 3,
      reps = 10,
      weightKg = 0,
      durationMinutes = 0,
      calories = 0,
      rpe,
      notes = '',
      performedAt,
    } = req.body;

    let resolvedName = exerciseName?.trim() || '';
    let resolvedMuscleGroup = muscleGroup?.trim() || 'Full Body';

    if (exerciseId) {
      const exercise = await Exercise.findById(exerciseId);
      if (exercise) {
        resolvedName = resolvedName || exercise.name;
        resolvedMuscleGroup = exercise.muscleGroup || resolvedMuscleGroup;
      }
    }

    if (!resolvedName) {
      return res.status(400).json({ message: 'Exercise name is required' });
    }

    const log = await ExerciseLog.create({
      userId: req.user.userId,
      exerciseId: exerciseId || undefined,
      exerciseName: resolvedName,
      muscleGroup: resolvedMuscleGroup,
      workoutId: workoutId || undefined,
      sets: Number(sets) || 1,
      reps: Number(reps) || 0,
      weightKg: Number(weightKg) || 0,
      durationMinutes: Number(durationMinutes) || 0,
      calories: Number(calories) || 0,
      rpe: rpe ? Number(rpe) : undefined,
      notes,
      performedAt: performedAt || new Date(),
    });

    const populated = await log.populate('workoutId', 'title');
    return res.status(201).json(populated);
  } catch (err) {
    return res.status(400).json({ message: err.message });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const allowedFields = [
      'sets',
      'reps',
      'weightKg',
      'durationMinutes',
      'calories',
      'rpe',
      'notes',
      'performedAt',
    ];
    const updates = {};
    for (const key of allowedFields) {
      if (req.body[key] !== undefined) {
        updates[key] = req.body[key];
      }
    }

    const updatedLog = await ExerciseLog.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.userId },
      { $set: updates },
      { returnDocument: 'after', runValidators: true },
    ).populate('workoutId', 'title');

    if (!updatedLog) {
      return res.status(404).json({ message: 'Exercise log not found' });
    }
    return res.json(updatedLog);
  } catch (err) {
    return res.status(400).json({ message: err.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const deletedLog = await ExerciseLog.findOneAndDelete({
      _id: req.params.id,
      userId: req.user.userId,
    });
    if (!deletedLog) {
      return res.status(404).json({ message: 'Exercise log not found' });
    }
    return res.json({ message: 'Deleted successfully', id: deletedLog._id });
  } catch (err) {
    return res.status(400).json({ message: err.message });
  }
});

export default router;
