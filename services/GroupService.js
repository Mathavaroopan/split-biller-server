const groupDao = require('../daos/GroupDao');
const userDao = require('../daos/UserDao');

class GroupService {
  /**
   * Create a new group
   * @param {Object} groupData - Group data
   * @param {string} creatorId - Creator user ID
   * @returns {Promise<Object>} Created group
   */
  async createGroup(groupData, creatorId) {
    const { name, description } = groupData;

    if (!name) {
      throw new Error('Group name is required');
    }

    // Verify creator exists
    const creator = await userDao.findById(creatorId);
    if (!creator) {
      throw new Error('Creator not found');
    }

    const group = await groupDao.create({
      name,
      description,
      createdBy: creatorId,
      members: [creatorId]
    });

    return group;
  }

  /**
   * Get group by ID
   * @param {string} groupId - Group ID
   * @returns {Promise<Object>} Group object
   */
  async getGroupById(groupId) {
    const group = await groupDao.findById(groupId);
    if (!group) {
      throw new Error('Group not found');
    }
    return group;
  }

  /**
   * Get groups for user
   * @param {string} userId - User ID
   * @returns {Promise<Array>} Array of groups
   */
  async getUserGroups(userId) {
    return await groupDao.findByUserId(userId);
  }

  /**
   * Update group
   * @param {string} groupId - Group ID
   * @param {Object} updateData - Data to update
   * @returns {Promise<Object>} Updated group
   */
  async updateGroup(groupId, updateData) {
    const group = await groupDao.updateById(groupId, updateData);
    if (!group) {
      throw new Error('Group not found');
    }
    return group;
  }

  /**
   * Add member to group
   * @param {string} groupId - Group ID
   * @param {string} userId - User ID to add
   * @returns {Promise<Object>} Updated group
   */
  async addMember(groupId, userId) {
    // Verify user exists
    const user = await userDao.findById(userId);
    if (!user) {
      throw new Error('User not found');
    }

    const group = await groupDao.addMember(groupId, userId);
    if (!group) {
      throw new Error('Group not found');
    }
    return group;
  }

  /**
   * Remove member from group
   * @param {string} groupId - Group ID
   * @param {string} userId - User ID to remove
   * @returns {Promise<Object>} Updated group
   */
  async removeMember(groupId, userId) {
    const group = await groupDao.removeMember(groupId, userId);
    if (!group) {
      throw new Error('Group not found');
    }
    return group;
  }

  /**
   * Delete group
   * @param {string} groupId - Group ID
   * @returns {Promise<Object>} Deleted group
   */
  async deleteGroup(groupId) {
    const group = await groupDao.deleteById(groupId);
    if (!group) {
      throw new Error('Group not found');
    }
    return group;
  }
}

module.exports = new GroupService();
