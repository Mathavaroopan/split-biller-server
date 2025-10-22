/**
 * Exact split strategy - divides expense based on exact amounts
 * @param {Object} params - Strategy parameters
 * @param {number} params.amount - Total expense amount
 * @param {Array} params.users - Array of user IDs
 * @param {Object} params.splitDetails - Object with user IDs as keys and exact amounts as values
 * @returns {Array} Array of split objects with user ID and share amount
 */
const exactSplit = ({ amount, users, splitDetails }) => {
  // Validate total of exact shares equals expense amount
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
};

module.exports = exactSplit;
