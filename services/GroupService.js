const GroupDAO = require('../daos/GroupDAO');
const UserDAO = require('../daos/UserDAO');

/**
 * Service layer for group operations
 * Contains business logic separated from HTTP concerns
 */
class GroupService {
  constructor() {
    this.groupDAO = new GroupDAO();
    this.userDAO = new UserDAO();
  }

  /**
   * Create a new group
   * @param {Object} groupData - Group data
   * @param {string} creatorId - Creator user ID
   * @returns {Promise<Object>} Created group
   */
  async createGroup(groupData, creatorId) {
    const { name, members = [] } = groupData;

    if (!name) {
      throw new Error('Group name is required');
    }

    // Ensure creator is included in members
    const allMembers = [...new Set([creatorId, ...members])];

    // Validate that all members exist
    const existingUsers = await this.userDAO.findByIds(allMembers);
    if (existingUsers.length !== allMembers.length) {
      throw new Error('One or more members do not exist');
    }

    const group = await this.groupDAO.create({
      name,
      members: allMembers,
      createdBy: creatorId,
    });

    // Add group to each member's groups array
    for (const memberId of allMembers) {
      await this.userDAO.addGroup(memberId, group._id);
    }

    return await this.groupDAO.findById(group._id, 'members createdBy');
  }

  /**
   * Get group by ID
   * @param {string} groupId - Group ID
   * @param {string} userId - User ID (for authorization)
   * @returns {Promise<Object>} Group data
   */
  async getGroupById(groupId, userId) {
    const group = await this.groupDAO.findById(groupId, 'members createdBy expenses');
    
    if (!group) {
      throw new Error('Group not found');
    }

    // Check if user is a member
    const isMember = await this.groupDAO.isMember(groupId, userId);
    if (!isMember) {
      throw new Error('Access denied: You are not a member of this group');
    }

    return group;
  }

  /**
   * Get user's groups
   * @param {string} userId - User ID
   * @returns {Promise<Array>} Array of groups
   */
  async getUserGroups(userId) {
    return await this.groupDAO.findByMember(userId, 'members createdBy');
  }

  /**
   * Update group
   * @param {string} groupId - Group ID
   * @param {Object} updateData - Data to update
   * @param {string} userId - User ID (for authorization)
   * @returns {Promise<Object>} Updated group
   */
  async updateGroup(groupId, updateData, userId) {
    const group = await this.groupDAO.findById(groupId);
    
    if (!group) {
      throw new Error('Group not found');
    }

    // Check if user is the creator
    if (group.createdBy.toString() !== userId.toString()) {
      throw new Error('Access denied: Only group creator can update the group');
    }

    return await this.groupDAO.updateById(groupId, updateData);
  }

  /**
   * Add member to group
   * @param {string} groupId - Group ID
   * @param {string} newMemberId - New member ID
   * @param {string} userId - User ID (for authorization)
   * @returns {Promise<Object>} Updated group
   */
  async addMember(groupId, newMemberId, userId) {
    const group = await this.groupDAO.findById(groupId);
    
    if (!group) {
      throw new Error('Group not found');
    }

    // Check if user is the creator
    if (group.createdBy.toString() !== userId.toString()) {
      throw new Error('Access denied: Only group creator can add members');
    }

    // Check if new member exists
    const newMember = await this.userDAO.findById(newMemberId);
    if (!newMember) {
      throw new Error('User not found');
    }

    // Check if user is already a member
    const isAlreadyMember = await this.groupDAO.isMember(groupId, newMemberId);
    if (isAlreadyMember) {
      throw new Error('User is already a member of this group');
    }

    // Add member to group
    const updatedGroup = await this.groupDAO.addMember(groupId, newMemberId);
    
    // Add group to user's groups array
    await this.userDAO.addGroup(newMemberId, groupId);

    return updatedGroup;
  }

  /**
   * Remove member from group
   * @param {string} groupId - Group ID
   * @param {string} memberId - Member ID to remove
   * @param {string} userId - User ID (for authorization)
   * @returns {Promise<Object>} Updated group
   */
  async removeMember(groupId, memberId, userId) {
    const group = await this.groupDAO.findById(groupId);
    
    if (!group) {
      throw new Error('Group not found');
    }

    // Check if user is the creator
    if (group.createdBy.toString() !== userId.toString()) {
      throw new Error('Access denied: Only group creator can remove members');
    }

    // Check if trying to remove the creator
    if (group.createdBy.toString() === memberId.toString()) {
      throw new Error('Group creator cannot be removed from the group');
    }

    // Remove member from group
    const updatedGroup = await this.groupDAO.removeMember(groupId, memberId);
    
    // Remove group from user's groups array
    await this.userDAO.removeGroup(memberId, groupId);

    return updatedGroup;
  }

  /**
   * Delete group
   * @param {string} groupId - Group ID
   * @param {string} userId - User ID (for authorization)
   * @returns {Promise<Object>} Deleted group
   */
  async deleteGroup(groupId, userId) {
    const group = await this.groupDAO.findById(groupId);
    
    if (!group) {
      throw new Error('Group not found');
    }

    // Check if user is the creator
    if (group.createdBy.toString() !== userId.toString()) {
      throw new Error('Access denied: Only group creator can delete the group');
    }

    // Remove group from all members' groups array
    for (const memberId of group.members) {
      await this.userDAO.removeGroup(memberId, groupId);
    }

    return await this.groupDAO.deleteById(groupId);
  }

  /**
   * Check if user is member of group
   * @param {string} groupId - Group ID
   * @param {string} userId - User ID
   * @returns {Promise<boolean>} True if user is member
   */
  async isUserMember(groupId, userId) {
    return await this.groupDAO.isMember(groupId, userId);
  }

  /**
   * Get group members
   * @param {string} groupId - Group ID
   * @param {string} userId - User ID (for authorization)
   * @returns {Promise<Array>} Array of members
   */
  async getGroupMembers(groupId, userId) {
    const group = await this.getGroupById(groupId, userId);
    return await this.userDAO.findByIds(group.members, 'username name email');
  }

  /**
   * Get group statistics
   * @param {string} groupId - Group ID
   * @param {string} userId - User ID (for authorization)
   * @returns {Promise<Object>} Group statistics
   */
  async getGroupStats(groupId, userId) {
    const group = await this.getGroupById(groupId, userId);
    
    return {
      memberCount: group.members.length,
      expenseCount: group.expenses.length,
      createdBy: group.createdBy,
      createdAt: group.createdAt
    };
  }
}

module.exports = GroupService;
