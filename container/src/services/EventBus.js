import { validateEventPayload } from './EventTypes.js';

class EventBus {
  constructor() {
    this.events = {};
    this.debugMode = process.env.NODE_ENV === 'development';
    this.eventHistory = [];
    this.maxHistorySize = 100;
  }

  subscribe(eventType, callback) {
    if (!this.events[eventType]) {
      this.events[eventType] = [];
    }
    
    this.events[eventType].push(callback);
    
    // Return unsubscribe function
    return () => {
      this.events[eventType] = this.events[eventType].filter(cb => cb !== callback);
    };
  }

  publish(message) {
    const { type, payload, source } = message;
    
    // Validate payload if schema exists
    if (!validateEventPayload(type, payload)) {
      console.error(`[EventBus] Invalid payload for event ${type}:`, payload);
      return false;
    }
    
    const eventMessage = {
      type,
      payload,
      source,
      timestamp: Date.now(),
      id: this.generateEventId()
    };

    if (this.debugMode) {
      console.log(`[EventBus] Publishing event: ${type}`, eventMessage);
    }

    // Add to history
    this.addToHistory(eventMessage);

    // Notify subscribers
    if (this.events[type]) {
      this.events[type].forEach(callback => {
        try {
          callback(eventMessage);
        } catch (error) {
          console.error(`[EventBus] Error in event handler for ${type}:`, error);
          this.publishError(error, type, eventMessage);
        }
      });
    }

    // Also store in localStorage for persistence across micro-frontends
    const recentEvents = JSON.parse(localStorage.getItem('mfe_recent_events') || '[]');
    recentEvents.unshift(eventMessage);
    // Keep only last 50 events
    recentEvents.splice(50);
    localStorage.setItem('mfe_recent_events', JSON.stringify(recentEvents));
    
    return true;
  }

  getRecentEvents(eventType = null, limit = 10) {
    const recentEvents = JSON.parse(localStorage.getItem('mfe_recent_events') || '[]');
    
    if (eventType) {
      return recentEvents.filter(event => event.type === eventType).slice(0, limit);
    }
    
    return recentEvents.slice(0, limit);
  }

  clearEvents() {
    this.events = {};
    this.eventHistory = [];
    localStorage.removeItem('mfe_recent_events');
  }
  
  generateEventId() {
    return `evt_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
  
  addToHistory(eventMessage) {
    this.eventHistory.unshift(eventMessage);
    if (this.eventHistory.length > this.maxHistorySize) {
      this.eventHistory.splice(this.maxHistorySize);
    }
  }
  
  publishError(error, eventType, originalMessage) {
    const errorEvent = {
      type: 'ERROR_OCCURRED',
      payload: {
        error: error.message,
        stack: error.stack,
        originalEventType: eventType,
        originalMessage
      },
      source: 'event-bus',
      timestamp: Date.now(),
      id: this.generateEventId()
    };
    
    // Prevent infinite loops by not validating error events
    if (this.events['ERROR_OCCURRED']) {
      this.events['ERROR_OCCURRED'].forEach(callback => {
        try {
          callback(errorEvent);
        } catch (err) {
          console.error('[EventBus] Error in error handler:', err);
        }
      });
    }
  }
  
  getEventHistory(eventType = null, limit = 20) {
    let history = this.eventHistory;
    
    if (eventType) {
      history = history.filter(event => event.type === eventType);
    }
    
    return history.slice(0, limit);
  }
  
  getSubscriberCount(eventType = null) {
    if (eventType) {
      return this.events[eventType] ? this.events[eventType].length : 0;
    }
    
    return Object.keys(this.events).reduce((total, type) => {
      return total + (this.events[type] ? this.events[type].length : 0);
    }, 0);
  }
  
  getEventTypes() {
    return Object.keys(this.events);
  }
  
  setDebugMode(enabled) {
    this.debugMode = enabled;
  }
}

export default EventBus;