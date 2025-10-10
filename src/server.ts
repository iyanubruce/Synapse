import app from './app';
import http from 'http';
import env from './config/env';
import connectDB from './config/database'; // Your MongoDB connector

const PORT = env.application.port;
const server = http.createServer(app);

const startServer = async () => {
  try {
    // 🔑 Connect to DB first
    await connectDB();

    // Then start server
    server.listen(PORT, () => {
      console.log(`🚀 Levi Aggregator API running on port ${PORT}`);
      console.log(`📡 Environment: ${env.application.nodeEnv}`);
    });
  } catch (err) {
    console.error('💀 Fatal: Failed to start server due to DB error');
    process.exit(1);
  }
};

// Handle server errors (EADDRINUSE, EACCES, etc.)
server.on('error', (error: NodeJS.ErrnoException) => {
  if (error.syscall !== 'listen') throw error;

  const bind = typeof PORT === 'string' ? `Pipe ${PORT}` : `Port ${PORT}`;
  switch (error.code) {
    case 'EACCES':
      console.error(`${bind} requires elevated privileges`);
      process.exit(1);
    case 'EADDRINUSE':
      console.error(`${bind} is already in use`);
      process.exit(1);
    default:
      throw error;
  }
});

// Graceful shutdown (optional but recommended for prod)
process.on('SIGTERM', () => {
  server.close(() => {
    console.log('🔌 Server closed');
    process.exit(0);
  });
});

startServer();
