const Expense = require('../models/Expense');

/**
 * Data Access Object for Expense operations
 * Encapsulates all database operations for Expense model
 */
class ExpenseDAO {
  /**
   * Create a new expense
   * @param {Object} expenseData - Expense data object
   * @returns {Promise<Object>} Created expense
   */
  async create(expenseData) {
    try {
      const expense = new Expense(expenseData);
      return await expense.save();
    } catch (error) {
      throw new Error(`Failed to create expense: ${error.message}`);
    }
  }

  /**
   * Find expense by ID
   * @param {string} expenseId - Expense ID
   * @param {string} populateFields - Fields to populate (optional)
   * @returns {Promise<Object|null>} Expense object or null
   */
  async findById(expenseId, populateFields = null) {
    try {
      const query = Expense.findById(expenseId);
      if (populateFields) {
        query.populate(populateFields);
      }
      return await query.exec();
    } catch (error) {
      throw new Error(`Failed to find expense by ID: ${error.message}`);
    }
  }

  /**
   * Find expenses by group ID
   * @param {string} groupId - Group ID
   * @param {string} populateFields - Fields to populate (optional)
   * @param {Object} sortOptions - Sort options (optional)
   * @returns {Promise<Array>} Array of expense objects
   */
  async findByGroupId(groupId, populateFields = null, sortOptions = { createdAt: -1 }) {
    try {
      const query = Expense.find({ groupId }).sort(sortOptions);
      if (populateFields) {
        query.populate(populateFields);
      }
      return await query.exec();
    } catch (error) {
      throw new Error(`Failed to find expenses by group: ${error.message}`);
    }
  }

  /**
   * Find expenses by user ID (paid by user)
   * @param {string} userId - User ID
   * @param {string} populateFields - Fields to populate (optional)
   * @param {Object} sortOptions - Sort options (optional)
   * @returns {Promise<Array>} Array of expense objects
   */
  async findByPaidBy(userId, populateFields = null, sortOptions = { createdAt: -1 }) {
    try {
      const query = Expense.find({ paidBy: userId }).sort(sortOptions);
      if (populateFields) {
        query.populate(populateFields);
      }
      return await query.exec();
    } catch (error) {
      throw new Error(`Failed to find expenses by paid by user: ${error.message}`);
    }
  }

  /**
   * Find expenses where user is involved (in splits)
   * @param {string} userId - User ID
   * @param {string} populateFields - Fields to populate (optional)
   * @param {Object} sortOptions - Sort options (optional)
   * @returns {Promise<Array>} Array of expense objects
   */
  async findByUserInvolved(userId, populateFields = null, sortOptions = { createdAt: -1 }) {
    try {
      const query = Expense.find({ 'splits.user': userId }).sort(sortOptions);
      if (populateFields) {
        query.populate(populateFields);
      }
      return await query.exec();
    } catch (error) {
      throw new Error(`Failed to find expenses by user involved: ${error.message}`);
    }
  }

  /**
   * Update expense by ID
   * @param {string} expenseId - Expense ID
   * @param {Object} updateData - Data to update
   * @returns {Promise<Object|null>} Updated expense or null
   */
  async updateById(expenseId, updateData) {
    try {
      return await Expense.findByIdAndUpdate(
        expenseId,
        updateData,
        { new: true, runValidators: true }
      ).exec();
    } catch (error) {
      throw new Error(`Failed to update expense: ${error.message}`);
    }
  }

  /**
   * Delete expense by ID
   * @param {string} expenseId - Expense ID
   * @returns {Promise<Object|null>} Deleted expense or null
   */
  async deleteById(expenseId) {
    try {
      return await Expense.findByIdAndDelete(expenseId).exec();
    } catch (error) {
      throw new Error(`Failed to delete expense: ${error.message}`);
    }
  }

  /**
   * Update split settlement status
   * @param {string} expenseId - Expense ID
   * @param {string} userId - User ID
   * @param {boolean} settled - Settlement status
   * @returns {Promise<Object|null>} Updated expense or null
   */
  async updateSplitSettlement(expenseId, userId, settled) {
    try {
      const updateData = {
        $set: {
          'splits.$.settled': settled,
          'splits.$.settledAt': settled ? new Date() : null
        }
      };

      return await Expense.findOneAndUpdate(
        { _id: expenseId, 'splits.user': userId },
        updateData,
        { new: true }
      ).exec();
    } catch (error) {
      throw new Error(`Failed to update split settlement: ${error.message}`);
    }
  }

  /**
   * Get expenses with pagination
   * @param {Object} filter - Filter object
   * @param {Object} options - Pagination and sort options
   * @param {string} populateFields - Fields to populate (optional)
   * @returns {Promise<Object>} Object with expenses and pagination info
   */
  async findWithPagination(filter = {}, options = {}, populateFields = null) {
    try {
      const {
        page = 1,
        limit = 10,
        sort = { createdAt: -1 }
      } = options;

      const skip = (page - 1) * limit;

      const query = Expense.find(filter)
        .sort(sort)
        .skip(skip)
        .limit(limit);

      if (populateFields) {
        query.populate(populateFields);
      }

      const [expenses, total] = await Promise.all([
        query.exec(),
        Expense.countDocuments(filter)
      ]);

      return {
        expenses,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit)
        }
      };
    } catch (error) {
      throw new Error(`Failed to find expenses with pagination: ${error.message}`);
    }
  }

  /**
   * Get expense statistics for a group
   * @param {string} groupId - Group ID
   * @returns {Promise<Object>} Expense statistics
   */
  async getGroupExpenseStats(groupId) {
    try {
      const stats = await Expense.aggregate([
        { $match: { groupId: require('mongoose').Types.ObjectId(groupId) } },
        {
          $group: {
            _id: null,
            totalExpenses: { $sum: 1 },
            totalAmount: { $sum: '$amount' },
            averageAmount: { $avg: '$amount' },
            categories: { $addToSet: '$category' }
          }
        }
      ]);

      return stats[0] || {
        totalExpenses: 0,
        totalAmount: 0,
        averageAmount: 0,
        categories: []
      };
    } catch (error) {
      throw new Error(`Failed to get group expense stats: ${error.message}`);
    }
  }
}

module.exports = ExpenseDAO;
