const User = require('../models/User');

class UserDao {
  /**
   * Find user by ID
   * @param {string} id - User ID
   * @returns {Promise<Object>} User object
   */
  async findById(id) {
    return await User.findById(id).select('-passwordHash');
  }

  /**
   * Find user by email
   * @param {string} email - User email
   * @returns {Promise<Object>} User object
   */
  async findByEmail(email) {
    return await User.findOne({ email });
  }

  /**
   * Find user by username
   * @param {string} username - Username
   * @returns {Promise<Object>} User object
   */
  async findByUsername(username) {
    return await User.findOne({ username });
  }

  /**
   * Create new user
   * @param {Object} userData - User data
   * @returns {Promise<Object>} Created user
   */
  async create(userData) {
    return await User.create(userData);
  }

  /**
   * Update user by ID
   * @param {string} id - User ID
   * @param {Object} updateData - Data to update
   * @returns {Promise<Object>} Updated user
   */
  async updateById(id, updateData) {
    return await User.findByIdAndUpdate(id, updateData, { new: true }).select('-passwordHash');
  }

  /**
   * Save user (for password updates)
   * @param {Object} user - User object
   * @returns {Promise<Object>} Saved user
   */
  async save(user) {
    return await user.save();
  }

  /**
   * Check if user exists by email
   * @param {string} email - User email
   * @returns {Promise<boolean>} True if user exists
   */
  async existsByEmail(email) {
    const user = await User.findOne({ email });
    return !!user;
  }

  /**
   * Check if user exists by username
   * @param {string} username - Username
   * @returns {Promise<boolean>} True if user exists
   */
  async existsByUsername(username) {
    const user = await User.findOne({ username });
    return !!user;
  }
}

module.exports = new UserDao();
