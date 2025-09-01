import { EVENT_TYPES, EventHelpers } from './EventTypes.js';

class RoutingOrchestrator {
  constructor() {
    this.routes = new Map();
    this.currentRoute = '/';
    this.previousRoute = null;
    this.routeHistory = [];
    this.maxHistorySize = 50;
    this.setupEventListeners();
    this.setupBrowserNavigation();
  }

  // Register routes for micro-frontends
  registerRoute(path, config) {
    this.routes.set(path, {
      ...config,
      registered: true,
      timestamp: Date.now()
    });
    
    console.log(`[RoutingOrchestrator] Registered route: ${path}`, config);
  }

  // Navigate to a specific route
  navigate(path, options = {}) {
    const { replace = false, state = null, source = 'routing-orchestrator' } = options;
    
    // Validate route exists
    if (!this.routes.has(path) && path !== '/') {
      console.warn(`[RoutingOrchestrator] Route not found: ${path}`);
      window.eventBus?.publish({
        type: 'ERROR_OCCURRED',
        payload: { message: `Route not found: ${path}`, type: 'navigation' },
        source: source
      });
      return false;
    }
    
    const previousRoute = this.currentRoute;
    this.previousRoute = previousRoute;
    this.currentRoute = path;
    
    // Add to history
    this.addToHistory(path, state);
    
    // Update browser URL
    if (replace) {
      window.history.replaceState(state, '', path);
    } else {
      window.history.pushState(state, '', path);
    }
    
    // Emit navigation events
    EventHelpers.emitNavigationChange(previousRoute, path, source);
    
    // Emit route-specific events
    const routeConfig = this.routes.get(path);
    if (routeConfig) {
      window.eventBus?.publish({
        type: 'ROUTE_CHANGE',
        payload: { path, mfe: routeConfig.mfe, config: routeConfig },
        source: source
      });
    }
    
    console.log(`[RoutingOrchestrator] Navigated to: ${path}`);
    return true;
  }

  // Go back in history
  goBack(source = 'routing-orchestrator') {
    if (this.routeHistory.length > 1) {
      // Remove current route from history
      this.routeHistory.pop();
      const previousRoute = this.routeHistory[this.routeHistory.length - 1];
      
      if (previousRoute) {
        this.navigate(previousRoute.path, { 
          replace: true, 
          state: previousRoute.state,
          source 
        });
        return true;
      }
    }
    
    // Fallback to browser back
    window.history.back();
    return false;
  }

  // Go forward in history
  goForward(source = 'routing-orchestrator') {
    window.history.forward();
  }

  // Get current route information
  getCurrentRoute() {
    return {
      path: this.currentRoute,
      config: this.routes.get(this.currentRoute),
      previous: this.previousRoute,
      timestamp: Date.now()
    };
  }

  // Get all registered routes
  getRoutes() {
    return Array.from(this.routes.entries()).map(([path, config]) => ({
      path,
      ...config
    }));
  }

  // Get route history
  getHistory(limit = 10) {
    return this.routeHistory.slice(-limit);
  }

  // Check if route exists
  hasRoute(path) {
    return this.routes.has(path);
  }

  // Remove a route
  unregisterRoute(path) {
    const removed = this.routes.delete(path);
    if (removed) {
      console.log(`[RoutingOrchestrator] Unregistered route: ${path}`);
    }
    return removed;
  }

  // Setup event listeners
  setupEventListeners() {
    if (window.eventBus) {
      // Listen for navigation requests from micro-frontends
      window.eventBus.subscribe('NAVIGATION_NAVIGATE_TO', (event) => {
        this.navigate(event.payload.path, {
          replace: event.payload.replace,
          state: event.payload.state,
          source: event.source
        });
      });
      
      // Listen for route registration requests
      window.eventBus.subscribe('NAVIGATION_REGISTER_ROUTE', (event) => {
        this.registerRoute(event.payload.path, event.payload.config);
      });
      
      // Listen for back navigation requests
      window.eventBus.subscribe('NAVIGATION_GO_BACK', (event) => {
        this.goBack(event.source);
      });
      
      // Listen for forward navigation requests
      window.eventBus.subscribe('NAVIGATION_GO_FORWARD', (event) => {
        this.goForward(event.source);
      });
    }
  }

  // Setup browser navigation handling
  setupBrowserNavigation() {
    // Handle browser back/forward buttons
    window.addEventListener('popstate', (event) => {
      const path = window.location.pathname;
      const previousRoute = this.currentRoute;
      
      this.previousRoute = previousRoute;
      this.currentRoute = path;
      
      // Emit navigation event
      EventHelpers.emitNavigationChange(previousRoute, path, 'browser');
      
      // Update shared state
      if (window.sharedState) {
        window.sharedState.update('navigation.currentRoute', path, 'browser');
        window.sharedState.update('navigation.previousRoute', previousRoute, 'browser');
      }
      
      console.log(`[RoutingOrchestrator] Browser navigation to: ${path}`);
    });
    
    // Initialize current route from URL
    this.currentRoute = window.location.pathname;
    this.addToHistory(this.currentRoute, null);
  }

  // Add route to history
  addToHistory(path, state) {
    this.routeHistory.push({
      path,
      state,
      timestamp: Date.now()
    });
    
    // Limit history size
    if (this.routeHistory.length > this.maxHistorySize) {
      this.routeHistory.shift();
    }
  }

  // Get route parameters from path
  getRouteParams(path) {
    const params = {};
    const searchParams = new URLSearchParams(window.location.search);
    
    // Add query parameters
    for (const [key, value] of searchParams) {
      params[key] = value;
    }
    
    return params;
  }

  // Build URL with parameters
  buildUrl(path, params = {}) {
    const url = new URL(path, window.location.origin);
    
    Object.entries(params).forEach(([key, value]) => {
      if (value !== null && value !== undefined) {
        url.searchParams.set(key, value);
      }
    });
    
    return url.pathname + url.search;
  }

  // Check if current route matches pattern
  matchesRoute(pattern) {
    if (typeof pattern === 'string') {
      return this.currentRoute === pattern;
    }
    
    if (pattern instanceof RegExp) {
      return pattern.test(this.currentRoute);
    }
    
    return false;
  }

  // Get breadcrumb trail
  getBreadcrumbs() {
    const parts = this.currentRoute.split('/').filter(Boolean);
    const breadcrumbs = [{ path: '/', label: 'Home' }];
    
    let currentPath = '';
    parts.forEach(part => {
      currentPath += `/${part}`;
      const routeConfig = this.routes.get(currentPath);
      breadcrumbs.push({
        path: currentPath,
        label: routeConfig?.title || part
      });
    });
    
    return breadcrumbs;
  }
}

export default RoutingOrchestrator;