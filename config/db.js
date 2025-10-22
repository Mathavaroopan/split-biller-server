const mongoose = require('mongoose');

class DatabaseConnection {
  constructor() {
    this.connection = null;
    this.isConnected = false;
  }

  async connect() {
    if (this.isConnected && this.connection) {
      console.log('Using existing database connection');
      return this.connection;
    }

    try {
      this.connection = await mongoose.connect(process.env.MONGO_URI);
      this.isConnected = true;
      console.log(`MongoDB Connected: ${this.connection.connection.host}`);
      return this.connection;
    } catch (error) {
      console.error(`Database connection error: ${error.message}`);
      this.isConnected = false;
      this.connection = null;
      throw error;
    }
  }

  async disconnect() {
    if (this.connection && this.isConnected) {
      await mongoose.disconnect();
      this.isConnected = false;
      this.connection = null;
      console.log('Database disconnected');
    }
  }

  getConnection() {
    if (!this.isConnected || !this.connection) {
      throw new Error('Database not connected. Call connect() first.');
    }
    return this.connection;
  }

  isConnectionActive() {
    return this.isConnected && this.connection;
  }
}

// Singleton instance
const dbConnection = new DatabaseConnection();

// Legacy function for backward compatibility
const connectDB = async () => {
  return await dbConnection.connect();
};

module.exports = { connectDB, dbConnection }; 