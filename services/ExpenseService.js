const expenseDao = require('../daos/ExpenseDao');
const groupDao = require('../daos/GroupDao');
const { calculateSplits, calculateGroupBalances, calculateUserBalance } = require('../utils/expenseCalculator');
const eventBus = require('../events/bus');

class ExpenseService {
  /**
   * Create a new expense
   * @param {Object} expenseData - Expense data
   * @param {string} userId - Creator user ID
   * @returns {Promise<Object>} Created expense
   */
  async createExpense(expenseData, userId) {
    const { amount, description, groupId, splitType, splitDetails, paidBy } = expenseData;

    if (!amount || amount <= 0) {
      throw new Error('Invalid expense amount');
    }

    if (!description) {
      throw new Error('Description is required');
    }

    if (!groupId) {
      throw new Error('Group ID is required');
    }

    // Verify group exists and user is a member
    const group = await groupDao.findById(groupId);
    if (!group) {
      throw new Error('Group not found');
    }

    const isMember = group.members.some(member => member._id.toString() === userId.toString());
    if (!isMember) {
      throw new Error('You are not a member of this group');
    }

    // Calculate splits
    const splits = calculateSplits(amount, splitType, group.members.map(m => m._id), splitDetails);

    const expense = await expenseDao.create({
      amount,
      description,
      group: groupId,
      paidBy: paidBy || userId,
      splitType,
      splits
    });

    const createdExpense = await expenseDao.findById(expense._id);

    // Emit expense created event
    eventBus.emitEvent('expense.created', { 
      expense: createdExpense, 
      group 
    });

    return createdExpense;
  }

  /**
   * Get expense by ID
   * @param {string} expenseId - Expense ID
   * @returns {Promise<Object>} Expense object
   */
  async getExpenseById(expenseId) {
    const expense = await expenseDao.findById(expenseId);
    if (!expense) {
      throw new Error('Expense not found');
    }
    return expense;
  }

  /**
   * Get expenses for group
   * @param {string} groupId - Group ID
   * @returns {Promise<Array>} Array of expenses
   */
  async getGroupExpenses(groupId) {
    return await expenseDao.findByGroupId(groupId);
  }

  /**
   * Get expenses for user
   * @param {string} userId - User ID
   * @returns {Promise<Array>} Array of expenses
   */
  async getUserExpenses(userId) {
    return await expenseDao.findByUserId(userId);
  }

  /**
   * Update expense
   * @param {string} expenseId - Expense ID
   * @param {Object} updateData - Data to update
   * @returns {Promise<Object>} Updated expense
   */
  async updateExpense(expenseId, updateData) {
    const expense = await expenseDao.updateById(expenseId, updateData);
    if (!expense) {
      throw new Error('Expense not found');
    }

    // Emit expense updated event
    eventBus.emitEvent('expense.updated', { 
      expense, 
      group: expense.group, 
      changes: Object.keys(updateData) 
    });

    return expense;
  }

  /**
   * Delete expense
   * @param {string} expenseId - Expense ID
   * @returns {Promise<Object>} Deleted expense
   */
  async deleteExpense(expenseId) {
    const expense = await expenseDao.deleteById(expenseId);
    if (!expense) {
      throw new Error('Expense not found');
    }

    // Emit expense deleted event
    eventBus.emitEvent('expense.deleted', { 
      expense, 
      group: expense.group 
    });

    return expense;
  }

  /**
   * Calculate group balances
   * @param {string} groupId - Group ID
   * @returns {Promise<Object>} Group balances and transactions
   */
  async getGroupBalances(groupId) {
    const group = await groupDao.findById(groupId);
    if (!group) {
      throw new Error('Group not found');
    }

    const expenses = await expenseDao.findByGroupId(groupId);
    return calculateGroupBalances(expenses, group.members.map(m => m._id));
  }

  /**
   * Calculate user balance in group
   * @param {string} groupId - Group ID
   * @param {string} userId - User ID
   * @returns {Promise<Object>} User balance
   */
  async getUserBalanceInGroup(groupId, userId) {
    const expenses = await expenseDao.findByGroupId(groupId);
    return calculateUserBalance(expenses, userId);
  }
}

module.exports = new ExpenseService();
