const equalSplit = require('./equal');
const percentageSplit = require('./percentage');
const exactSplit = require('./exact');

const strategies = {
  equal: equalSplit,
  percentage: percentageSplit,
  exact: exactSplit
};

/**
 * Get split strategy by type
 * @param {string} splitType - Type of split strategy
 * @returns {Function} Strategy function
 */
const getSplitStrategy = (splitType) => {
  const strategy = strategies[splitType];
  if (!strategy) {
    throw new Error('Invalid split type');
  }
  return strategy;
};

module.exports = getSplitStrategy;
