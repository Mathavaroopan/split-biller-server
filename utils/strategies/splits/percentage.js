/**
 * Percentage split strategy - divides expense based on percentage shares
 * @param {Object} params - Strategy parameters
 * @param {number} params.amount - Total expense amount
 * @param {Array} params.users - Array of user IDs
 * @param {Object} params.splitDetails - Object with user IDs as keys and percentages as values
 * @returns {Array} Array of split objects with user ID and share amount
 */
const percentageSplit = ({ amount, users, splitDetails }) => {
  // Validate total percentage equals 100%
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
};

module.exports = percentageSplit;
