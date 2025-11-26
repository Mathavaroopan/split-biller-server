/**
 * Equal split strategy - divides expense equally among all users
 */
class EqualSplitStrategy {
  /**
   * Calculate equal splits for the given amount and users
   * @param {number} amount - Total expense amount
   * @param {Array} users - Array of user IDs
   * @param {Object} splitDetails - Not used in equal split
   * @returns {Array} Array of split objects
   */
  calculate(amount, users, splitDetails = {}) {
    if (!amount || amount <= 0) {
      throw new Error('Invalid expense amount');
    }

    if (!users || !Array.isArray(users) || users.length === 0) {
      throw new Error('No users provided for split calculation');
    }

    const share = amount / users.length;
    const splits = [];

    for (const userId of users) {
      splits.push({
        user: userId,
        share: parseFloat(share.toFixed(2))
      });
    }

    return splits;
  }
}

module.exports = EqualSplitStrategy;
