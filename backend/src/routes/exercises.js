import { Router } from 'express';
import { requireAuth } from '../middleware/requireAuth.js';
import Exercise from '../models/Exercise.js';

const router = Router();

const DEFAULT_EXERCISES = [
  {
    name: 'Barbell Bench Press',
    muscleGroup: 'Chest',
    category: 'Strength',
    equipment: 'Barbell',
    difficulty: 'Intermediate',
    description: 'Compound horizontal push targeting pectorals, anterior delts, and triceps.',
    isDefault: true,
  },
  {
    name: 'Back Squat',
    muscleGroup: 'Legs',
    category: 'Strength',
    equipment: 'Barbell',
    difficulty: 'Intermediate',
    description: 'Foundational lower-body compound lift for quads, glutes, and core stability.',
    isDefault: true,
  },
  {
    name: 'Conventional Deadlift',
    muscleGroup: 'Back',
    category: 'Strength',
    equipment: 'Barbell',
    difficulty: 'Advanced',
    description: 'Full posterior-chain pull building hamstrings, glutes, traps, and lower back.',
    isDefault: true,
  },
  {
    name: 'Pull-Ups',
    muscleGroup: 'Back',
    category: 'Hypertrophy',
    equipment: 'Bodyweight',
    difficulty: 'Intermediate',
    description: 'Vertical bodyweight pull emphasizing lats, upper back, and biceps.',
    isDefault: true,
  },
  {
    name: 'Overhead Press',
    muscleGroup: 'Shoulders',
    category: 'Strength',
    equipment: 'Barbell',
    difficulty: 'Intermediate',
    description: 'Strict vertical press developing deltoids, triceps, and trunk bracing.',
    isDefault: true,
  },
  {
    name: 'Dumbbell Romanian Deadlift',
    muscleGroup: 'Legs',
    category: 'Hypertrophy',
    equipment: 'Dumbbell',
    difficulty: 'Beginner',
    description: 'Hip-hinge movement isolating hamstrings and glutes with controlled tempo.',
    isDefault: true,
  },
  {
    name: 'Incline Dumbbell Curl',
    muscleGroup: 'Arms',
    category: 'Hypertrophy',
    equipment: 'Dumbbell',
    difficulty: 'Beginner',
    description: 'Long-head biceps curl performed on an incline bench for full stretch.',
    isDefault: true,
  },
  {
    name: 'Hanging Leg Raise',
    muscleGroup: 'Core',
    category: 'Strength',
    equipment: 'Bodyweight',
    difficulty: 'Intermediate',
    description: 'Controlled lower-abdominal and hip-flexor raise from a dead hang.',
    isDefault: true,
  },
  {
    name: 'Battle Rope Intervals',
    muscleGroup: 'Full Body',
    category: 'Cardio',
    equipment: 'Conditioning',
    difficulty: 'Beginner',
    description: 'High-output alternating wave intervals for anaerobic conditioning and grip.',
    isDefault: true,
  },
  {
    name: 'Tempo Running',
    muscleGroup: 'Cardio',
    category: 'Cardio',
    equipment: 'Bodyweight',
    difficulty: 'Intermediate',
    description: 'Sustained lactate-threshold pace run to elevate aerobic capacity.',
    isDefault: true,
  },
];

/**
 * Populates starter exercises on first read if the collection is empty.
 */
async function ensureSeedExercises() {
  const count = await Exercise.countDocuments();
  if (count === 0) {
    await Exercise.insertMany(DEFAULT_EXERCISES);
  }
}

router.use(requireAuth);

router.get('/', async (req, res) => {
  try {
    await ensureSeedExercises();
    const { search = '', muscleGroup = '', category = '' } = req.query;
    const filter = {};

    if (muscleGroup && muscleGroup !== 'All') {
      filter.muscleGroup = muscleGroup;
    }
    if (category && category !== 'All') {
      filter.category = category;
    }
    if (search.trim()) {
      filter.name = { $regex: search.trim(), $options: 'i' };
    }

    const exercises = await Exercise.find(filter).sort({ name: 1 });
    return res.json(exercises);
  } catch (err) {
    return res.status(400).json({ message: err.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const exercise = await Exercise.findById(req.params.id);
    if (!exercise) {
      return res.status(404).json({ message: 'Exercise not found' });
    }
    return res.json(exercise);
  } catch (err) {
    return res.status(400).json({ message: err.message });
  }
});

router.post('/', async (req, res) => {
  try {
    const {
      name,
      muscleGroup = 'Full Body',
      category = 'Strength',
      equipment = 'Bodyweight',
      difficulty = 'Intermediate',
      description = '',
    } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({ message: 'Exercise name is required' });
    }

    const exercise = await Exercise.create({
      userId: req.user.userId,
      name: name.trim(),
      muscleGroup,
      category,
      equipment,
      difficulty,
      description,
      isDefault: false,
    });
    return res.status(201).json(exercise);
  } catch (err) {
    return res.status(400).json({ message: err.message });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const { name, muscleGroup, category, equipment, difficulty, description } =
      req.body;
    const updatedExercise = await Exercise.findByIdAndUpdate(
      req.params.id,
      {
        $set: { name, muscleGroup, category, equipment, difficulty, description },
      },
      { returnDocument: 'after', runValidators: true },
    );
    if (!updatedExercise) {
      return res.status(404).json({ message: 'Exercise not found' });
    }
    return res.json(updatedExercise);
  } catch (err) {
    return res.status(400).json({ message: err.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const deletedExercise = await Exercise.findByIdAndDelete(req.params.id);
    if (!deletedExercise) {
      return res.status(404).json({ message: 'Exercise not found' });
    }
    return res.json({ message: 'Deleted successfully', id: deletedExercise._id });
  } catch (err) {
    return res.status(400).json({ message: err.message });
  }
});

export default router;
