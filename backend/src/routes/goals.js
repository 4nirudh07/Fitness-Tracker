import { Router } from 'express';
import { requireAuth } from '../middleware/requireAuth.js';
import Goal from '../models/Goal.js';

const router = Router();

router.use(requireAuth);

function resolveStatus(currentValue, targetValue, requestedStatus) {
  if (Number(currentValue) >= Number(targetValue)) {
    return 'completed';
  }
  return requestedStatus === 'completed' ? 'completed' : 'active';
}

router.get('/', async (req, res) => {
  try {
    const goals = await Goal.find({ userId: req.user.userId }).sort({
      status: 1,
      createdAt: -1,
    });
    return res.json(goals);
  } catch (err) {
    return res.status(400).json({ message: err.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const goal = await Goal.findOne({
      _id: req.params.id,
      userId: req.user.userId,
    });
    if (!goal) {
      return res.status(404).json({ message: 'Goal not found' });
    }
    return res.json(goal);
  } catch (err) {
    return res.status(400).json({ message: err.message });
  }
});

router.post('/', async (req, res) => {
  try {
    const {
      title,
      category = 'Strength',
      targetValue,
      currentValue = 0,
      unit = 'kg',
      deadline,
    } = req.body;

    if (!title || !title.trim()) {
      return res.status(400).json({ message: 'Goal title is required' });
    }

    const numericTarget = Number(targetValue);
    const numericCurrent = Number(currentValue) || 0;
    if (!Number.isFinite(numericTarget) || numericTarget <= 0) {
      return res
        .status(400)
        .json({ message: 'Target value must be greater than 0' });
    }

    const goal = await Goal.create({
      userId: req.user.userId,
      title: title.trim(),
      category,
      targetValue: numericTarget,
      currentValue: numericCurrent,
      unit,
      deadline: deadline || undefined,
      status: resolveStatus(numericCurrent, numericTarget),
    });
    return res.status(201).json(goal);
  } catch (err) {
    return res.status(400).json({ message: err.message });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const existing = await Goal.findOne({
      _id: req.params.id,
      userId: req.user.userId,
    });
    if (!existing) {
      return res.status(404).json({ message: 'Goal not found' });
    }

    const nextTarget =
      req.body.targetValue !== undefined
        ? Number(req.body.targetValue)
        : existing.targetValue;
    const nextCurrent =
      req.body.currentValue !== undefined
        ? Number(req.body.currentValue)
        : existing.currentValue;

    const updates = {
      title: req.body.title !== undefined ? req.body.title : existing.title,
      category:
        req.body.category !== undefined ? req.body.category : existing.category,
      targetValue: nextTarget,
      currentValue: Math.max(0, nextCurrent),
      unit: req.body.unit !== undefined ? req.body.unit : existing.unit,
      deadline:
        req.body.deadline !== undefined ? req.body.deadline : existing.deadline,
      status: resolveStatus(nextCurrent, nextTarget, req.body.status),
    };

    const updatedGoal = await Goal.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.userId },
      { $set: updates },
      { returnDocument: 'after', runValidators: true },
    );
    return res.json(updatedGoal);
  } catch (err) {
    return res.status(400).json({ message: err.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const deletedGoal = await Goal.findOneAndDelete({
      _id: req.params.id,
      userId: req.user.userId,
    });
    if (!deletedGoal) {
      return res.status(404).json({ message: 'Goal not found' });
    }
    return res.json({ message: 'Deleted successfully', id: deletedGoal._id });
  } catch (err) {
    return res.status(400).json({ message: err.message });
  }
});

export default router;
