const Group = require('../models/Group');

/**
 * Data Access Object for Group operations
 * Encapsulates all database operations for Group model
 */
class GroupDAO {
  /**
   * Create a new group
   * @param {Object} groupData - Group data object
   * @returns {Promise<Object>} Created group
   */
  async create(groupData) {
    try {
      const group = new Group(groupData);
      return await group.save();
    } catch (error) {
      throw new Error(`Failed to create group: ${error.message}`);
    }
  }

  /**
   * Find group by ID
   * @param {string} groupId - Group ID
   * @param {string} populateFields - Fields to populate (optional)
   * @returns {Promise<Object|null>} Group object or null
   */
  async findById(groupId, populateFields = null) {
    try {
      const query = Group.findById(groupId);
      if (populateFields) {
        query.populate(populateFields);
      }
      return await query.exec();
    } catch (error) {
      throw new Error(`Failed to find group by ID: ${error.message}`);
    }
  }

  /**
   * Find groups by member ID
   * @param {string} userId - User ID
   * @param {string} populateFields - Fields to populate (optional)
   * @returns {Promise<Array>} Array of group objects
   */
  async findByMember(userId, populateFields = null) {
    try {
      const query = Group.find({ members: userId });
      if (populateFields) {
        query.populate(populateFields);
      }
      return await query.exec();
    } catch (error) {
      throw new Error(`Failed to find groups by member: ${error.message}`);
    }
  }

  /**
   * Update group by ID
   * @param {string} groupId - Group ID
   * @param {Object} updateData - Data to update
   * @returns {Promise<Object|null>} Updated group or null
   */
  async updateById(groupId, updateData) {
    try {
      return await Group.findByIdAndUpdate(
        groupId,
        updateData,
        { new: true, runValidators: true }
      ).exec();
    } catch (error) {
      throw new Error(`Failed to update group: ${error.message}`);
    }
  }

  /**
   * Delete group by ID
   * @param {string} groupId - Group ID
   * @returns {Promise<Object|null>} Deleted group or null
   */
  async deleteById(groupId) {
    try {
      return await Group.findByIdAndDelete(groupId).exec();
    } catch (error) {
      throw new Error(`Failed to delete group: ${error.message}`);
    }
  }

  /**
   * Add member to group
   * @param {string} groupId - Group ID
   * @param {string} userId - User ID
   * @returns {Promise<Object|null>} Updated group or null
   */
  async addMember(groupId, userId) {
    try {
      return await Group.findByIdAndUpdate(
        groupId,
        { $addToSet: { members: userId } },
        { new: true }
      ).exec();
    } catch (error) {
      throw new Error(`Failed to add member to group: ${error.message}`);
    }
  }

  /**
   * Remove member from group
   * @param {string} groupId - Group ID
   * @param {string} userId - User ID
   * @returns {Promise<Object|null>} Updated group or null
   */
  async removeMember(groupId, userId) {
    try {
      return await Group.findByIdAndUpdate(
        groupId,
        { $pull: { members: userId } },
        { new: true }
      ).exec();
    } catch (error) {
      throw new Error(`Failed to remove member from group: ${error.message}`);
    }
  }

  /**
   * Add expense to group
   * @param {string} groupId - Group ID
   * @param {string} expenseId - Expense ID
   * @returns {Promise<Object|null>} Updated group or null
   */
  async addExpense(groupId, expenseId) {
    try {
      return await Group.findByIdAndUpdate(
        groupId,
        { $addToSet: { expenses: expenseId } },
        { new: true }
      ).exec();
    } catch (error) {
      throw new Error(`Failed to add expense to group: ${error.message}`);
    }
  }

  /**
   * Remove expense from group
   * @param {string} groupId - Group ID
   * @param {string} expenseId - Expense ID
   * @returns {Promise<Object|null>} Updated group or null
   */
  async removeExpense(groupId, expenseId) {
    try {
      return await Group.findByIdAndUpdate(
        groupId,
        { $pull: { expenses: expenseId } },
        { new: true }
      ).exec();
    } catch (error) {
      throw new Error(`Failed to remove expense from group: ${error.message}`);
    }
  }

  /**
   * Check if user is member of group
   * @param {string} groupId - Group ID
   * @param {string} userId - User ID
   * @returns {Promise<boolean>} True if user is member
   */
  async isMember(groupId, userId) {
    try {
      const group = await Group.findById(groupId).select('members').exec();
      if (!group) return false;
      return group.members.some(memberId => memberId.toString() === userId.toString());
    } catch (error) {
      throw new Error(`Failed to check group membership: ${error.message}`);
    }
  }

  /**
   * Get all groups created by user
   * @param {string} userId - User ID
   * @param {string} populateFields - Fields to populate (optional)
   * @returns {Promise<Array>} Array of group objects
   */
  async findByCreator(userId, populateFields = null) {
    try {
      const query = Group.find({ createdBy: userId });
      if (populateFields) {
        query.populate(populateFields);
      }
      return await query.exec();
    } catch (error) {
      throw new Error(`Failed to find groups by creator: ${error.message}`);
    }
  }
}

module.exports = GroupDAO;
