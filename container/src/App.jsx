import React, { Suspense, lazy, useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Navigation from './components/Navigation';
import HomePage from './components/HomePage';
import ProfileWrapper from './components/ProfileWrapper';
import DashboardWrapper from './components/DashboardWrapper';
import EventBus from './services/EventBus';
import SharedState from './services/SharedState';
import RoutingOrchestrator from './services/RoutingOrchestrator';
import { EVENT_TYPES, EventHelpers } from './services/EventTypes';
import './App.css';

// Lazy load micro-frontends
const ProductsApp = lazy(() => import('products/ProductsApp'));

// Initialize global services
window.eventBus = new EventBus();
window.sharedState = new SharedState();
window.routingOrchestrator = new RoutingOrchestrator();
window.router = {
  navigate: (path, options = {}) => {
    if (options.replace) {
      window.history.replaceState(options.state || {}, '', path);
    } else {
      window.history.pushState(options.state || {}, '', path);
    }
    window.dispatchEvent(new PopStateEvent('popstate'));
  },
  getCurrentRoute: () => {
    const path = window.location.pathname;
    const params = {};
    const query = Object.fromEntries(new URLSearchParams(window.location.search));
    
    let microFrontend = 'container';
    if (path.startsWith('/products')) microFrontend = 'products';
    else if (path.startsWith('/profile')) microFrontend = 'profile';
    else if (path.startsWith('/dashboard')) microFrontend = 'dashboard';
    
    return { path, params, query, microFrontend };
  }
};

function App() {
  const [notifications, setNotifications] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [theme, setTheme] = useState('light');

  useEffect(() => {
    // Register routes with the routing orchestrator
    window.routingOrchestrator.registerRoute('/', {
      title: 'Home',
      mfe: 'container',
      component: 'HomePage'
    });
    
    window.routingOrchestrator.registerRoute('/products', {
      title: 'Products',
      mfe: 'products',
      component: 'ProductsApp'
    });
    
    window.routingOrchestrator.registerRoute('/profile', {
      title: 'Profile',
      mfe: 'profile',
      component: 'ProfileApp'
    });
    
    window.routingOrchestrator.registerRoute('/dashboard', {
      title: 'Dashboard',
      mfe: 'dashboard',
      component: 'DashboardApp'
    });

    // Subscribe to global events
    const unsubscribeNotifications = window.eventBus?.subscribe('NOTIFICATION_SHOW', (event) => {
      const newNotification = {
        id: Date.now(),
        ...event.payload,
        timestamp: new Date().toISOString()
      };
      setNotifications(prev => [...prev, newNotification]);
      
      // Auto-hide after 5 seconds
      setTimeout(() => {
        removeNotification(newNotification.id);
      }, 5000);
    });

    const unsubscribeLoading = window.eventBus?.subscribe('LOADING_START', (event) => {
      setLoading(true);
    });

    const unsubscribeLoadingEnd = window.eventBus?.subscribe('LOADING_END', (event) => {
      setLoading(false);
    });

    const unsubscribeTheme = window.eventBus?.subscribe('THEME_CHANGED', (event) => {
      setTheme(event.payload.theme);
      document.documentElement.className = event.payload.theme === 'dark' ? 'dark' : '';
    });

    // Cleanup subscriptions
    return () => {
      unsubscribeNotifications();
      unsubscribeLoading();
      unsubscribeLoadingEnd();
      unsubscribeTheme();
    };
  }, []);

  const removeNotification = (id) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
    window.eventBus?.publish({
      type: 'NOTIFICATION_HIDE',
      payload: { id },
      source: 'container'
    });
  };

  return (
    <Router>
      <div className={`min-h-screen transition-colors duration-200 ${
        theme === 'dark' ? 'bg-gray-900 text-white' : 'bg-gray-50 text-gray-900'
      }`}>
        {/* Global Loading Indicator */}
        {isLoading && (
          <div className="fixed top-0 left-0 w-full h-1 bg-blue-500 z-50">
            <div className="h-full bg-blue-600 animate-pulse"></div>
          </div>
        )}
        
        {/* Global Notifications */}
        <div className="fixed top-4 right-4 z-40 space-y-2">
          {notifications.map(notification => (
            <div
              key={notification.id}
              className={`p-4 rounded-lg shadow-lg max-w-sm ${
                notification.type === 'error' ? 'bg-red-500 text-white' :
                notification.type === 'warning' ? 'bg-yellow-500 text-white' :
                notification.type === 'success' ? 'bg-green-500 text-white' :
                'bg-blue-500 text-white'
              }`}
            >
              <div className="flex justify-between items-start">
                <div>
                  {notification.title && (
                    <h4 className="font-semibold mb-1">{notification.title}</h4>
                  )}
                  <p className="text-sm">{notification.message}</p>
                </div>
                <button
                  onClick={() => removeNotification(notification.id)}
                  className="ml-2 text-white hover:text-gray-200"
                >
                  ×
                </button>
              </div>
            </div>
          ))}
        </div>
        
        <Navigation />
        <main className="container mx-auto px-4 py-8">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route 
              path="/products/*" 
              element={
                <Suspense fallback={<div className="flex justify-center items-center h-64"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div></div>}>
                  <ProductsApp />
                </Suspense>
              } 
            />
            <Route 
              path="/profile/*" 
              element={<ProfileWrapper />} 
            />
            <Route 
              path="/dashboard/*" 
              element={<DashboardWrapper />} 
            />
            <Route path="*" element={<div className="text-center py-16"><h1 className="text-4xl font-bold text-slate-600">404 - Page Not Found</h1></div>} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;