import 'dotenv/config';
import cors from 'cors';
import express from 'express';
import mongoose from 'mongoose';
import analyticsRouter from './routes/analytics.js';
import authRouter from './routes/auth.js';
import exercisesRouter from './routes/exercises.js';
import goalsRouter from './routes/goals.js';
import logsRouter from './routes/logs.js';
import usersRouter from './routes/users.js';
import workoutsRouter from './routes/workouts.js';

const app = express();
const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI;

app.use(express.json());
app.use(cors());
app.use((req, _res, next) => {
  console.log('Received Request:', req.method, req.path);
  next();
});

app.get('/', (_req, res) => {
  res.json({
    text: 'Hello from the Fitness Tracker backend!',
  });
});

app.get('/api/health', (_req, res) => {
  res.json({
    application: 'Fitness Tracker',
    status: 'healthy',
  });
});

app.use('/api/auth', authRouter);
app.use('/api/users', usersRouter);
app.use('/api/exercises', exercisesRouter);
app.use('/api/workouts', workoutsRouter);
app.use('/api/goals', goalsRouter);
app.use('/api/logs', logsRouter);
app.use('/api/analytics', analyticsRouter);

if (!MONGODB_URI) {
  console.error('MongoDB Error: MONGODB_URI is not defined in .env');
  process.exit(1);
}

mongoose
  .connect(MONGODB_URI)
  .then(() => {
    console.log('MongoDB connected');

    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
    });
  })
  .catch((error) => {
    console.error('MongoDB Error:', error.message);
    process.exit(1);
  });
