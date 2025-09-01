import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { EventHelpers } from '../services/EventTypes';

const HomePage = () => {
  const [user, setUser] = useState(null);
  const [cartItems, setCartItems] = useState([]);
  const [theme, setTheme] = useState('light');

  useEffect(() => {
    // Subscribe to shared state changes
    const unsubscribeUser = window.eventBus?.subscribe('USER_LOGIN', (event) => {
      setUser(event.payload.user);
    });

    const unsubscribeUserLogout = window.eventBus?.subscribe('USER_LOGOUT', (event) => {
      setUser(null);
    });

    const unsubscribeCart = window.eventBus?.subscribe('CART_UPDATED', (event) => {
      setCartItems(event.payload.items || []);
    });

    const unsubscribeTheme = window.eventBus?.subscribe('THEME_CHANGED', (event) => {
      setTheme(event.payload.theme);
    });

    // Load initial state
    setUser(window.sharedState.get('user'));
    setCartItems(window.sharedState.get('cart')?.items || []);
    setTheme(window.sharedState.get('theme'));

    // Emit analytics page view event
    EventHelpers.emitAnalyticsTrack('page_view', { page: 'home', mfe: 'container' });

    return () => {
      unsubscribeUser?.();
      unsubscribeUserLogout?.();
      unsubscribeCart?.();
      unsubscribeTheme?.();
    };
  }, []);

  const handleThemeToggle = () => {
    const newTheme = theme === 'light' ? 'dark' : 'light';
    EventHelpers.emitThemeChange(newTheme);
  };

  const handleTestNotification = () => {
    EventHelpers.emitNotification(
      'This is a test notification from the home page!',
      'success',
      5000
    );
  };

  const handleNavigate = (path) => {
    EventHelpers.emitNavigationChange(window.location.pathname, path, 'container');
  };

  return (
    <div className="text-center">
      <h1 className="text-4xl font-bold mb-8">
        Micro-Frontend PoC
      </h1>
      
      <p className="text-xl mb-8 opacity-75">
        Welcome to our comprehensive micro-frontend demonstration
      </p>

      {/* User Status */}
      <div className="mb-8 p-4 rounded-lg bg-opacity-10 bg-blue-500">
        <h3 className="text-lg font-semibold mb-2">Current Status</h3>
        <div className="flex justify-center space-x-6 text-sm">
          <span>User: {user ? user.name || 'Authenticated' : 'Guest'}</span>
          <span>Cart: {cartItems.length} items</span>
          <span>Theme: {theme}</span>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="mb-8 flex justify-center space-x-4">
        <button
          onClick={handleThemeToggle}
          className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors"
        >
          Toggle Theme
        </button>
        <button
          onClick={handleTestNotification}
          className="px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600 transition-colors"
        >
          Test Notification
        </button>
      </div>

      {/* Micro-Frontend Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto">
        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md hover:shadow-lg transition-shadow">
          <div className="text-blue-500 text-4xl mb-4">🛍️</div>
          <h2 className="text-xl font-semibold mb-2">Products MFE</h2>
          <p className="text-gray-600 dark:text-gray-300 mb-4">
            React 18 micro-frontend with product catalog, shopping cart, and real-time updates
          </p>
          <div className="space-y-2">
            <Link 
              to="/products" 
              className="block w-full px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors"
            >
              Browse Products
            </Link>
            <button
              onClick={() => handleNavigate('/products')}
              className="block w-full px-4 py-2 bg-blue-100 text-blue-700 rounded hover:bg-blue-200 transition-colors"
            >
              Navigate via Event Bus
            </button>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md hover:shadow-lg transition-shadow">
          <div className="text-green-500 text-4xl mb-4">👤</div>
          <h2 className="text-xl font-semibold mb-2">Profile MFE</h2>
          <p className="text-gray-600 dark:text-gray-300 mb-4">
            Vue 3 micro-frontend with user management, authentication, and profile settings
          </p>
          <div className="space-y-2">
            <Link 
              to="/profile" 
              className="block w-full px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600 transition-colors"
            >
              Manage Profile
            </Link>
            <button
              onClick={() => handleNavigate('/profile')}
              className="block w-full px-4 py-2 bg-green-100 text-green-700 rounded hover:bg-green-200 transition-colors"
            >
              Navigate via Event Bus
            </button>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md hover:shadow-lg transition-shadow">
          <div className="text-purple-500 text-4xl mb-4">📊</div>
          <h2 className="text-xl font-semibold mb-2">Dashboard MFE</h2>
          <p className="text-gray-600 dark:text-gray-300 mb-4">
            Angular 16 micro-frontend with analytics, reporting, and data visualization
          </p>
          <div className="space-y-2">
            <Link 
              to="/dashboard" 
              className="block w-full px-4 py-2 bg-purple-500 text-white rounded hover:bg-purple-600 transition-colors"
            >
              View Dashboard
            </Link>
            <button
              onClick={() => handleNavigate('/dashboard')}
              className="block w-full px-4 py-2 bg-purple-100 text-purple-700 rounded hover:bg-purple-200 transition-colors"
            >
              Navigate via Event Bus
            </button>
          </div>
        </div>
      </div>

      {/* Communication Features */}
      <div className="mt-12 max-w-4xl mx-auto">
        <h3 className="text-2xl font-bold mb-6">Communication Features</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
            <h4 className="text-lg font-semibold mb-3">🔄 Event Bus</h4>
            <ul className="text-left space-y-2 text-sm text-gray-600 dark:text-gray-300">
              <li>• Cross-MFE messaging</li>
              <li>• Event validation & debugging</li>
              <li>• Error handling & recovery</li>
              <li>• Event history tracking</li>
            </ul>
          </div>
          
          <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
            <h4 className="text-lg font-semibold mb-3">🗃️ Shared State</h4>
            <ul className="text-left space-y-2 text-sm text-gray-600 dark:text-gray-300">
              <li>• Global state management</li>
              <li>• Persistent storage</li>
              <li>• Real-time synchronization</li>
              <li>• State change notifications</li>
            </ul>
          </div>
          
          <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
            <h4 className="text-lg font-semibold mb-3">🧭 Routing Orchestrator</h4>
            <ul className="text-left space-y-2 text-sm text-gray-600 dark:text-gray-300">
              <li>• Centralized navigation</li>
              <li>• Route registration</li>
              <li>• Browser history management</li>
              <li>• Breadcrumb generation</li>
            </ul>
          </div>
          
          <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
            <h4 className="text-lg font-semibold mb-3">🎨 Theme System</h4>
            <ul className="text-left space-y-2 text-sm text-gray-600 dark:text-gray-300">
              <li>• Global theme switching</li>
              <li>• Dark/light mode support</li>
              <li>• Cross-MFE synchronization</li>
              <li>• Persistent preferences</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HomePage;