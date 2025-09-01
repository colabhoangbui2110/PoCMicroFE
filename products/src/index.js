import React from 'react';
import ReactDOM from 'react-dom/client';
import ProductsApp from './ProductsApp';
import './index.css';

// Mount function to start up the app
const mount = (el, { onNavigate, currentPathname, onAddToCart, onRemoveFromCart } = {}) => {
  const root = ReactDOM.createRoot(el);
  
  root.render(
    <ProductsApp 
      onNavigate={onNavigate}
      currentPathname={currentPathname}
      onAddToCart={onAddToCart}
      onRemoveFromCart={onRemoveFromCart}
    />
  );
  
  return {
    onParentNavigate({ pathname: nextPathname }) {
      const { pathname } = window.location;
      if (pathname !== nextPathname) {
        window.history.pushState({}, '', nextPathname);
      }
    },
  };
};

// If we are in development and in isolation, call mount immediately
if (process.env.NODE_ENV === 'development') {
  const devRoot = document.querySelector('#products-root');
  
  if (devRoot) {
    mount(devRoot, { currentPathname: window.location.pathname });
  }
}

// We are running through container and we should export the mount function
export { mount };