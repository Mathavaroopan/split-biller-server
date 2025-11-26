/**
 * Percentage split strategy - divides expense based on percentage shares
 */
class PercentageSplitStrategy {
  /**
   * Calculate percentage splits for the given amount and users
   * @param {number} amount - Total expense amount
   * @param {Array} users - Array of user IDs
   * @param {Object} splitDetails - Object with user IDs as keys and percentages as values
   * @returns {Array} Array of split objects
   */
  calculate(amount, users, splitDetails = {}) {
    if (!amount || amount <= 0) {
      throw new Error('Invalid expense amount');
    }

    if (!users || !Array.isArray(users) || users.length === 0) {
      throw new Error('No users provided for split calculation');
    }

    // Validate total percentage is 100%
    const totalPercentage = Object.values(splitDetails).reduce((sum, val) => sum + parseFloat(val), 0);
    if (Math.abs(totalPercentage - 100) > 0.01) {
      throw new Error('Total percentage must equal 100%');
    }

    const splits = [];
    
    for (const userId in splitDetails) {
      const percentage = parseFloat(splitDetails[userId]);
      const share = (percentage / 100) * amount;
      splits.push({
        user: userId,
        share: parseFloat(share.toFixed(2))
      });
    }

    return splits;
  }
}

module.exports = PercentageSplitStrategy;
