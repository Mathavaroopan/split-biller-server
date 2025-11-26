const bcrypt = require('bcryptjs');
const UserDAO = require('../daos/UserDAO');
const { generateToken } = require('../utils/generateToken');

/**
 * Service layer for authentication operations
 * Contains business logic separated from HTTP concerns
 */
class AuthService {
  constructor() {
    this.userDAO = new UserDAO();
  }

  /**
   * Register a new user
   * @param {Object} userData - User registration data
   * @returns {Promise<Object>} User data with token
   */
  async registerUser(userData) {
    const { name, username, email, phone, password } = userData;

    // Validate required fields
    if (!name || !username || !email || !phone || !password) {
      throw new Error('Please provide all required fields');
    }

    // Validate username format
    if (!/^[a-zA-Z0-9_]+$/.test(username)) {
      throw new Error('Username can only contain letters, numbers, and underscores');
    }

    // Check if user already exists by email
    const userExists = await this.userDAO.existsByEmail(email);
    if (userExists) {
      throw new Error('User already exists');
    }

    // Check if username already exists
    const usernameExists = await this.userDAO.existsByUsername(username);
    if (usernameExists) {
      throw new Error('Username is already taken');
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    // Create user
    const user = await this.userDAO.create({
      username,
      name,
      email,
      phone,
      passwordHash,
    });

    if (!user) {
      throw new Error('Invalid user data');
    }

    return {
      _id: user._id,
      username: user.username,
      name: user.name,
      email: user.email,
      phone: user.phone,
      token: generateToken(user._id),
    };
  }

  /**
   * Authenticate user login
   * @param {string} email - User email
   * @param {string} password - User password
   * @returns {Promise<Object>} User data with token
   */
  async loginUser(email, password) {
    if (!email || !password) {
      throw new Error('Please provide email and password');
    }

    // Find user by email
    const user = await this.userDAO.findByEmail(email);

    if (!user) {
      throw new Error('Invalid email or password');
    }

    // Check password
    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
    if (!isPasswordValid) {
      throw new Error('Invalid email or password');
    }

    return {
      _id: user._id,
      username: user.username,
      name: user.name,
      email: user.email,
      phone: user.phone,
      token: generateToken(user._id),
    };
  }

  /**
   * Get user profile
   * @param {string} userId - User ID
   * @returns {Promise<Object>} User profile data
   */
  async getUserProfile(userId) {
    const user = await this.userDAO.findById(userId, '-passwordHash');

    if (!user) {
      throw new Error('User not found');
    }

    return user;
  }

  /**
   * Update user profile
   * @param {string} userId - User ID
   * @param {Object} updateData - Data to update
   * @returns {Promise<Object>} Updated user data with token
   */
  async updateUserProfile(userId, updateData) {
    const { username, name, email, phone, password } = updateData;

    // Find the user
    const user = await this.userDAO.findById(userId);
    if (!user) {
      throw new Error('User not found');
    }

    const updateFields = {};

    // Update username if provided
    if (username) {
      if (!/^[a-zA-Z0-9_]+$/.test(username)) {
        throw new Error('Username can only contain letters, numbers, and underscores');
      }

      // Check if username is already taken by another user
      const existingUser = await this.userDAO.findByUsername(username);
      if (existingUser && existingUser._id.toString() !== userId.toString()) {
        throw new Error('Username is already taken');
      }
      updateFields.username = username;
    }

    // Update name if provided
    if (name) {
      updateFields.name = name;
    }

    // Update email if provided
    if (email) {
      // Check if email is already taken by another user
      const existingUser = await this.userDAO.findByEmail(email);
      if (existingUser && existingUser._id.toString() !== userId.toString()) {
        throw new Error('Email is already in use');
      }
      updateFields.email = email;
    }

    // Update phone if provided
    if (phone) {
      updateFields.phone = phone;
    }

    // Update password if provided
    if (password) {
      const salt = await bcrypt.genSalt(10);
      updateFields.passwordHash = await bcrypt.hash(password, salt);
    }

    // Update user
    const updatedUser = await this.userDAO.updateById(userId, updateFields);
    if (!updatedUser) {
      throw new Error('Failed to update user');
    }

    return {
      _id: updatedUser._id,
      username: updatedUser.username,
      name: updatedUser.name,
      email: updatedUser.email,
      phone: updatedUser.phone,
      token: generateToken(updatedUser._id),
    };
  }

  /**
   * Validate user credentials
   * @param {string} email - User email
   * @param {string} password - User password
   * @returns {Promise<Object>} User data if valid
   */
  async validateCredentials(email, password) {
    const user = await this.userDAO.findByEmail(email);
    
    if (!user) {
      return null;
    }

    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
    return isPasswordValid ? user : null;
  }

  /**
   * Check if email exists
   * @param {string} email - Email to check
   * @returns {Promise<boolean>} True if email exists
   */
  async emailExists(email) {
    return await this.userDAO.existsByEmail(email);
  }

  /**
   * Check if username exists
   * @param {string} username - Username to check
   * @returns {Promise<boolean>} True if username exists
   */
  async usernameExists(username) {
    return await this.userDAO.existsByUsername(username);
  }
}

module.exports = AuthService;
