const userDao = require('../daos/UserDao');

class UserService {
  /**
   * Get user by ID
   * @param {string} userId - User ID
   * @returns {Promise<Object>} User object
   */
  async getUserById(userId) {
    const user = await userDao.findById(userId);
    if (!user) {
      throw new Error('User not found');
    }
    return user;
  }

  /**
   * Get user by username
   * @param {string} username - Username
   * @returns {Promise<Object>} User object
   */
  async getUserByUsername(username) {
    const user = await userDao.findByUsername(username);
    if (!user) {
      throw new Error('User not found');
    }
    return user;
  }

  /**
   * Search users by username or name
   * @param {string} query - Search query
   * @returns {Promise<Array>} Array of users
   */
  async searchUsers(query) {
    // This would need to be implemented in UserDao if not already
    // For now, return empty array as placeholder
    return [];
  }

  /**
   * Get user statistics
   * @param {string} userId - User ID
   * @returns {Promise<Object>} User statistics
   */
  async getUserStats(userId) {
    // This would aggregate data from expenses, groups, etc.
    // For now, return basic stats
    return {
      totalGroups: 0,
      totalExpenses: 0,
      totalOwed: 0,
      totalOwing: 0
    };
  }
}

module.exports = new UserService();
