import { Router } from 'express';
import { requireAuth } from '../middleware/requireAuth.js';
import Workout from '../models/Workout.js';

const router = Router();

router.use(requireAuth);

router.get('/', async (req, res) => {
  try {
    const { status } = req.query;
    const filter = { userId: req.user.userId };
    if (status && status !== 'all') {
      filter.status = status;
    }

    const workouts = await Workout.find(filter)
      .populate('exercises')
      .sort({ date: -1, createdAt: -1 });
    return res.json(workouts);
  } catch (err) {
    return res.status(400).json({ message: err.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const workout = await Workout.findOne({
      _id: req.params.id,
      userId: req.user.userId,
    }).populate('exercises');
    if (!workout) {
      return res.status(404).json({ message: 'Workout not found' });
    }
    return res.json(workout);
  } catch (err) {
    return res.status(400).json({ message: err.message });
  }
});

router.post('/', async (req, res) => {
  try {
    const {
      title,
      focusArea = 'Full Body',
      durationMinutes = 45,
      status = 'planned',
      notes = '',
      exercises = [],
      date,
    } = req.body;

    if (!title || !title.trim()) {
      return res.status(400).json({ message: 'Workout title is required' });
    }

    const created = await Workout.create({
      userId: req.user.userId,
      title: title.trim(),
      focusArea,
      durationMinutes: Number(durationMinutes) || 45,
      status,
      notes,
      exercises,
      date: date || new Date(),
    });

    const populated = await created.populate('exercises');
    return res.status(201).json(populated);
  } catch (err) {
    return res.status(400).json({ message: err.message });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const allowedFields = [
      'title',
      'focusArea',
      'durationMinutes',
      'status',
      'notes',
      'exercises',
      'date',
    ];
    const updates = {};
    for (const key of allowedFields) {
      if (req.body[key] !== undefined) {
        updates[key] = req.body[key];
      }
    }

    const updatedWorkout = await Workout.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.userId },
      { $set: updates },
      { returnDocument: 'after', runValidators: true },
    ).populate('exercises');

    if (!updatedWorkout) {
      return res.status(404).json({ message: 'Workout not found' });
    }
    return res.json(updatedWorkout);
  } catch (err) {
    return res.status(400).json({ message: err.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const deletedWorkout = await Workout.findOneAndDelete({
      _id: req.params.id,
      userId: req.user.userId,
    });
    if (!deletedWorkout) {
      return res.status(404).json({ message: 'Workout not found' });
    }
    return res.json({ message: 'Deleted successfully', id: deletedWorkout._id });
  } catch (err) {
    return res.status(400).json({ message: err.message });
  }
});

export default router;
