import express, { Application, Request, Response, NextFunction } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import postRoutes from './routes/postRoutes';
import commentRoutes from './routes/commentRoutes';
import { testConnection, createTables } from './config/database';

dotenv.config();

const app: Application = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use((req: Request, _res: Response, next: NextFunction) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

app.use('/api/post', postRoutes);
app.use('/api/post-comment', commentRoutes);

app.get('/api/health', (_req: Request, res: Response) => {
  res.status(200).json({ 
    status: 'OK', 
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

app.use((req: Request, res: Response) => {
  res.status(404).json({ 
    error: 'Route not found',
    path: req.path,
    method: req.method
  });
});

app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ 
    error: 'Internal Server Error',
    message: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

const gracefulShutdown = async () => {
  console.log('\n Menerima shutdown signal, menutup server...');
  
  server.close(() => {
    console.log('HTTP server ditutup');
  });
  
  setTimeout(() => {
    console.log('Process terminated');
    process.exit(0);
  }, 1000);
};

const server = app.listen(PORT, async () => {
  console.log(`\nServer is running on port ${PORT}`);
  console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`Base URL: http://localhost:${PORT}/api`);
  
  const isConnected = await testConnection();
  if (isConnected) {
    await createTables();
    console.log(`\nAPI Endpoints:`);
    console.log(`   GET    /api/post          - List all posts`);
    console.log(`   POST   /api/post          - Create new post`);
    console.log(`   GET    /api/post/:id      - Get post with comments`);
    console.log(`   PUT    /api/post/:id      - Update post`);
    console.log(`   DELETE /api/post/:id      - Delete post (soft delete)`);
    console.log(`   GET    /api/post-comment  - List comments (optional ?postId=)`);
    console.log(`   POST   /api/post-comment  - Create comment`);
    console.log(`   GET    /api/post-comment/:id - Get comment detail`);
    console.log(`   PUT    /api/post-comment/:id - Update comment`);
    console.log(`   DELETE /api/post-comment/:id - Delete comment (soft delete)`);
    console.log(`\nReady to accept requests!\n`);
  } else {
    console.error('Failed to connect to database. Exiting...');
    process.exit(1);
  }
});

process.on('SIGTERM', gracefulShutdown);
process.on('SIGINT', gracefulShutdown);

export default app;