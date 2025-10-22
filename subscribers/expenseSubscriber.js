const eventBus = require('../events/bus');
const notificationService = require('../services/NotificationService');

/**
 * Handle expense creation events
 * @param {Object} payload - Event payload
 */
const handleExpenseCreated = async (payload) => {
  try {
    const { expense, group } = payload;
    
    // Create notifications for all group members except the payer
    const notifications = [];
    
    for (const split of expense.splits) {
      if (split.user._id.toString() !== expense.paidBy._id.toString()) {
        notifications.push({
          user: split.user._id,
          type: 'expense_added',
          message: `${expense.paidBy.name} added an expense "${expense.description}" for $${expense.amount.toFixed(2)}. You owe $${split.share.toFixed(2)}.`,
          relatedUser: expense.paidBy._id,
          group: group._id
        });
      }
    }

    // Create all notifications
    for (const notification of notifications) {
      await notificationService.createNotification(notification);
    }

    console.log(`Expense notifications created for group: ${group._id}`);
  } catch (error) {
    console.error('Error handling expense.created event:', error);
  }
};

/**
 * Handle expense update events
 * @param {Object} payload - Event payload
 */
const handleExpenseUpdated = async (payload) => {
  try {
    const { expense, group, changes } = payload;
    
    // Create notification for significant changes
    if (changes.includes('amount') || changes.includes('splits')) {
      const notifications = [];
      
      for (const split of expense.splits) {
        if (split.user._id.toString() !== expense.paidBy._id.toString()) {
          notifications.push({
            user: split.user._id,
            type: 'expense_updated',
            message: `Expense "${expense.description}" has been updated. Your share is now $${split.share.toFixed(2)}.`,
            relatedUser: expense.paidBy._id,
            group: group._id
          });
        }
      }

      for (const notification of notifications) {
        await notificationService.createNotification(notification);
      }
    }

    console.log(`Expense update notifications created for group: ${group._id}`);
  } catch (error) {
    console.error('Error handling expense.updated event:', error);
  }
};

/**
 * Handle expense deletion events
 * @param {Object} payload - Event payload
 */
const handleExpenseDeleted = async (payload) => {
  try {
    const { expense, group } = payload;
    
    // Create notifications for all group members
    const notifications = [];
    
    for (const split of expense.splits) {
      if (split.user._id.toString() !== expense.paidBy._id.toString()) {
        notifications.push({
          user: split.user._id,
          type: 'expense_deleted',
          message: `Expense "${expense.description}" has been deleted.`,
          relatedUser: expense.paidBy._id,
          group: group._id
        });
      }
    }

    for (const notification of notifications) {
      await notificationService.createNotification(notification);
    }

    console.log(`Expense deletion notifications created for group: ${group._id}`);
  } catch (error) {
    console.error('Error handling expense.deleted event:', error);
  }
};

// Subscribe to events
eventBus.subscribe('expense.created', handleExpenseCreated);
eventBus.subscribe('expense.updated', handleExpenseUpdated);
eventBus.subscribe('expense.deleted', handleExpenseDeleted);

console.log('Expense subscriber initialized');
