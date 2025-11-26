const User = require('../models/User');

/**
 * Data Access Object for User operations
 * Encapsulates all database operations for User model
 */
class UserDAO {
  /**
   * Create a new user
   * @param {Object} userData - User data object
   * @returns {Promise<Object>} Created user
   */
  async create(userData) {
    try {
      const user = new User(userData);
      return await user.save();
    } catch (error) {
      throw new Error(`Failed to create user: ${error.message}`);
    }
  }

  /**
   * Find user by ID
   * @param {string} userId - User ID
   * @param {string} selectFields - Fields to select (optional)
   * @returns {Promise<Object|null>} User object or null
   */
  async findById(userId, selectFields = null) {
    try {
      const query = User.findById(userId);
      if (selectFields) {
        query.select(selectFields);
      }
      return await query.exec();
    } catch (error) {
      throw new Error(`Failed to find user by ID: ${error.message}`);
    }
  }

  /**
   * Find user by email
   * @param {string} email - User email
   * @param {string} selectFields - Fields to select (optional)
   * @returns {Promise<Object|null>} User object or null
   */
  async findByEmail(email, selectFields = null) {
    try {
      const query = User.findOne({ email });
      if (selectFields) {
        query.select(selectFields);
      }
      return await query.exec();
    } catch (error) {
      throw new Error(`Failed to find user by email: ${error.message}`);
    }
  }

  /**
   * Find user by username
   * @param {string} username - Username
   * @param {string} selectFields - Fields to select (optional)
   * @returns {Promise<Object|null>} User object or null
   */
  async findByUsername(username, selectFields = null) {
    try {
      const query = User.findOne({ username });
      if (selectFields) {
        query.select(selectFields);
      }
      return await query.exec();
    } catch (error) {
      throw new Error(`Failed to find user by username: ${error.message}`);
    }
  }

  /**
   * Update user by ID
   * @param {string} userId - User ID
   * @param {Object} updateData - Data to update
   * @returns {Promise<Object|null>} Updated user or null
   */
  async updateById(userId, updateData) {
    try {
      return await User.findByIdAndUpdate(
        userId,
        updateData,
        { new: true, runValidators: true }
      ).exec();
    } catch (error) {
      throw new Error(`Failed to update user: ${error.message}`);
    }
  }

  /**
   * Delete user by ID
   * @param {string} userId - User ID
   * @returns {Promise<Object|null>} Deleted user or null
   */
  async deleteById(userId) {
    try {
      return await User.findByIdAndDelete(userId).exec();
    } catch (error) {
      throw new Error(`Failed to delete user: ${error.message}`);
    }
  }

  /**
   * Check if user exists by email
   * @param {string} email - User email
   * @returns {Promise<boolean>} True if user exists
   */
  async existsByEmail(email) {
    try {
      const count = await User.countDocuments({ email });
      return count > 0;
    } catch (error) {
      throw new Error(`Failed to check user existence by email: ${error.message}`);
    }
  }

  /**
   * Check if user exists by username
   * @param {string} username - Username
   * @returns {Promise<boolean>} True if user exists
   */
  async existsByUsername(username) {
    try {
      const count = await User.countDocuments({ username });
      return count > 0;
    } catch (error) {
      throw new Error(`Failed to check user existence by username: ${error.message}`);
    }
  }

  /**
   * Find users by IDs
   * @param {Array} userIds - Array of user IDs
   * @param {string} selectFields - Fields to select (optional)
   * @returns {Promise<Array>} Array of user objects
   */
  async findByIds(userIds, selectFields = null) {
    try {
      const query = User.find({ _id: { $in: userIds } });
      if (selectFields) {
        query.select(selectFields);
      }
      return await query.exec();
    } catch (error) {
      throw new Error(`Failed to find users by IDs: ${error.message}`);
    }
  }

  /**
   * Add group to user's groups array
   * @param {string} userId - User ID
   * @param {string} groupId - Group ID
   * @returns {Promise<Object|null>} Updated user or null
   */
  async addGroup(userId, groupId) {
    try {
      return await User.findByIdAndUpdate(
        userId,
        { $addToSet: { groups: groupId } },
        { new: true }
      ).exec();
    } catch (error) {
      throw new Error(`Failed to add group to user: ${error.message}`);
    }
  }

  /**
   * Remove group from user's groups array
   * @param {string} userId - User ID
   * @param {string} groupId - Group ID
   * @returns {Promise<Object|null>} Updated user or null
   */
  async removeGroup(userId, groupId) {
    try {
      return await User.findByIdAndUpdate(
        userId,
        { $pull: { groups: groupId } },
        { new: true }
      ).exec();
    } catch (error) {
      throw new Error(`Failed to remove group from user: ${error.message}`);
    }
  }
}

module.exports = UserDAO;
