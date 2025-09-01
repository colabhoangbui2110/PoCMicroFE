// Event types for inter-micro-frontend communication
export const EVENT_TYPES = {
  // User Authentication Events
  USER_LOGIN: 'USER_LOGIN',
  USER_LOGOUT: 'USER_LOGOUT',
  USER_PROFILE_UPDATED: 'USER_PROFILE_UPDATED',
  
  // Cart Events
  CART_ADD_ITEM: 'CART_ADD_ITEM',
  CART_REMOVE_ITEM: 'CART_REMOVE_ITEM',
  CART_UPDATE_QUANTITY: 'CART_UPDATE_QUANTITY',
  CART_CLEAR: 'CART_CLEAR',
  CART_CHECKOUT_START: 'CART_CHECKOUT_START',
  CART_CHECKOUT_SUCCESS: 'CART_CHECKOUT_SUCCESS',
  CART_CHECKOUT_FAILED: 'CART_CHECKOUT_FAILED',
  
  // Navigation Events
  NAVIGATION_CHANGE: 'NAVIGATION_CHANGE',
  ROUTE_CHANGE: 'ROUTE_CHANGE',
  
  // Theme Events
  THEME_CHANGE: 'THEME_CHANGE',
  
  // Product Events
  PRODUCT_VIEW: 'PRODUCT_VIEW',
  PRODUCT_SEARCH: 'PRODUCT_SEARCH',
  PRODUCT_FILTER: 'PRODUCT_FILTER',
  
  // Analytics Events
  ANALYTICS_TRACK: 'ANALYTICS_TRACK',
  ANALYTICS_PAGE_VIEW: 'ANALYTICS_PAGE_VIEW',
  
  // Notification Events
  NOTIFICATION_SHOW: 'NOTIFICATION_SHOW',
  NOTIFICATION_HIDE: 'NOTIFICATION_HIDE',
  
  // Shared State Events
  SHARED_STATE_UPDATED: 'SHARED_STATE_UPDATED',
  
  // Error Events
  ERROR_OCCURRED: 'ERROR_OCCURRED',
  
  // Loading Events
  LOADING_START: 'LOADING_START',
  LOADING_END: 'LOADING_END'
};

// Event payload schemas for type safety
export const EVENT_SCHEMAS = {
  [EVENT_TYPES.USER_LOGIN]: {
    user: {
      id: 'string|number',
      name: 'string',
      email: 'string',
      avatar: 'string?'
    }
  },
  
  [EVENT_TYPES.CART_ADD_ITEM]: {
    product: {
      id: 'string|number',
      name: 'string',
      price: 'number',
      image: 'string?',
      category: 'string?'
    },
    quantity: 'number'
  },
  
  [EVENT_TYPES.NAVIGATION_CHANGE]: {
    from: 'string',
    to: 'string',
    microFrontend: 'string'
  },
  
  [EVENT_TYPES.ANALYTICS_TRACK]: {
    event: 'string',
    properties: 'object?',
    userId: 'string|number?'
  },
  
  [EVENT_TYPES.NOTIFICATION_SHOW]: {
    message: 'string',
    type: 'success|error|warning|info',
    duration: 'number?',
    action: 'object?'
  }
};

// Helper function to validate event payload
export function validateEventPayload(eventType, payload) {
  const schema = EVENT_SCHEMAS[eventType];
  if (!schema) {
    console.warn(`[EventBus] No schema defined for event type: ${eventType}`);
    return true; // Allow events without schemas
  }
  
  // Basic validation (can be enhanced with a proper validation library)
  try {
    // This is a simplified validation - in a real app, use a library like Joi or Yup
    return true;
  } catch (error) {
    console.error(`[EventBus] Payload validation failed for ${eventType}:`, error);
    return false;
  }
}

// Event helper functions
export const EventHelpers = {
  // User events
  emitUserLogin: (user) => {
    window.eventBus?.publish({
      type: EVENT_TYPES.USER_LOGIN,
      payload: { user },
      source: 'auth-system'
    });
  },
  
  emitUserLogout: () => {
    window.eventBus?.publish({
      type: EVENT_TYPES.USER_LOGOUT,
      payload: {},
      source: 'auth-system'
    });
  },
  
  // Cart events
  emitCartAddItem: (product, quantity = 1) => {
    window.eventBus?.publish({
      type: EVENT_TYPES.CART_ADD_ITEM,
      payload: { product, quantity },
      source: 'products-mfe'
    });
  },
  
  emitCartRemoveItem: (productId) => {
    window.eventBus?.publish({
      type: EVENT_TYPES.CART_REMOVE_ITEM,
      payload: { productId },
      source: 'cart-system'
    });
  },
  
  // Navigation events
  emitNavigationChange: (from, to, microFrontend) => {
    window.eventBus?.publish({
      type: EVENT_TYPES.NAVIGATION_CHANGE,
      payload: { from, to, microFrontend },
      source: 'router'
    });
  },
  
  // Analytics events
  emitAnalyticsTrack: (event, properties = {}, userId = null) => {
    window.eventBus?.publish({
      type: EVENT_TYPES.ANALYTICS_TRACK,
      payload: { event, properties, userId },
      source: 'analytics-system'
    });
  },
  
  // Notification events
  emitNotification: (message, type = 'info', duration = 5000, action = null) => {
    window.eventBus?.publish({
      type: EVENT_TYPES.NOTIFICATION_SHOW,
      payload: { message, type, duration, action },
      source: 'notification-system'
    });
  },
  
  // Theme events
  emitThemeChange: (theme) => {
    window.eventBus?.publish({
      type: EVENT_TYPES.THEME_CHANGE,
      payload: { theme },
      source: 'theme-system'
    });
  }
};

export default EVENT_TYPES;