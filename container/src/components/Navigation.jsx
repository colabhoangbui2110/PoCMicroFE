import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { EVENT_TYPES, EventHelpers } from '../services/EventTypes';

const Navigation = () => {
  const location = useLocation();
  const [user, setUser] = useState(null);
  const [cart, setCart] = useState({ items: [], total: 0 });
  const [theme, setTheme] = useState('light');
  const [breadcrumbs, setBreadcrumbs] = useState([]);

  useEffect(() => {
    // Subscribe to shared state changes
    const unsubscribeUser = window.sharedState?.subscribe('user', setUser);
    const unsubscribeCart = window.sharedState?.subscribe('cart', setCart);
    const unsubscribeTheme = window.sharedState?.subscribe('theme', setTheme);

    // Load initial state
    if (window.sharedState) {
      setUser(window.sharedState.get('user'));
      setCart(window.sharedState.get('cart'));
      setTheme(window.sharedState.get('theme'));
    }

    // Subscribe to route changes to update breadcrumbs
    const unsubscribeRoute = window.eventBus?.subscribe('NAVIGATION_ROUTE_CHANGED', (event) => {
      if (window.routingOrchestrator) {
        setBreadcrumbs(window.routingOrchestrator.getBreadcrumbs());
      }
    });

    // Initial breadcrumb setup
    if (window.routingOrchestrator) {
      setBreadcrumbs(window.routingOrchestrator.getBreadcrumbs());
    }

    return () => {
      unsubscribeUser?.();
      unsubscribeCart?.();
      unsubscribeTheme?.();
      unsubscribeRoute?.();
    };
  }, []);

  // Update route when location changes
  useEffect(() => {
    if (window.routingOrchestrator) {
      window.routingOrchestrator.currentRoute = location.pathname;
      setBreadcrumbs(window.routingOrchestrator.getBreadcrumbs());
    }
  }, [location.pathname]);

  const isActive = (path) => {
    return location.pathname === path || location.pathname.startsWith(path + '/');
  };

  const handleThemeToggle = () => {
    const newTheme = theme === 'light' ? 'dark' : 'light';
    EventHelpers.emitThemeChange(newTheme);
  };

  const handleLogout = () => {
    EventHelpers.emitUserLogout();
    EventHelpers.emitNotification('You have been logged out', 'info', 5000);
  };

  return (
    <nav className={`shadow-sm border-b transition-colors duration-200 ${
      theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
    }`}>
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center space-x-8">
            <Link to="/" className={`text-xl font-bold ${
              theme === 'dark' ? 'text-white' : 'text-gray-900'
            }`}>
              MFE PoC
            </Link>
            
            <div className="flex space-x-6">
              <Link
                to="/"
                className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                  location.pathname === '/' 
                    ? (theme === 'dark' ? 'bg-blue-900 text-blue-300' : 'bg-blue-100 text-blue-700')
                    : (theme === 'dark' ? 'text-gray-300 hover:text-white hover:bg-gray-700' : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50')
                }`}
              >
                Home
              </Link>
              
              <Link
                to="/products"
                className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                  isActive('/products') 
                    ? (theme === 'dark' ? 'bg-blue-900 text-blue-300' : 'bg-blue-100 text-blue-700')
                    : (theme === 'dark' ? 'text-gray-300 hover:text-white hover:bg-gray-700' : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50')
                }`}
              >
                Products
              </Link>
              
              <Link
                to="/profile"
                className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                  isActive('/profile') 
                    ? (theme === 'dark' ? 'bg-blue-900 text-blue-300' : 'bg-blue-100 text-blue-700')
                    : (theme === 'dark' ? 'text-gray-300 hover:text-white hover:bg-gray-700' : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50')
                }`}
              >
                Profile
              </Link>
              
              <Link
                to="/dashboard"
                className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                  isActive('/dashboard') 
                    ? (theme === 'dark' ? 'bg-blue-900 text-blue-300' : 'bg-blue-100 text-blue-700')
                    : (theme === 'dark' ? 'text-gray-300 hover:text-white hover:bg-gray-700' : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50')
                }`}
              >
                Dashboard
              </Link>
            </div>
          </div>
          
          <div className="flex items-center space-x-4">
            {/* Cart Info */}
            <div className={`text-sm ${
              theme === 'dark' ? 'text-gray-300' : 'text-gray-600'
            }`}>
              🛒 {cart.items.length} (${cart.total.toFixed(2)})
            </div>
            
            {/* User Info */}
            <div className={`text-sm ${
              theme === 'dark' ? 'text-gray-300' : 'text-gray-600'
            }`}>
              {user ? (
                <div className="flex items-center space-x-2">
                  <span>👤 {user.name || 'User'}</span>
                  <button
                    onClick={handleLogout}
                    className="text-xs px-2 py-1 bg-red-500 text-white rounded hover:bg-red-600 transition-colors"
                  >
                    Logout
                  </button>
                </div>
              ) : (
                <span>👤 Guest</span>
              )}
            </div>
            
            {/* Theme Toggle */}
            <button
              onClick={handleThemeToggle}
              className={`p-2 rounded-md transition-colors ${
                theme === 'dark' 
                  ? 'text-yellow-400 hover:bg-gray-700' 
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
              title="Toggle theme"
            >
              {theme === 'dark' ? '☀️' : '🌙'}
            </button>
          </div>
        </div>
        
        {/* Breadcrumbs */}
        {breadcrumbs.length > 1 && (
          <div className={`px-4 py-2 text-sm border-t ${
            theme === 'dark' ? 'border-gray-700 text-gray-400' : 'border-gray-200 text-gray-500'
          }`}>
            {breadcrumbs.map((crumb, index) => (
              <span key={crumb.path}>
                {index > 0 && <span className="mx-2">/</span>}
                {index === breadcrumbs.length - 1 ? (
                  <span className={theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}>
                    {crumb.label}
                  </span>
                ) : (
                  <Link 
                    to={crumb.path} 
                    className={`hover:underline ${
                      theme === 'dark' ? 'text-blue-400 hover:text-blue-300' : 'text-blue-600 hover:text-blue-800'
                    }`}
                  >
                    {crumb.label}
                  </Link>
                )}
              </span>
            ))}
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navigation;