import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import dotenv from 'dotenv';
import connectDB from './src/config/db.js';
import authRoutes from './src/routes/auth.js';
import userRoutes from './src/routes/users.js';
import eventRoutes from './src/routes/events.js';
import regRoutes from './src/routes/registrations.js';
import paymentRoutes from './src/routes/payments.js';
import resultRoutes from './src/routes/results.js';
import path from 'path';
import branchRoutes from "./src/routes/branch.js";
import coordinatorRoutes from "./src/routes/coordinator.js";
import participantRoutes from "./src/routes/participants.js";
import './jobs/reminderScheduler.js'; // starts the scheduler



dotenv.config();
const app = express();

// ✅ Setup Middleware
app.use(
  cors({
    origin: ["http://localhost:5173", "http://localhost:3000"], // frontend URLs
    methods: ["GET", "POST", "PUT", "DELETE"],
    credentials: true,
  })
);
app.use(express.json());
app.use(morgan('dev'));
app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')));
//  Test Route
app.get('/', (_req, res) => res.json({ ok: true, name: 'Eventure Backend' }));


//  API Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/events', eventRoutes);
app.use('/api/registrations', regRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/results', resultRoutes);
app.use("/api/branches", branchRoutes);
app.use("/api/newcoordinator", coordinatorRoutes);
app.use("/api/participants", participantRoutes);

// ✅ Start Server
const PORT = process.env.PORT || 5000;
connectDB()
  .then(() => {
    app.listen(PORT, () =>
      console.log(`Server running on http://localhost:${PORT}`)
    );
  })
  .catch((err) => {
    console.error('DB connection failed', err);
    process.exit(1);
  });
