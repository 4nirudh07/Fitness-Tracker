import mongoose from 'mongoose';

const exerciseLogSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    exerciseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Exercise' },
    exerciseName: { type: String, required: true, trim: true },
    muscleGroup: { type: String, trim: true, default: 'Full Body' },
    workoutId: { type: mongoose.Schema.Types.ObjectId, ref: 'Workout' },
    sets: { type: Number, min: 1, default: 3 },
    reps: { type: Number, min: 0, default: 10 },
    weightKg: { type: Number, min: 0, default: 0 },
    durationMinutes: { type: Number, min: 0, default: 0 },
    calories: { type: Number, min: 0, default: 0 },
    rpe: { type: Number, min: 1, max: 10 },
    notes: { type: String, trim: true, default: '' },
    performedAt: { type: Date, default: Date.now },
  },
  { timestamps: true },
);

const ExerciseLog = mongoose.model('ExerciseLog', exerciseLogSchema);

export default ExerciseLog;
