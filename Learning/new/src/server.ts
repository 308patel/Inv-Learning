import app from './app';
import { sequelize, ensureDatabaseExists } from './config/database';
// Import models to ensure they register and associations run
import './models';

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    // 1. Ensure the DB schema database target exists
    await ensureDatabaseExists();
    console.log('Database verification successful.');

    // 2. Authenticate and sync tables
    await sequelize.authenticate();
    console.log('Database connection established successfully.');

    // Run standard sync (force: false) to build missing tables
    await sequelize.sync({ force: false, alter: false });
    console.log('Database models synchronized.');

    // 3. Start Express server
    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

startServer();
