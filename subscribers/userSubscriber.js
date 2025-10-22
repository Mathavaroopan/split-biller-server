const eventBus = require('../events/bus');
const notificationService = require('../services/NotificationService');

/**
 * Handle user registration events
 * @param {Object} payload - Event payload
 */
const handleUserRegistered = async (payload) => {
  try {
    const { user } = payload;
    
    // Create welcome notification
    await notificationService.createNotification({
      user: user._id,
      type: 'welcome',
      message: 'Welcome to Split-Biller! Start by creating a group or joining an existing one.',
    });

    console.log(`Welcome notification created for user: ${user._id}`);
  } catch (error) {
    console.error('Error handling user.registered event:', error);
    // Don't throw - events should be resilient
  }
};

/**
 * Handle user profile update events
 * @param {Object} payload - Event payload
 */
const handleUserUpdated = async (payload) => {
  try {
    const { user, changes } = payload;
    
    // Log profile changes for audit
    console.log(`User profile updated: ${user._id}`, { changes });
    
    // Could create notification for significant changes
    if (changes.includes('email')) {
      await notificationService.createNotification({
        user: user._id,
        type: 'profile_change',
        message: 'Your email address has been updated.',
      });
    }
  } catch (error) {
    console.error('Error handling user.updated event:', error);
  }
};

// Subscribe to events
eventBus.subscribe('user.registered', handleUserRegistered);
eventBus.subscribe('user.updated', handleUserUpdated);

console.log('User subscriber initialized');
