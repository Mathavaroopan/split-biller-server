const ExpenseDAO = require('../daos/ExpenseDAO');
const GroupDAO = require('../daos/GroupDAO');
const { calculateSplits } = require('../utils/expenseCalculator');

/**
 * Service layer for expense operations
 * Contains business logic separated from HTTP concerns
 */
class ExpenseService {
  constructor() {
    this.expenseDAO = new ExpenseDAO();
    this.groupDAO = new GroupDAO();
  }

  /**
   * Create a new expense
   * @param {Object} expenseData - Expense data
   * @param {string} userId - User ID (for authorization)
   * @returns {Promise<Object>} Created expense
   */
  async createExpense(expenseData, userId) {
    const { title, amount, groupId, splitType, splits, category, notes } = expenseData;

    // Validate required fields
    if (!title || !amount || !groupId || !splitType) {
      throw new Error('Please provide all required fields');
    }

    if (amount <= 0) {
      throw new Error('Expense amount must be greater than 0');
    }

    // Check if user is member of the group
    const isMember = await this.groupDAO.isMember(groupId, userId);
    if (!isMember) {
      throw new Error('Access denied: You are not a member of this group');
    }

    // Get group members for split calculation
    const group = await this.groupDAO.findById(groupId, 'members');
    if (!group) {
      throw new Error('Group not found');
    }

    // Calculate splits based on split type
    let calculatedSplits;
    if (splitType === 'equal') {
      calculatedSplits = calculateSplits(amount, splitType, group.members);
    } else {
      calculatedSplits = calculateSplits(amount, splitType, group.members, splits);
    }

    // Create expense
    const expense = await this.expenseDAO.create({
      title,
      amount,
      paidBy: userId,
      groupId,
      splitType,
      splits: calculatedSplits,
      category: category || 'general',
      notes
    });

    // Add expense to group
    await this.groupDAO.addExpense(groupId, expense._id);

    return await this.expenseDAO.findById(expense._id, 'paidBy splits.user');
  }

  /**
   * Get expense by ID
   * @param {string} expenseId - Expense ID
   * @param {string} userId - User ID (for authorization)
   * @returns {Promise<Object>} Expense data
   */
  async getExpenseById(expenseId, userId) {
    const expense = await this.expenseDAO.findById(expenseId, 'paidBy splits.user groupId');
    
    if (!expense) {
      throw new Error('Expense not found');
    }

    // Check if user is member of the group
    const isMember = await this.groupDAO.isMember(expense.groupId, userId);
    if (!isMember) {
      throw new Error('Access denied: You are not a member of this group');
    }

    return expense;
  }

  /**
   * Get expenses by group
   * @param {string} groupId - Group ID
   * @param {string} userId - User ID (for authorization)
   * @param {Object} options - Query options
   * @returns {Promise<Array>} Array of expenses
   */
  async getGroupExpenses(groupId, userId, options = {}) {
    // Check if user is member of the group
    const isMember = await this.groupDAO.isMember(groupId, userId);
    if (!isMember) {
      throw new Error('Access denied: You are not a member of this group');
    }

    const { page, limit, sort } = options;
    
    if (page && limit) {
      return await this.expenseDAO.findWithPagination(
        { groupId },
        { page, limit, sort },
        'paidBy splits.user'
      );
    }

    return await this.expenseDAO.findByGroupId(groupId, 'paidBy splits.user', sort);
  }

  /**
   * Get user's expenses
   * @param {string} userId - User ID
   * @param {Object} options - Query options
   * @returns {Promise<Array>} Array of expenses
   */
  async getUserExpenses(userId, options = {}) {
    const { page, limit, sort } = options;
    
    if (page && limit) {
      return await this.expenseDAO.findWithPagination(
        { paidBy: userId },
        { page, limit, sort },
        'groupId splits.user'
      );
    }

    return await this.expenseDAO.findByPaidBy(userId, 'groupId splits.user', sort);
  }

  /**
   * Get expenses where user is involved
   * @param {string} userId - User ID
   * @param {Object} options - Query options
   * @returns {Promise<Array>} Array of expenses
   */
  async getUserInvolvedExpenses(userId, options = {}) {
    const { page, limit, sort } = options;
    
    if (page && limit) {
      return await this.expenseDAO.findWithPagination(
        { 'splits.user': userId },
        { page, limit, sort },
        'paidBy groupId'
      );
    }

    return await this.expenseDAO.findByUserInvolved(userId, 'paidBy groupId', sort);
  }

