/**
 * Equal split strategy - divides expense equally among all users
 * @param {Object} params - Strategy parameters
 * @param {number} params.amount - Total expense amount
 * @param {Array} params.users - Array of user IDs
 * @returns {Array} Array of split objects with user ID and share amount
 */
const equalSplit = ({ amount, users }) => {
  const share = amount / users.length;
  return users.map(userId => ({
    user: userId,
    share: parseFloat(share.toFixed(2))
  }));
};

module.exports = equalSplit;
