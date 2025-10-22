const Invitation = require('../models/Invitation');

class InvitationDao {
  /**
   * Find invitation by token
   * @param {string} token - Invitation token
   * @returns {Promise<Object>} Invitation object
   */
  async findByToken(token) {
    return await Invitation.findOne({ token })
      .populate('group', 'name')
      .populate('invitedBy', 'name username email');
  }

  /**
   * Find invitations by group ID
   * @param {string} groupId - Group ID
   * @returns {Promise<Array>} Array of invitations
   */
  async findByGroupId(groupId) {
    return await Invitation.find({ group: groupId })
      .populate('group', 'name')
      .populate('invitedBy', 'name username email')
      .sort({ createdAt: -1 });
  }

  /**
   * Find invitations by email
   * @param {string} email - Email address
   * @returns {Promise<Array>} Array of invitations
   */
  async findByEmail(email) {
    return await Invitation.find({ email })
      .populate('group', 'name')
      .populate('invitedBy', 'name username email')
      .sort({ createdAt: -1 });
  }

  /**
   * Create new invitation
   * @param {Object} invitationData - Invitation data
   * @returns {Promise<Object>} Created invitation
   */
  async create(invitationData) {
    return await Invitation.create(invitationData);
  }

  /**
   * Update invitation by ID
   * @param {string} id - Invitation ID
   * @param {Object} updateData - Data to update
   * @returns {Promise<Object>} Updated invitation
   */
  async updateById(id, updateData) {
    return await Invitation.findByIdAndUpdate(id, updateData, { new: true })
      .populate('group', 'name')
      .populate('invitedBy', 'name username email');
  }

  /**
   * Delete invitation by ID
   * @param {string} id - Invitation ID
   * @returns {Promise<Object>} Deleted invitation
   */
  async deleteById(id) {
    return await Invitation.findByIdAndDelete(id);
  }

  /**
   * Delete expired invitations
   * @returns {Promise<Object>} Deletion result
   */
  async deleteExpired() {
    const expiredDate = new Date(Date.now() - 48 * 60 * 60 * 1000); // 48 hours ago
    return await Invitation.deleteMany({ createdAt: { $lt: expiredDate } });
  }
}

module.exports = new InvitationDao();
