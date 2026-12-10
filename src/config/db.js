import mongoose from 'mongoose';

/**
 * Connect to MongoDB using the configured MONGODB_URI and DB_NAME.
 * Caches the connection promise across serverless invocations.
 */
export async function connectDB() {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error('MONGODB_URI is not defined in environment variables');
  }

  const dbName = process.env.DB_NAME || 'portfolio';

  if (!globalThis.__mongooseConnPromise) {
    globalThis.__mongooseConnPromise = mongoose
      .connect(uri, {
        dbName,
        serverSelectionTimeoutMS: 5000,
      })
      .then((conn) => {
        console.log(
          `MongoDB connected: ${conn.connection.host}/${conn.connection.name}`
        );
        return conn;
      })
      .catch((err) => {
        globalThis.__mongooseConnPromise = null;
        throw err;
      });
  }

  return globalThis.__mongooseConnPromise;
}
