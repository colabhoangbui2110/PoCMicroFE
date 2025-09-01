import React, { useRef, useEffect } from 'react';

const ProfileWrapper = () => {
  const ref = useRef(null);
  const mountedRef = useRef(false);

  useEffect(() => {
    const mount = async () => {
      if (ref.current && !mountedRef.current) {
        try {
          // Import the Profile micro-frontend module
          const profileModule = await import('profile/ProfileApp');
          console.log('Profile module:', profileModule);
          console.log('Profile module keys:', Object.keys(profileModule));
          
          // Get the mount function (could be default export or named export)
          const mount = profileModule.mount || profileModule.default?.mount || profileModule.default;
          
          // Mount the Vue app to our ref element
          mount(ref.current, {
            routingStrategy: 'memory',
            initialPath: window.location.pathname.replace('/profile', '') || '/',
            onNavigate: ({ pathname: nextPathname }) => {
              const newPath = `/profile${nextPathname}`;
              if (window.location.pathname !== newPath) {
                window.history.pushState({}, '', newPath);
              }
            },
          });
          
          mountedRef.current = true;
        } catch (error) {
          console.error('Failed to mount Profile micro-frontend:', error);
          // Fallback content
          if (ref.current) {
            ref.current.innerHTML = `
              <div class="flex justify-center items-center h-64">
                <div class="text-center">
                  <h2 class="text-xl font-semibold text-red-600 mb-2">Profile Loading Error</h2>
                  <p class="text-gray-600">Unable to load the Profile micro-frontend.</p>
                  <p class="text-sm text-gray-500 mt-2">Error: ${error.message}</p>
                </div>
              </div>
            `;
          }
        }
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

  // Handle route changes within the profile section
  useEffect(() => {
    const handlePopState = () => {
      if (window.location.pathname.startsWith('/profile')) {
        // Let the Vue router handle internal navigation
        const profilePath = window.location.pathname.replace('/profile', '') || '/';
        // The Vue app should handle this internally
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  return (
    <div 
      ref={ref} 
      className="profile-wrapper min-h-screen"
      style={{ width: '100%', height: '100%' }}
    />
  );
};

export default ProfileWrapper;