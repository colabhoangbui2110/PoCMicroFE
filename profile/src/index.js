import { createApp } from 'vue';
import { createRouter, createMemoryHistory } from 'vue-router';
import ProfileApp from './ProfileApp.vue';
import './index.css';

// Define mount function for container integration
const mount = (el, { onNavigate, initialPath, isSignedIn = false, user = null } = {}) => {
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      {
        path: '/',
        name: 'Profile',
        component: () => import('./components/UserProfile.vue')
      },
      {
        path: '/settings',
        name: 'Settings',
        component: () => import('./components/UserSettings.vue')
      },
      {
        path: '/auth',
        name: 'Auth',
        component: () => import('./components/AuthForm.vue')
      }
    ]
  });

  const app = createApp(ProfileApp, {
    isSignedIn,
    user,
    onNavigate
  });
  
  app.use(router);
  app.mount(el);

  return {
    onParentNavigate({ pathname }) {
      const nextPathname = pathname.replace('/profile', '');
      if (nextPathname !== router.currentRoute.value.path) {
        router.push(nextPathname || '/');
      }
    },
    unmount() {
      app.unmount();
    }
  };
};

// Development mode - mount immediately
if (process.env.NODE_ENV === 'development') {
  const devRoot = document.querySelector('#profile-root');
  if (devRoot) {
    mount(devRoot, {
      isSignedIn: true,
      user: {
        id: '1',
        name: 'John Doe',
        email: 'john.doe@example.com',
        avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face'
      }
    });
  }
}

export { mount };