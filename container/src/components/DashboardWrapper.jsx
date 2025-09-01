import React, { useRef, useEffect, useState } from 'react';

const DashboardWrapper = () => {
  const ref = useRef(null);
  const mountedRef = useRef(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const mount = async () => {
      try {
        if (mountedRef.current || !ref.current) return;

        console.log('Loading dashboard module...');
        const dashboardModule = await import('dashboard/DashboardApp');
        console.log('Dashboard module loaded:', dashboardModule);

        let mountFunction;
        if (dashboardModule.mount) {
          mountFunction = dashboardModule.mount;
        } else if (dashboardModule.default && dashboardModule.default.mount) {
          mountFunction = dashboardModule.default.mount;
        } else if (dashboardModule.default && typeof dashboardModule.default === 'function') {
          mountFunction = dashboardModule.default;
        } else {
          console.error('No mount function found in dashboard module:', Object.keys(dashboardModule));
          setError('Dashboard module does not export a mount function');
          return;
        }

        console.log('Mounting dashboard with function:', mountFunction);
        
        // Pass the container element directly to the mount function
        // The mount function will handle creating app-root if needed
        const mountResult = mountFunction(ref.current, {
          onNavigate: (pathname) => {
            console.log('Dashboard requesting navigation to:', pathname);
            // Handle navigation from dashboard
            if (pathname.startsWith('/')) {
              window.history.pushState({}, '', pathname);
              window.dispatchEvent(new PopStateEvent('popstate'));
            }
          },
          onUserUpdate: (user) => {
            console.log('Dashboard user update:', user);
            // Handle user updates from dashboard
          },
          onCartUpdate: (cart) => {
            console.log('Dashboard cart update:', cart);
            // Handle cart updates from dashboard
          }
        });

        mountedRef.current = true;
        console.log('Dashboard mounted successfully:', mountResult);
      } catch (err) {
        console.error('Error loading dashboard:', err);
        setError(`Failed to load dashboard: ${err.message}`);
      }
    };

    mount();

    // Cleanup function
    return () => {
      if (ref.current && mountedRef.current) {
        // Clear the mounted content
        ref.current.innerHTML = '';
        mountedRef.current = false;
      }
    };
  }, []);

  // Handle route changes within the dashboard section
  useEffect(() => {
    const handlePopState = () => {
      if (window.location.pathname.startsWith('/dashboard')) {
        // Let the Angular router handle internal navigation
        const dashboardPath = window.location.pathname.replace('/dashboard', '') || '/';
        // The Angular app should handle this internally
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  if (error) {
    return (
      <div className="dashboard-wrapper min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-red-600 mb-4">Dashboard Loading Error</h2>
          <p className="text-gray-600">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div 
      ref={ref} 
      className="dashboard-wrapper min-h-screen"
      style={{ width: '100%', height: '100%' }}
    />
  );
};

export default DashboardWrapper;