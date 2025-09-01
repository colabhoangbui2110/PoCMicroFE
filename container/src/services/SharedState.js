import EventBus from './EventBus.js';
import { EVENT_TYPES, EventHelpers } from './EventTypes.js';

class SharedState {
  constructor() {
    this.state = {
      user: null,
      cart: { items: [], total: 0 },
      theme: 'light',
      navigation: { currentRoute: '/', previousRoute: null },
      loading: { global: false, components: {} },
      notifications: []
    };
    this.subscribers = {};
    this.eventBus = new EventBus();
    this.loadFromStorage();
    this.setupEventListeners();
  }

  get(key) {
    return this.state[key];
  }

  set(key, value) {
    console.log(`[SharedState] Setting ${key}:`, value);
    
    this.state[key] = value;
    
    // Persist to localStorage
    this.saveToStorage();
    
    // Notify subscribers
    if (this.subscribers[key]) {
      this.subscribers[key].forEach(callback => {
        try {
          callback(value);
        } catch (error) {
          console.error(`[SharedState] Error in subscriber for ${key}:`, error);
        }
      });
    }

    // Also publish as event for broader communication
    if (window.eventBus) {
      window.eventBus.publish({
        type: 'SHARED_STATE_UPDATED',
        payload: { key, value },
        source: 'shared-state'
      });
    }
  }

  subscribe(key, callback) {
    if (!this.subscribers[key]) {
      this.subscribers[key] = [];
    }
    
    this.subscribers[key].push(callback);
    
    // Return unsubscribe function
    return () => {
      this.subscribers[key] = this.subscribers[key].filter(cb => cb !== callback);
    };
  }

  update(path, value, source = 'shared-state') {
    const keys = path.split('.');
    let current = this.state;
    
    // Navigate to the parent of the target property
    for (let i = 0; i < keys.length - 1; i++) {
      if (!current[keys[i]]) {
        current[keys[i]] = {};
      }
      current = current[keys[i]];
    }
    
    // Set the value
    const lastKey = keys[keys.length - 1];
    const oldValue = current[lastKey];
    current[lastKey] = value;
    
    // Notify subscribers
    this.notifySubscribers(path, value, oldValue);
    
    // Save to storage
    this.saveToStorage();
    
    // Publish specific events based on path
    this.publishStateChangeEvent(path, value, oldValue, source);
  }

  saveToStorage() {
    try {
      localStorage.setItem('mfe_shared_state', JSON.stringify(this.state));
    } catch (error) {
      console.error('[SharedState] Error saving to localStorage:', error);
    }
  }

  loadFromStorage() {
    try {
      const stored = localStorage.getItem('mfe_shared_state');
      if (stored) {
        const parsedState = JSON.parse(stored);
        this.state = { ...this.state, ...parsedState };
        console.log('[SharedState] Loaded from localStorage:', this.state);
      }
    } catch (error) {
      console.error('[SharedState] Error loading from localStorage:', error);
    }
  }

  reset() {
    this.state = {
      user: null,
      cart: { items: [], total: 0 },
      theme: 'light',
      navigation: { currentRoute: '/', previousRoute: null },
      loading: { global: false, components: {} },
      notifications: []
    };
    this.saveToStorage();
    
    // Publish reset event
    window.eventBus?.publish({
      type: 'SHARED_STATE_UPDATED',
      payload: { key: 'reset', value: this.state },
      source: 'shared-state'
    });
  }
  
  setupEventListeners() {
    // Subscribe to navigation events
    window.eventBus?.subscribe('NAVIGATION_ROUTE_CHANGED', (event) => {
      this.update('navigation.currentRoute', event.payload.route);
      this.update('navigation.previousRoute', event.payload.previousRoute);
    });
      
      // Listen for user authentication events
      window.eventBus?.subscribe('USER_LOGIN', (event) => {
        this.update('user', event.payload.user);
      });

      window.eventBus?.subscribe('USER_LOGOUT', (event) => {
        this.update('user', null);
      });

      // Listen for cart events
      window.eventBus?.subscribe('CART_ITEM_ADDED', (event) => {
        const currentCart = this.get('cart');
        const existingItem = currentCart.items.find(item => item.id === event.payload.item.id);
        
        if (existingItem) {
          existingItem.quantity += event.payload.item.quantity || 1;
        } else {
          currentCart.items.push(event.payload.item);
        }
        
        currentCart.total = currentCart.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        this.update('cart', currentCart);
      });

      window.eventBus?.subscribe('CART_ITEM_REMOVED', (event) => {
        const currentCart = this.get('cart');
        currentCart.items = currentCart.items.filter(item => item.id !== event.payload.itemId);
        currentCart.total = currentCart.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        this.update('cart', currentCart);
      });

      // Listen for theme events
      window.eventBus?.subscribe('THEME_CHANGED', (event) => {
        this.update('theme', event.payload.theme);
        document.documentElement.className = event.payload.theme === 'dark' ? 'dark' : '';
      });

      // Listen for loading events
      window.eventBus?.subscribe('LOADING_START', (event) => {
        this.update('loading.isLoading', true);
        this.update('loading.message', event.payload.message || 'Loading...');
      });

      window.eventBus?.subscribe('LOADING_END', (event) => {
        this.update('loading.isLoading', false);
        this.update('loading.message', '');
      });

      // Listen for notification events
      window.eventBus?.subscribe('NOTIFICATION_SHOW', (event) => {
        const currentNotifications = this.get('notifications') || [];
        currentNotifications.push({
          id: Date.now(),
          ...event.payload
        });
        this.update('notifications', currentNotifications);
      });
  }
  
  publishStateChangeEvent(path, value, oldValue, source) {
    if (!window.eventBus) return;
    
    // Publish generic state change
    window.eventBus.publish({
      type: 'SHARED_STATE_UPDATED',
      payload: { key: path, value, oldValue },
      source: source
    });
    
    // Publish specific events based on path
    const pathParts = path.split('.');
    const rootPath = pathParts[0];
    
    switch (rootPath) {
      case 'user':
        if (value && !oldValue) {
          EventHelpers.emitUserLogin(value);
        } else if (!value && oldValue) {
          EventHelpers.emitUserLogout();
        }
        break;
        
      case 'cart':
        window.eventBus.publish({
          type: 'CART_UPDATED',
          payload: { items: value.items, total: value.total },
          source: source
        });
        break;
        
      case 'theme':
        EventHelpers.emitThemeChange(value);
        break;
        
      case 'navigation':
        if (pathParts[1] === 'currentRoute') {
          window.eventBus.publish({
            type: 'NAVIGATION_ROUTE_CHANGED',
            payload: { route: value, previousRoute: oldValue },
            source: source
          });
        }
        break;
    }
  }
  
  // Utility methods for common operations
  addToCart(item, source = 'shared-state') {
    EventHelpers.emitCartAddItem(item, 1);
  }
  
  removeFromCart(itemId, source = 'shared-state') {
    EventHelpers.emitCartRemoveItem(itemId);
  }
  
  showNotification(message, type = 'info', duration = 5000) {
    EventHelpers.emitNotification(message, type, duration);
  }
  
  setLoading(isLoading, message = 'Loading...') {
    window.eventBus?.publish({
      type: isLoading ? 'LOADING_START' : 'LOADING_END',
      payload: { message },
      source: 'shared-state'
    });
  }
}

export default SharedState;