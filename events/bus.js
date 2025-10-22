const EventEmitter = require('events');

class EventBus extends EventEmitter {
  constructor() {
    super();
    this.setMaxListeners(20); // Increase max listeners for multiple subscribers
  }

  /**
   * Emit a domain event
   * @param {string} eventName - Name of the event
   * @param {Object} payload - Event payload
   */
  emitEvent(eventName, payload) {
    console.log(`Event emitted: ${eventName}`, { payload });
    this.emit(eventName, payload);
  }

  /**
   * Subscribe to a domain event
   * @param {string} eventName - Name of the event
   * @param {Function} handler - Event handler function
   */
  subscribe(eventName, handler) {
    this.on(eventName, handler);
    console.log(`Subscribed to event: ${eventName}`);
  }
}

module.exports = new EventBus();
