const Group = require('../models/Group');

class GroupDao {
  /**
   * Find group by ID
   * @param {string} id - Group ID
   * @returns {Promise<Object>} Group object
   */
  async findById(id) {
    return await Group.findById(id).populate('members', 'name username email').populate('createdBy', 'name username email');
  }

  /**
   * Find groups by user ID
   * @param {string} userId - User ID
   * @returns {Promise<Array>} Array of groups
   */
  async findByUserId(userId) {
    return await Group.find({ members: userId }).populate('members', 'name username email').populate('createdBy', 'name username email');
  }

  /**
   * Create new group
   * @param {Object} groupData - Group data
   * @returns {Promise<Object>} Created group
   */
  async create(groupData) {
    return await Group.create(groupData);
  }

  /**
   * Update group by ID
   * @param {string} id - Group ID
   * @param {Object} updateData - Data to update
   * @returns {Promise<Object>} Updated group
   */
  async updateById(id, updateData) {
    return await Group.findByIdAndUpdate(id, updateData, { new: true }).populate('members', 'name username email').populate('createdBy', 'name username email');
  }

  /**
   * Add member to group
   * @param {string} groupId - Group ID
   * @param {string} userId - User ID
   * @returns {Promise<Object>} Updated group
   */
  async addMember(groupId, userId) {
    return await Group.findByIdAndUpdate(
      groupId,
      { $addToSet: { members: userId } },
      { new: true }
    ).populate('members', 'name username email').populate('createdBy', 'name username email');
  }

  /**
   * Remove member from group
   * @param {string} groupId - Group ID
   * @param {string} userId - User ID
   * @returns {Promise<Object>} Updated group
   */
  async removeMember(groupId, userId) {
    return await Group.findByIdAndUpdate(
      groupId,
      { $pull: { members: userId } },
      { new: true }
    ).populate('members', 'name username email').populate('createdBy', 'name username email');
  }

  /**
   * Delete group by ID
   * @param {string} id - Group ID
   * @returns {Promise<Object>} Deleted group
   */
  async deleteById(id) {
    return await Group.findByIdAndDelete(id);
  }
}

module.exports = new GroupDao();
