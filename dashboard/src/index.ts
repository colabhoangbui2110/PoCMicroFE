// Load polyfills first - MUST be before any other imports
import './polyfills';
import { platformBrowserDynamic } from '@angular/platform-browser-dynamic';
import { AppModule } from './app.module';

// Mount function for container integration
export function mount(element: HTMLElement, props: any = {}) {
  const { onNavigate, onUserUpdate, onCartUpdate } = props;

  // Ensure we have an app-root element
  let appRoot: HTMLElement;
  if (element.tagName.toLowerCase() === 'app-root') {
    appRoot = element;
  } else {
    // Look for existing app-root in the element
    const existingAppRoot = element.querySelector('app-root');
    if (existingAppRoot) {
      appRoot = existingAppRoot as HTMLElement;
    } else {
      // Create new app-root and append to element
      appRoot = document.createElement('app-root');
      element.appendChild(appRoot);
    }
  }

  // Store navigation callback for use in components
  if (onNavigate) {
    (window as any).dashboardNavigate = onNavigate;
  }
  if (onUserUpdate) {
    (window as any).dashboardUserUpdate = onUserUpdate;
  }
  if (onCartUpdate) {
    (window as any).dashboardCartUpdate = onCartUpdate;
  }

  // Check if Angular is already bootstrapped
  if ((window as any).dashboardBootstrapped) {
    console.log('Dashboard already bootstrapped');
    return {
      onParentNavigate: (pathname: string) => {
        console.log('Dashboard navigating to:', pathname);
      },
      onUnmount: () => {
        console.log('Dashboard unmounting');
      }
    };
  }

  // Bootstrap Angular application with detailed error handling
  try {
    platformBrowserDynamic()
      .bootstrapModule(AppModule)
      .then((moduleRef) => {
        // Store module reference for cleanup
        (appRoot as any).__angularModuleRef = moduleRef;
        (window as any).dashboardBootstrapped = true;
        console.log('Angular Dashboard app bootstrapped successfully');
      })
      .catch((err) => {
        console.error('Error starting Dashboard app:', err);
        console.error('Error stack:', err.stack);
        console.error('Error details:', JSON.stringify(err, Object.getOwnPropertyNames(err)));
        // Try to display error in the element
        appRoot.innerHTML = `<div class="p-4 text-red-600">Error loading dashboard: ${err.message || err.toString()}<br><small>${err.stack ? err.stack.substring(0, 200) + '...' : ''}</small></div>`;
      });
  } catch (syncErr: any) {
    console.error('Synchronous error during bootstrap:', syncErr);
    appRoot.innerHTML = `<div class="p-4 text-red-600">Sync error: ${syncErr.message || syncErr.toString()}</div>`;
  }

  return {
    onParentNavigate: (pathname: string) => {
      // Handle navigation from parent
      console.log('Dashboard navigating to:', pathname);
    },
    onUnmount: () => {
      // Cleanup when unmounting
      const moduleRef = (element as any).__angularModuleRef;
      if (moduleRef) {
        moduleRef.destroy();
      }
    },
  };
}

// Export mount function for Module Federation
console.log('Dashboard index.ts loaded');

// Bootstrap logic - execute immediately in development
console.log('Bootstrap loaded - NODE_ENV:', process.env.NODE_ENV);

// Auto-mount in development mode if dashboard-root exists
if (process.env.NODE_ENV === 'development') {
  const dashboardRoot = document.getElementById('dashboard-root');
  if (dashboardRoot) {
    console.log('Auto-mounting dashboard in development mode');
    mount(dashboardRoot);
  } else {
    console.log('dashboard-root not found, waiting for manual mount');
  }
}