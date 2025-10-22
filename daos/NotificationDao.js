const Notification = require('../models/Notification');

class NotificationDao {
  /**
   * Find notification by ID
   * @param {string} id - Notification ID
   * @returns {Promise<Object>} Notification object
   */
  async findById(id) {
    return await Notification.findById(id)
      .populate('user', 'name username email')
      .populate('relatedUser', 'name username email')
      .populate('group', 'name');
  }

  /**
   * Find notifications by user ID
   * @param {string} userId - User ID
   * @param {Object} options - Query options
   * @returns {Promise<Array>} Array of notifications
   */
  async findByUserId(userId, options = {}) {
    const { limit = 50, skip = 0, unreadOnly = false } = options;
    const query = { user: userId };
    
    if (unreadOnly) {
      query.read = false;
    }

    return await Notification.find(query)
      .populate('user', 'name username email')
      .populate('relatedUser', 'name username email')
      .populate('group', 'name')
      .sort({ createdAt: -1 })
      .limit(limit)
      .skip(skip);
  }

  /**
   * Create new notification
   * @param {Object} notificationData - Notification data
   * @returns {Promise<Object>} Created notification
   */
  async create(notificationData) {
    return await Notification.create(notificationData);
  }

  /**
   * Update notification by ID
   * @param {string} id - Notification ID
   * @param {Object} updateData - Data to update
   * @returns {Promise<Object>} Updated notification
   */
  async updateById(id, updateData) {
    return await Notification.findByIdAndUpdate(id, updateData, { new: true })
      .populate('user', 'name username email')
      .populate('relatedUser', 'name username email')
      .populate('group', 'name');
  }

  /**
   * Mark notification as read
   * @param {string} id - Notification ID
   * @returns {Promise<Object>} Updated notification
   */
  async markAsRead(id) {
    return await Notification.findByIdAndUpdate(id, { read: true }, { new: true });
  }

  /**
   * Mark all notifications as read for user
   * @param {string} userId - User ID
   * @returns {Promise<Object>} Update result
   */
  async markAllAsRead(userId) {
    return await Notification.updateMany({ user: userId }, { read: true });
  }

  /**
   * Delete notification by ID
   * @param {string} id - Notification ID
   * @returns {Promise<Object>} Deleted notification
   */
  async deleteById(id) {
    return await Notification.findByIdAndDelete(id);
  }

  /**
   * Get unread count for user
   * @param {string} userId - User ID
   * @returns {Promise<number>} Unread count
   */
  async getUnreadCount(userId) {
    return await Notification.countDocuments({ user: userId, read: false });
  }
}

module.exports = new NotificationDao();
