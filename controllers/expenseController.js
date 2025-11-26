const ExpenseService = require('../services/ExpenseService');
const User = require('../models/User');
const Notification = require('../models/Notification');
const { convertCurrency } = require('../utils/currencyConverter');

// Initialize service
const expenseService = new ExpenseService();

// @desc    Add expense to group
// @route   POST /api/expenses
// @access  Private
const addExpense = async (req, res) => {
  try {
    const expense = await expenseService.createExpense(req.body, req.user._id);
    
    // Create notifications for group members involved in the expense
    const notification = {
      message: `${req.user.username} added a new expense "${req.body.title}" (${req.body.currency || 'USD'} ${req.body.amount}) to group`,
    };
    
    const involvedMemberIds = expense.splits.map(split => split.user.toString());
    
    const notificationPromises = involvedMemberIds
      .filter(memberId => memberId !== req.user._id.toString())
      .map(memberId => 
        Notification.create({
          userId: memberId,
          ...notification
        })
      );
    
    await Promise.all(notificationPromises);
    
    res.status(201).json(expense);
  } catch (error) {
    console.error('Add expense error:', error);
    res.status(400).json({ message: error.message });
  }
};

// @desc    Get all expenses for a group
// @route   GET /api/groups/:id/expenses
// @access  Private
const getGroupExpenses = async (req, res) => {
  try {
    const expenses = await expenseService.getGroupExpenses(req.params.id, req.user._id);
    res.json(expenses);
  } catch (error) {
    console.error('Get group expenses error:', error);
    res.status(403).json({ message: error.message });
  }
};

// @desc    Delete an expense
// @route   DELETE /api/expenses/:id
// @access  Private
const deleteExpense = async (req, res) => {
  try {
    await expenseService.deleteExpense(req.params.id, req.user._id);
    res.json({ message: 'Expense deleted successfully' });
  } catch (error) {
    console.error('Delete expense error:', error);
    res.status(403).json({ message: error.message });
  }
};

// @desc    Convert currency
// @route   GET /api/convert
// @access  Private
const convertCurrencyAmount = async (req, res) => {
  try {
    const { from, to, amount } = req.query;
    
    if (!from || !to || !amount) {
      return res.status(400).json({ message: 'Please provide from, to and amount parameters' });
    }
    
    const convertedAmount = await convertCurrency(
      parseFloat(amount),
      from.toUpperCase(),
      to.toUpperCase()
    );
    
    res.json({
      from,
      to,
      amount: parseFloat(amount),
      convertedAmount
    });
  } catch (error) {
    console.error('Currency conversion error:', error);
    res.status(500).json({ message: 'Currency conversion failed', error: error.message });
  }
};

// @desc    Get all expenses for current user across all groups
// @route   GET /api/expenses
// @access  Private
const getAllUserExpenses = async (req, res) => {
  try {
    const expenses = await expenseService.getUserInvolvedExpenses(req.user._id);
    res.json(expenses);
  } catch (error) {
    console.error('Get all user expenses error:', error);
    res.status(500).json({ message: error.message });
  }
};

// @desc    Mark a user's share of an expense as settled
// @route   POST /api/expenses/:id/settle
// @access  Private
const settleExpense = async (req, res) => {
  try {
    const { userId } = req.body;
    const settlingUserId = userId || req.user._id.toString();
    
    const expense = await expenseService.markSplitSettled(req.params.id, settlingUserId, true);
    
    // Create notification for the user who paid
    if (expense.paidBy.toString() !== settlingUserId) {
      const settlingUser = await User.findById(settlingUserId);
      const userSplit = expense.splits.find(split => split.user.toString() === settlingUserId);
      
      await Notification.create({
        userId: expense.paidBy,
        message: `${settlingUser.name} has settled their share of expense "${expense.title}" (${userSplit.share})`
      });
    }
    
    res.json({ 
      message: 'Expense marked as settled',
      expense
    });
  } catch (error) {
    console.error('Settle expense error:', error);
    res.status(400).json({ message: error.message });
  }
};

// @desc    Mark a specific split as settled
// @route   POST /api/expenses/:id/settle-split
// @access  Private
const settleSplit = async (req, res) => {
  try {
    const { userId } = req.body;
    
    if (!userId) {
      return res.status(400).json({ message: 'Please provide userId for the split to settle' });
    }
    
    const expense = await expenseService.markSplitSettled(req.params.id, userId, true);
    
    // Create notification for the user whose split was settled
    const userSplit = expense.splits.find(split => split.user.toString() === userId);
    await Notification.create({
      userId: userId,
      message: `${req.user.name} has marked your payment for expense "${expense.title}" (${expense.currency || 'USD'} ${userSplit.share.toFixed(2)}) as settled`
    });
    
    res.json({ 
      message: 'Split marked as settled',
      expense
    });
  } catch (error) {
    console.error('Settle split error:', error);
    res.status(400).json({ message: error.message });
  }
};

module.exports = {
  addExpense,
  getGroupExpenses,
  deleteExpense,
  convertCurrencyAmount,
  getAllUserExpenses,
  settleExpense,
  settleSplit
}; 