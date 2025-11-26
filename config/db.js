const mongoose = require('mongoose');

/**
 * Singleton Database Connection class
 * Ensures only one database connection instance exists
 */
class DatabaseConnection {
  constructor() {
    if (DatabaseConnection.instance) {
      return DatabaseConnection.instance;
    }
    
    this.connection = null;
    this.isConnected = false;
    DatabaseConnection.instance = this;
  }

  /**
   * Get the singleton instance
   * @returns {DatabaseConnection} Singleton instance
   */
  static getInstance() {
    if (!DatabaseConnection.instance) {
      DatabaseConnection.instance = new DatabaseConnection();
    }
    return DatabaseConnection.instance;
  }

  /**
   * Connect to MongoDB with lazy initialization
   * @returns {Promise<mongoose.Connection>} MongoDB connection
   */
  async connect() {
    if (this.isConnected && this.connection) {
      return this.connection;
    }

    try {
      if (!process.env.MONGO_URI) {
        throw new Error('MONGO_URI environment variable is not set');
      }


      this.connection = await mongoose.connect(process.env.MONGO_URI);
      this.isConnected = true;
      
      console.log(`MongoDB Connected: ${this.connection.connection.host}`);
      
      // Handle connection events
      this.connection.connection.on('error', (err) => {
        console.error('MongoDB connection error:', err);
        this.isConnected = false;
      });

      this.connection.connection.on('disconnected', () => {
        console.log('MongoDB disconnected');
        this.isConnected = false;
      });

      this.connection.connection.on('reconnected', () => {
        console.log('MongoDB reconnected');
        this.isConnected = true;
      });

      return this.connection;
    } catch (error) {
      console.error(`Database connection error: ${error.message}`);
      this.isConnected = false;
      throw error;
    }
  }

  /**
   * Get the current connection
   * @returns {mongoose.Connection|null} Current connection or null
   */
  getConnection() {
    return this.connection;
  }

  /**
   * Check if database is connected
   * @returns {boolean} Connection status
   */
  isDatabaseConnected() {
    return this.isConnected && this.connection && this.connection.connection.readyState === 1;
  }

  /**
   * Gracefully close the database connection
   * @returns {Promise<void>}
   */
  async disconnect() {
    if (this.connection) {
      try {
        await mongoose.connection.close();
        this.isConnected = false;
        this.connection = null;
        console.log('MongoDB connection closed');
      } catch (error) {
        console.error('Error closing database connection:', error);
        throw error;
      }
    }
  }

  /**
   * Cleanup method for graceful shutdown
   * @returns {Promise<void>}
   */
  async cleanup() {
    await this.disconnect();
  }
}

// Create singleton instance
const dbConnection = DatabaseConnection.getInstance();

// Legacy function for backward compatibility
const connectDB = async () => {
  try {
    await dbConnection.connect();
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
};

module.exports = {
  DatabaseConnection,
  dbConnection,
  connectDB
}; 