const Expense = require('../models/Expense');

class ExpenseDao {
  /**
   * Find expense by ID
   * @param {string} id - Expense ID
   * @returns {Promise<Object>} Expense object
   */
  async findById(id) {
    return await Expense.findById(id)
      .populate('paidBy', 'name username email')
      .populate('splits.user', 'name username email')
      .populate('group', 'name');
  }

  /**
   * Find expenses by group ID
   * @param {string} groupId - Group ID
   * @returns {Promise<Array>} Array of expenses
   */
  async findByGroupId(groupId) {
    return await Expense.find({ group: groupId })
      .populate('paidBy', 'name username email')
      .populate('splits.user', 'name username email')
      .populate('group', 'name')
      .sort({ createdAt: -1 });
  }

  /**
   * Find expenses by user ID
   * @param {string} userId - User ID
   * @returns {Promise<Array>} Array of expenses
   */
  async findByUserId(userId) {
    return await Expense.find({
      $or: [
        { paidBy: userId },
        { 'splits.user': userId }
      ]
    })
      .populate('paidBy', 'name username email')
      .populate('splits.user', 'name username email')
      .populate('group', 'name')
      .sort({ createdAt: -1 });
  }

  /**
   * Create new expense
   * @param {Object} expenseData - Expense data
   * @returns {Promise<Object>} Created expense
   */
  async create(expenseData) {
    return await Expense.create(expenseData);
  }

  /**
   * Update expense by ID
   * @param {string} id - Expense ID
   * @param {Object} updateData - Data to update
   * @returns {Promise<Object>} Updated expense
   */
  async updateById(id, updateData) {
    return await Expense.findByIdAndUpdate(id, updateData, { new: true })
      .populate('paidBy', 'name username email')
      .populate('splits.user', 'name username email')
      .populate('group', 'name');
  }

  /**
   * Delete expense by ID
   * @param {string} id - Expense ID
   * @returns {Promise<Object>} Deleted expense
   */
  async deleteById(id) {
    return await Expense.findByIdAndDelete(id);
  }

  /**
   * Get total expenses for a group
   * @param {string} groupId - Group ID
   * @returns {Promise<number>} Total amount
   */
  async getTotalByGroupId(groupId) {
    const result = await Expense.aggregate([
      { $match: { group: groupId } },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);
    return result.length > 0 ? result[0].total : 0;
  }
}

module.exports = new ExpenseDao();
