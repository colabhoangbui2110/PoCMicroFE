import './polyfills';
import { mount } from './index';

// Bootstrap execution - always run in development
console.log('Bootstrap loaded, NODE_ENV:', process.env.NODE_ENV);
console.log('Looking for dashboard-root element...');

const devRoot = document.getElementById('dashboard-root');
console.log('Found devRoot:', devRoot);

if (devRoot) {
  console.log('Calling mount function from bootstrap...');
  try {
    const result = mount(devRoot);
    console.log('Development mount completed successfully', result);
  } catch (err: any) {
    console.error('Development mount failed:', err);
  }
} else {
  console.error('dashboard-root element not found!');
}

// Export for Module Federation
export { mount };