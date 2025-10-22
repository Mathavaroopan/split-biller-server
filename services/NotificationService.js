const notificationDao = require('../daos/NotificationDao');

class NotificationService {
  /**
   * Create notification
   * @param {Object} notificationData - Notification data
   * @returns {Promise<Object>} Created notification
   */
  async createNotification(notificationData) {
    const { user, type, message, relatedUser, group } = notificationData;

    if (!user || !type || !message) {
      throw new Error('User, type, and message are required');
    }

    return await notificationDao.create({
      user,
      type,
      message,
      relatedUser,
      group,
      read: false
    });
  }

  /**
   * Get notification by ID
   * @param {string} notificationId - Notification ID
   * @returns {Promise<Object>} Notification object
   */
  async getNotificationById(notificationId) {
    const notification = await notificationDao.findById(notificationId);
    if (!notification) {
      throw new Error('Notification not found');
    }
    return notification;
  }

  /**
   * Get notifications for user
   * @param {string} userId - User ID
   * @param {Object} options - Query options
   * @returns {Promise<Array>} Array of notifications
   */
  async getUserNotifications(userId, options = {}) {
    return await notificationDao.findByUserId(userId, options);
  }

  /**
   * Mark notification as read
   * @param {string} notificationId - Notification ID
   * @returns {Promise<Object>} Updated notification
   */
  async markAsRead(notificationId) {
    const notification = await notificationDao.markAsRead(notificationId);
    if (!notification) {
      throw new Error('Notification not found');
    }
    return notification;
  }

  /**
   * Mark all notifications as read for user
   * @param {string} userId - User ID
   * @returns {Promise<Object>} Update result
   */
  async markAllAsRead(userId) {
    return await notificationDao.markAllAsRead(userId);
  }

  /**
   * Delete notification
   * @param {string} notificationId - Notification ID
   * @returns {Promise<Object>} Deleted notification
   */
  async deleteNotification(notificationId) {
    const notification = await notificationDao.deleteById(notificationId);
    if (!notification) {
      throw new Error('Notification not found');
    }
    return notification;
  }

  /**
   * Get unread count for user
   * @param {string} userId - User ID
   * @returns {Promise<number>} Unread count
   */
  async getUnreadCount(userId) {
    return await notificationDao.getUnreadCount(userId);
  }
}

module.exports = new NotificationService();