  /**
   * Update expense
   * @param {string} expenseId - Expense ID
   * @param {Object} updateData - Data to update
   * @param {string} userId - User ID (for authorization)
   * @returns {Promise<Object>} Updated expense
   */
  async updateExpense(expenseId, updateData, userId) {
    const expense = await this.expenseDAO.findById(expenseId);
    
    if (!expense) {
      throw new Error('Expense not found');
    }

    // Check if user is the one who paid
    if (expense.paidBy.toString() !== userId.toString()) {
      throw new Error('Access denied: Only the person who paid can update this expense');
    }

    // If amount or splits are being updated, recalculate splits
    if (updateData.amount || updateData.splits || updateData.splitType) {
      const group = await this.groupDAO.findById(expense.groupId, 'members');
      const { amount, splitType, splits } = { ...expense, ...updateData };
      
      let calculatedSplits;
      if (splitType === 'equal') {
        calculatedSplits = calculateSplits(amount, splitType, group.members);
      } else {
        calculatedSplits = calculateSplits(amount, splitType, group.members, splits);
      }
      
      updateData.splits = calculatedSplits;
    }

    return await this.expenseDAO.updateById(expenseId, updateData);
  }

  /**
   * Delete expense
   * @param {string} expenseId - Expense ID
   * @param {string} userId - User ID (for authorization)
   * @returns {Promise<Object>} Deleted expense
   */
  async deleteExpense(expenseId, userId) {
    const expense = await this.expenseDAO.findById(expenseId);
    
    if (!expense) {
      throw new Error('Expense not found');
    }

    // Check if user is the one who paid
    if (expense.paidBy.toString() !== userId.toString()) {
      throw new Error('Access denied: Only the person who paid can delete this expense');
    }

    // Remove expense from group
    await this.groupDAO.removeExpense(expense.groupId, expenseId);

    return await this.expenseDAO.deleteById(expenseId);
  }

  /**
   * Mark split as settled
   * @param {string} expenseId - Expense ID
   * @param {string} userId - User ID
   * @param {boolean} settled - Settlement status
   * @returns {Promise<Object>} Updated expense
   */
  async markSplitSettled(expenseId, userId, settled = true) {
    const expense = await this.expenseDAO.findById(expenseId);
    
    if (!expense) {
      throw new Error('Expense not found');
    }

    // Check if user is involved in this expense
    const userSplit = expense.splits.find(split => 
      split.user.toString() === userId.toString()
    );
    
    if (!userSplit) {
      throw new Error('You are not involved in this expense');
    }

    return await this.expenseDAO.updateSplitSettlement(expenseId, userId, settled);
  }

  /**
   * Get expense statistics for a group
   * @param {string} groupId - Group ID
   * @param {string} userId - User ID (for authorization)
   * @returns {Promise<Object>} Expense statistics
   */
  async getGroupExpenseStats(groupId, userId) {
    // Check if user is member of the group
    const isMember = await this.groupDAO.isMember(groupId, userId);
    if (!isMember) {
      throw new Error('Access denied: You are not a member of this group');
    }

    return await this.expenseDAO.getGroupExpenseStats(groupId);
  }

  /**
   * Get user's balance in a group
   * @param {string} groupId - Group ID
   * @param {string} userId - User ID
   * @returns {Promise<Object>} User balance information
   */
  async getUserBalanceInGroup(groupId, userId) {
    // Check if user is member of the group
    const isMember = await this.groupDAO.isMember(groupId, userId);
    if (!isMember) {
      throw new Error('Access denied: You are not a member of this group');
    }

    const expenses = await this.expenseDAO.findByGroupId(groupId, 'paidBy splits');
    
    let userOwes = 0;
    let userIsOwed = 0;
    
    for (const expense of expenses) {
      // If user paid for this expense
      if (expense.paidBy.toString() === userId.toString()) {
        userIsOwed += expense.amount;
      }
      
      // Find user's share in this expense
      const userSplit = expense.splits.find(split => 
        split.user.toString() === userId.toString()
      );
      
      if (userSplit) {
        userOwes += userSplit.share;
      }
    }
    
    return { userOwes, userIsOwed, netBalance: userIsOwed - userOwes };
  }
}

module.exports = ExpenseService;
