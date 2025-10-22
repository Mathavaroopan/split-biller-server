const crypto = require('crypto');
const invitationDao = require('../daos/InvitationDao');
const groupDao = require('../daos/GroupDao');
const userDao = require('../daos/UserDao');
const eventBus = require('../events/bus');

class InvitationService {
  /**
   * Create invitation
   * @param {Object} invitationData - Invitation data
   * @param {string} inviterId - Inviter user ID
   * @returns {Promise<Object>} Created invitation
   */
  async createInvitation(invitationData, inviterId) {
    const { email, groupId, personalMessage } = invitationData;

    if (!email || !groupId) {
      throw new Error('Email and group ID are required');
    }

    // Verify group exists and user is a member
    const group = await groupDao.findById(groupId);
    if (!group) {
      throw new Error('Group not found');
    }

    const isMember = group.members.some(member => member._id.toString() === inviterId.toString());
    if (!isMember) {
      throw new Error('You are not a member of this group');
    }

    // Check if user is already a member
    const existingUser = await userDao.findByEmail(email);
    if (existingUser) {
      const isAlreadyMember = group.members.some(member => member._id.toString() === existingUser._id.toString());
      if (isAlreadyMember) {
        throw new Error('User is already a member of this group');
      }
    }

    // Generate unique token
    const token = crypto.randomBytes(32).toString('hex');

    const invitation = await invitationDao.create({
      email,
      group: groupId,
      invitedBy: inviterId,
      token,
      personalMessage
    });

    const invitation = await invitationDao.findByToken(token);

    // Emit invitation created event
    eventBus.emitEvent('invitation.created', { 
      invitation, 
      inviter: invitation.invitedBy, 
      group: invitation.group 
    });

    return invitation;
  }

  /**
   * Get invitation by token
   * @param {string} token - Invitation token
   * @returns {Promise<Object>} Invitation object
   */
  async getInvitationByToken(token) {
    const invitation = await invitationDao.findByToken(token);
    if (!invitation) {
      throw new Error('Invitation not found');
    }

    // Check if invitation is expired (48 hours)
    const expirationTime = new Date(invitation.createdAt.getTime() + 48 * 60 * 60 * 1000);
    if (new Date() > expirationTime) {
      throw new Error('Invitation has expired');
    }

    return invitation;
  }

  /**
   * Accept invitation
   * @param {string} token - Invitation token
   * @param {string} userId - User ID accepting invitation
   * @returns {Promise<Object>} Updated group
   */
  async acceptInvitation(token, userId) {
    const invitation = await this.getInvitationByToken(token);

    // Add user to group
    const group = await groupDao.addMember(invitation.group._id, userId);

    // Get user details
    const user = await userDao.findById(userId);

    // Emit invitation accepted event
    eventBus.emitEvent('invitation.accepted', { 
      invitation, 
      user, 
      group 
    });

    // Delete the invitation
    await invitationDao.deleteById(invitation._id);

    return group;
  }

  /**
   * Get invitations for group
   * @param {string} groupId - Group ID
   * @returns {Promise<Array>} Array of invitations
   */
  async getGroupInvitations(groupId) {
    return await invitationDao.findByGroupId(groupId);
  }

  /**
   * Get invitations by email
   * @param {string} email - Email address
   * @returns {Promise<Array>} Array of invitations
   */
  async getInvitationsByEmail(email) {
    return await invitationDao.findByEmail(email);
  }

  /**
   * Delete invitation
   * @param {string} invitationId - Invitation ID
   * @returns {Promise<Object>} Deleted invitation
   */
  async deleteInvitation(invitationId) {
    const invitation = await invitationDao.deleteById(invitationId);
    if (!invitation) {
      throw new Error('Invitation not found');
    }
    return invitation;
  }

  /**
   * Clean up expired invitations
   * @returns {Promise<Object>} Cleanup result
   */
  async cleanupExpiredInvitations() {
    return await invitationDao.deleteExpired();
  }
}

module.exports = new InvitationService();
