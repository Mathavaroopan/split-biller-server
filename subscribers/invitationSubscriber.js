const eventBus = require('../events/bus');
const { sendInviteEmail } = require('../utils/emailService');
const notificationService = require('../services/NotificationService');

/**
 * Handle invitation creation events
 * @param {Object} payload - Event payload
 */
const handleInvitationCreated = async (payload) => {
  try {
    const { invitation, inviter, group } = payload;
    
    // Send invite email
    await sendInviteEmail(
      invitation.email,
      inviter.name,
      group.name,
      invitation.token,
      invitation.personalMessage
    );

    console.log(`Invite email sent to: ${invitation.email}`);
  } catch (error) {
    console.error('Error handling invitation.created event:', error);
    // Don't throw - email failures shouldn't break the flow
  }
};

/**
 * Handle invitation acceptance events
 * @param {Object} payload - Event payload
 */
const handleInvitationAccepted = async (payload) => {
  try {
    const { invitation, user, group } = payload;
    
    // Create notification for inviter
    await notificationService.createNotification({
      user: invitation.invitedBy,
      type: 'invitation_accepted',
      message: `${user.name} has joined the group "${group.name}".`,
      relatedUser: user._id,
      group: group._id
    });

    // Create notification for new member
    await notificationService.createNotification({
      user: user._id,
      type: 'group_joined',
      message: `You have joined the group "${group.name}".`,
      group: group._id
    });

    console.log(`Invitation accepted notifications created for: ${user._id}`);
  } catch (error) {
    console.error('Error handling invitation.accepted event:', error);
  }
};

// Subscribe to events
eventBus.subscribe('invitation.created', handleInvitationCreated);
eventBus.subscribe('invitation.accepted', handleInvitationAccepted);

console.log('Invitation subscriber initialized');
