const EqualSplitStrategy = require('./equal');
const PercentageSplitStrategy = require('./percentage');
const ExactSplitStrategy = require('./exact');

/**
 * Strategy factory for expense split calculations
 */
class SplitStrategyFactory {
  constructor() {
    this.strategies = {
      equal: new EqualSplitStrategy(),
      percentage: new PercentageSplitStrategy(),
      exact: new ExactSplitStrategy()
    };
  }

  /**
   * Get the appropriate strategy for the split type
   * @param {string} splitType - Type of split ('equal', 'percentage', 'exact')
   * @returns {Object} Strategy instance
   */
  getStrategy(splitType) {
    const strategy = this.strategies[splitType];
    if (!strategy) {
      throw new Error(`Invalid split type: ${splitType}`);
    }
    return strategy;
  }

  /**
   * Calculate splits using the appropriate strategy
   * @param {number} amount - Total expense amount
   * @param {string} splitType - Type of split
   * @param {Array} users - Array of user IDs
   * @param {Object} splitDetails - Split details for percentage or exact splits
   * @returns {Array} Array of split objects
   */
  calculateSplits(amount, splitType, users, splitDetails = {}) {
    const strategy = this.getStrategy(splitType);
    return strategy.calculate(amount, users, splitDetails);
  }
}

// Create singleton instance
const splitStrategyFactory = new SplitStrategyFactory();

module.exports = {
  SplitStrategyFactory,
  splitStrategyFactory,
  EqualSplitStrategy,
  PercentageSplitStrategy,
  ExactSplitStrategy
};
