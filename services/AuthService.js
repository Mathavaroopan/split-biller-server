const bcrypt = require('bcryptjs');
const userDao = require('../daos/UserDao');
const { generateToken } = require('../utils/generateToken');
const eventBus = require('../events/bus');

class AuthService {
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

    // Check if user already exists
    const userExists = await userDao.existsByEmail(email);
    if (userExists) {
      throw new Error('User already exists');
    }
    
    // Validate username format
    if (!/^[a-zA-Z0-9_]+$/.test(username)) {
      throw new Error('Username can only contain letters, numbers, and underscores');
    }
    
    // Check if username already exists
    const usernameExists = await userDao.existsByUsername(username);
    if (usernameExists) {
      throw new Error('Username is already taken');
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    // Create user
    const user = await userDao.create({
      username,
      name,
      email,
      phone,
      passwordHash,
    });

    if (!user) {
      throw new Error('Invalid user data');
    }

    const result = {
      _id: user._id,
      username: user.username,
      name: user.name,
      email: user.email,
      phone: user.phone,
      token: generateToken(user._id),
    };

    // Emit user registered event
    eventBus.emitEvent('user.registered', { user: result });

    return result;
  }

  /**
   * Authenticate user and get token
   * @param {string} email - User email
   * @param {string} password - User password
   * @returns {Promise<Object>} User data with token
   */
  async loginUser(email, password) {
    if (!email || !password) {
      throw new Error('Please provide email and password');
    }

    // Find user by email
    const user = await userDao.findByEmail(email);

    // Check if user exists and password is correct
    if (user && (await bcrypt.compare(password, user.passwordHash))) {
      return {
        _id: user._id,
        username: user.username,
        name: user.name,
        email: user.email,
        phone: user.phone,
        token: generateToken(user._id),
      };
    } else {
      throw new Error('Invalid email or password');
    }
  }

  /**
   * Get user profile
   * @param {string} userId - User ID
   * @returns {Promise<Object>} User profile
   */
  async getUserProfile(userId) {
    const user = await userDao.findById(userId);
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
    const user = await userDao.findByEmail(await userDao.findById(userId).then(u => u.email));
    if (!user) {
      throw new Error('User not found');
    }
    
    // Update fields
    if (username) {
      // Validate username format
      if (!/^[a-zA-Z0-9_]+$/.test(username)) {
        throw new Error('Username can only contain letters, numbers, and underscores');
      }
      
      // Check if username is already taken by another user
      const existingUser = await userDao.findByUsername(username);
      if (existingUser && existingUser._id.toString() !== userId.toString()) {
        throw new Error('Username is already taken');
      }
      user.username = username;
    }
    
    if (name) user.name = name;
    
    if (email) {
      // Check if email is already taken by another user
      const existingUser = await userDao.findByEmail(email);
      if (existingUser && existingUser._id.toString() !== userId.toString()) {
        throw new Error('Email is already in use');
      }
      user.email = email;
    }
    if (phone) user.phone = phone;
    
    // Update password if provided
    if (password) {
      const salt = await bcrypt.genSalt(10);
      user.passwordHash = await bcrypt.hash(password, salt);
    }
    
    // Save the updated user
    const updatedUser = await userDao.save(user);
    
    const result = {
      _id: updatedUser._id,
      username: updatedUser.username,
      name: updatedUser.name,
      email: updatedUser.email,
      phone: updatedUser.phone,
      token: generateToken(updatedUser._id),
    };

    // Emit user updated event
    eventBus.emitEvent('user.updated', { user: result, changes: Object.keys(updateData) });

    return result;
  }
}

module.exports = new AuthService();
