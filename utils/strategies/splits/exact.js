/**
 * Exact split strategy - divides expense based on exact amounts
 */
class ExactSplitStrategy {
  /**
   * Calculate exact splits for the given amount and users
   * @param {number} amount - Total expense amount
   * @param {Array} users - Array of user IDs
   * @param {Object} splitDetails - Object with user IDs as keys and exact amounts as values
   * @returns {Array} Array of split objects
   */
  calculate(amount, users, splitDetails = {}) {
    if (!amount || amount <= 0) {
      throw new Error('Invalid expense amount');
    }

    if (!users || !Array.isArray(users) || users.length === 0) {
      throw new Error('No users provided for split calculation');
    }

    // Validate total exact amounts equal expense amount
    const totalExact = Object.values(splitDetails).reduce((sum, val) => sum + parseFloat(val), 0);
    if (Math.abs(totalExact - amount) > 0.01) {
      throw new Error('Total of exact shares must equal expense amount');
    }

    const splits = [];
    
    for (const userId in splitDetails) {
      splits.push({
        user: userId,
        share: parseFloat(parseFloat(splitDetails[userId]).toFixed(2))
      });
    }

    return splits;
  }
}

module.exports = ExactSplitStrategy;
