<template>
  <div class="profile-app">
    <!-- Profile Navigation -->
    <nav class="profile-nav bg-white shadow-sm border-b border-gray-200">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex justify-between items-center h-16">
          <div class="flex items-center space-x-8">
            <h1 class="text-xl font-semibold text-gray-900">Profile</h1>
            <div class="hidden md:flex space-x-6">
              <router-link
                to="/"
                class="nav-link"
                :class="{ 'active': $route.path === '/' }"
              >
                Profile
              </router-link>
              <router-link
                to="/settings"
                class="nav-link"
                :class="{ 'active': $route.path === '/settings' }"
              >
                Settings
              </router-link>
              <router-link
                v-if="!isSignedIn"
                to="/auth"
                class="nav-link"
                :class="{ 'active': $route.path === '/auth' }"
              >
                Sign In
              </router-link>
            </div>
          </div>
          
          <!-- User Info -->
          <div v-if="isSignedIn && user" class="flex items-center space-x-3">
            <img
              :src="user.avatar"
              :alt="user.name"
              class="w-8 h-8 rounded-full object-cover"
              @error="handleAvatarError"
            />
            <span class="text-sm font-medium text-gray-700">{{ user.name }}</span>
          </div>
        </div>
      </div>
    </nav>

    <!-- Main Content -->
    <main class="profile-content">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <!-- Breadcrumb -->
        <nav class="breadcrumb mb-6" aria-label="Breadcrumb">
          <ol class="flex items-center space-x-2 text-sm text-gray-500">
            <li>
              <button
                @click="navigateToContainer"
                class="hover:text-gray-700 transition-colors"
              >
                Home
              </button>
            </li>
            <li class="flex items-center">
              <svg class="w-4 h-4 mx-2" fill="currentColor" viewBox="0 0 20 20">
                <path fill-rule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clip-rule="evenodd" />
              </svg>
              <span class="text-gray-900 font-medium">{{ currentPageTitle }}</span>
            </li>
          </ol>
        </nav>

        <!-- Router View -->
        <div class="profile-router-view">
          <router-view 
            :is-signed-in="isSignedIn"
            :user="user"
            @sign-in="handleSignIn"
            @sign-out="handleSignOut"
            @update-user="handleUpdateUser"
            @navigate="handleNavigate"
          />
        </div>
      </div>
    </main>
  </div>
</template>

<script>
import { ref, computed, onMounted, onUnmounted } from 'vue';
import { useRoute } from 'vue-router';

export default {
  name: 'ProfileApp',
  props: {
    isSignedIn: {
      type: Boolean,
      default: false
    },
    user: {
      type: Object,
      default: null
    },
    onNavigate: {
      type: Function,
      default: null
    }
  },
  setup(props) {
    const route = useRoute();
    const currentUser = ref(props.user);
    const signedIn = ref(props.isSignedIn);
    const eventBus = ref(null);
    const sharedState = ref(null);

    // Computed properties
    const currentPageTitle = computed(() => {
      const routeNames = {
        '/': 'Profile',
        '/settings': 'Settings',
        '/auth': 'Authentication'
      };
      return routeNames[route.path] || 'Profile';
    });

    // Methods
    const handleAvatarError = (event) => {
      event.target.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzIiIGhlaWdodD0iMzIiIHZpZXdCb3g9IjAgMCAzMiAzMiIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPGNpcmNsZSBjeD0iMTYiIGN5PSIxNiIgcj0iMTYiIGZpbGw9IiNGM0Y0RjYiLz4KPHN2ZyB3aWR0aD0iMTYiIGhlaWdodD0iMTYiIHZpZXdCb3g9IjAgMCAxNiAxNiIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIiB4PSI4IiB5PSI4Ij4KPHN2ZyB3aWR0aD0iMTYiIGhlaWdodD0iMTYiIHZpZXdCb3g9IjAgMCAxNiAxNiIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHBhdGggZD0iTTggMTBDMTAuMjA5MSAxMCAxMiA4LjIwOTEgMTIgNkMxMiAzLjc5MDkgMTAuMjA5MSAyIDggMkM1Ljc5MDkgMiA0IDMuNzkwOSA0IDZDNCA4LjIwOTEgNS43OTA5IDEwIDggMTBaIiBmaWxsPSIjOUI5QkEwIi8+CjxwYXRoIGQ9Ik0yIDEzQzIgMTEuMzQzMSAzLjM0MzEgMTAgNSAxMEgxMUMxMi42NTY5IDEwIDE0IDExLjM0MzEgMTQgMTNWMTRIMlYxM1oiIGZpbGw9IiM5QjlCQTAiLz4KPC9zdmc+Cjwvc3ZnPgo=';
    };

    const navigateToContainer = () => {
      if (props.onNavigate) {
        props.onNavigate({ pathname: '/' });
      }
    };

    const handleSignIn = (userData) => {
      signedIn.value = true;
      currentUser.value = userData;
      
      // Update shared state
      if (sharedState.value) {
        sharedState.value.set('user', userData);
        sharedState.value.set('isAuthenticated', true);
      }
      
      // Publish event
      if (eventBus.value) {
        eventBus.value.publish('user:signin', userData);
      }
    };

    const handleSignOut = () => {
      signedIn.value = false;
      currentUser.value = null;
      
      // Update shared state
      if (sharedState.value) {
        sharedState.value.set('user', null);
        sharedState.value.set('isAuthenticated', false);
      }
      
      // Publish event
      if (eventBus.value) {
        eventBus.value.publish('user:signout', {});
      }
    };

    const handleUpdateUser = (userData) => {
      currentUser.value = { ...currentUser.value, ...userData };
      
      // Update shared state
      if (sharedState.value) {
        sharedState.value.set('user', currentUser.value);
      }
      
      // Publish event
      if (eventBus.value) {
        eventBus.value.publish('user:update', currentUser.value);
      }
    };

    const handleNavigate = (path) => {
      if (props.onNavigate) {
        props.onNavigate({ pathname: path });
      }
    };

    // Lifecycle
    onMounted(() => {
      // Access global services from container
      if (window.EventBus) {
        eventBus.value = window.EventBus;
        
        // Subscribe to relevant events
        eventBus.value.subscribe('user:signout', () => {
          handleSignOut();
        });
      }
      
      if (window.SharedState) {
        sharedState.value = window.SharedState;
        
        // Sync with shared state
        const sharedUser = sharedState.value.get('user');
        const isAuth = sharedState.value.get('isAuthenticated');
        
        if (sharedUser && isAuth) {
          signedIn.value = true;
          currentUser.value = sharedUser;
        }
      }
    });

    return {
      currentUser,
      signedIn,
      currentPageTitle,
      handleAvatarError,
      navigateToContainer,
      handleSignIn,
      handleSignOut,
      handleUpdateUser,
      handleNavigate
    };
  }
};
</script>

<style scoped>
.profile-app {
  @apply min-h-screen bg-gray-50;
}

.profile-nav {
  @apply sticky top-0 z-40;
}

.nav-link {
  @apply text-gray-600 hover:text-gray-900 px-3 py-2 rounded-md text-sm font-medium transition-colors duration-200;
}

.nav-link.active {
  @apply text-blue-600 bg-blue-50;
}

.breadcrumb {
  @apply text-sm;
}

.profile-router-view {
  @apply transition-all duration-300 ease-in-out;
}
</style>