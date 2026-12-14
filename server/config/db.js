const mongoose = require('mongoose');

/**
 * Establishes a MongoDB connection using MONGODB_URI.
 * Supports both local MongoDB instances and MongoDB Atlas URIs.
 */
const connectDB = async () => {
  const mongoUri = process.env.MONGODB_URI;

  if (!mongoUri) {
    throw new Error('MONGODB_URI environment variable is not defined.');
  }

  const conn = await mongoose.connect(mongoUri);
  console.log(`MongoDB connected: ${conn.connection.host}`);
  return conn;
};

module.exports = connectDB;
