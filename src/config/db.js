import mongoose from 'mongoose';

/**
 * Connect to MongoDB using the configured MONGODB_URI and DB_NAME.
 */
export async function connectDB() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error('MONGODB_URI is not defined in environment variables');
  }

  const dbName = process.env.DB_NAME || 'portfolio';
  const conn = await mongoose.connect(uri, { dbName });

  console.log(`MongoDB connected: ${conn.connection.host}/${conn.connection.name}`);
  return conn;
}
