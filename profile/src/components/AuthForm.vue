<template>
  <div class="auth-form">
    <div class="max-w-md mx-auto bg-white rounded-lg shadow-md p-8">
      <!-- Auth Header -->
      <div class="text-center mb-8">
        <h1 class="text-3xl font-bold text-gray-900 mb-2">
          {{ isSignUp ? 'Create Account' : 'Sign In' }}
        </h1>
        <p class="text-gray-600">
          {{ isSignUp ? 'Join us today and start your journey' : 'Welcome back! Please sign in to your account' }}
        </p>
      </div>

      <!-- Auth Form -->
      <form @submit.prevent="handleSubmit" class="space-y-6">
        <!-- Name Fields (Sign Up Only) -->
        <div v-if="isSignUp" class="grid grid-cols-2 gap-4">
          <div>
            <label for="firstName" class="block text-sm font-medium text-gray-700 mb-1">
              First Name
            </label>
            <input
              id="firstName"
              v-model="form.firstName"
              type="text"
              required
              class="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              placeholder="John"
            />
          </div>
          <div>
            <label for="lastName" class="block text-sm font-medium text-gray-700 mb-1">
              Last Name
            </label>
            <input
              id="lastName"
              v-model="form.lastName"
              type="text"
              required
              class="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              placeholder="Doe"
            />
          </div>
        </div>

        <!-- Email Field -->
        <div>
          <label for="email" class="block text-sm font-medium text-gray-700 mb-1">
            Email Address
          </label>
          <input
            id="email"
            v-model="form.email"
            type="email"
            required
            class="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
            placeholder="john@example.com"
          />
        </div>

        <!-- Password Field -->
        <div>
          <label for="password" class="block text-sm font-medium text-gray-700 mb-1">
            Password
          </label>
          <div class="relative">
            <input
              id="password"
              v-model="form.password"
              :type="showPassword ? 'text' : 'password'"
              required
              class="w-full px-3 py-2 pr-10 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              placeholder="••••••••"
            />
            <button
              type="button"
              @click="showPassword = !showPassword"
              class="absolute inset-y-0 right-0 pr-3 flex items-center"
            >
              <svg
                v-if="showPassword"
                class="h-5 w-5 text-gray-400"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
              </svg>
              <svg
                v-else
                class="h-5 w-5 text-gray-400"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.878 9.878L3 3m6.878 6.878L21 21" />
              </svg>
            </button>
          </div>
        </div>

        <!-- Confirm Password (Sign Up Only) -->
        <div v-if="isSignUp">
          <label for="confirmPassword" class="block text-sm font-medium text-gray-700 mb-1">
            Confirm Password
          </label>
          <input
            id="confirmPassword"
            v-model="form.confirmPassword"
            type="password"
            required
            class="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
            placeholder="••••••••"
          />
        </div>

        <!-- Remember Me (Sign In Only) -->
        <div v-if="!isSignUp" class="flex items-center justify-between">
          <div class="flex items-center">
            <input
              id="rememberMe"
              v-model="form.rememberMe"
              type="checkbox"
              class="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
            />
            <label for="rememberMe" class="ml-2 block text-sm text-gray-700">
              Remember me
            </label>
          </div>
          <button
            type="button"
            @click="showForgotPassword = true"
            class="text-sm text-blue-600 hover:text-blue-500"
          >
            Forgot password?
          </button>
        </div>

        <!-- Terms and Conditions (Sign Up Only) -->
        <div v-if="isSignUp" class="flex items-center">
          <input
            id="acceptTerms"
            v-model="form.acceptTerms"
            type="checkbox"
            required
            class="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
          />
          <label for="acceptTerms" class="ml-2 block text-sm text-gray-700">
            I agree to the
            <a href="#" class="text-blue-600 hover:text-blue-500">Terms and Conditions</a>
            and
            <a href="#" class="text-blue-600 hover:text-blue-500">Privacy Policy</a>
          </label>
        </div>

        <!-- Error Message -->
        <div v-if="errorMessage" class="bg-red-50 border border-red-200 rounded-md p-4">
          <div class="flex">
            <svg class="w-5 h-5 text-red-400" fill="currentColor" viewBox="0 0 20 20">
              <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clip-rule="evenodd" />
            </svg>
            <div class="ml-3">
              <p class="text-sm font-medium text-red-800">{{ errorMessage }}</p>
            </div>
          </div>
        </div>

        <!-- Submit Button -->
        <button
          type="submit"
          :disabled="isLoading"
          class="w-full bg-blue-600 text-white py-2 px-4 rounded-md font-medium hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
        >
          {{ isLoading ? 'Processing...' : (isSignUp ? 'Create Account' : 'Sign In') }}
        </button>
      </form>

      <!-- Toggle Auth Mode -->
      <div class="mt-6 text-center">
        <p class="text-sm text-gray-600">
          {{ isSignUp ? 'Already have an account?' : "Don't have an account?" }}
          <button
            @click="toggleAuthMode"
            class="text-blue-600 hover:text-blue-500 font-medium ml-1"
          >
            {{ isSignUp ? 'Sign In' : 'Sign Up' }}
          </button>
        </p>
      </div>

      <!-- Social Login -->
      <div class="mt-6">
        <div class="relative">
          <div class="absolute inset-0 flex items-center">
            <div class="w-full border-t border-gray-300" />
          </div>
          <div class="relative flex justify-center text-sm">
            <span class="px-2 bg-white text-gray-500">Or continue with</span>
          </div>
        </div>

        <div class="mt-6 grid grid-cols-2 gap-3">
          <button
            @click="signInWithGoogle"
            class="w-full inline-flex justify-center py-2 px-4 border border-gray-300 rounded-md shadow-sm bg-white text-sm font-medium text-gray-500 hover:bg-gray-50"
          >
            <svg class="w-5 h-5" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
            </svg>
            <span class="ml-2">Google</span>
          </button>

          <button
            @click="signInWithGitHub"
            class="w-full inline-flex justify-center py-2 px-4 border border-gray-300 rounded-md shadow-sm bg-white text-sm font-medium text-gray-500 hover:bg-gray-50"
          >
            <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/>
            </svg>
            <span class="ml-2">GitHub</span>
          </button>
        </div>
      </div>
    </div>

    <!-- Forgot Password Modal -->
    <div v-if="showForgotPassword" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div class="bg-white rounded-lg p-6 max-w-md w-full mx-4">
        <h3 class="text-lg font-semibold text-gray-900 mb-4">Reset Password</h3>
        <p class="text-gray-600 mb-4">Enter your email address and we'll send you a link to reset your password.</p>
        <form @submit.prevent="resetPassword">
          <div class="mb-4">
            <label for="resetEmail" class="block text-sm font-medium text-gray-700 mb-1">
              Email Address
            </label>
            <input
              id="resetEmail"
              v-model="resetForm.email"
              type="email"
              required
              class="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              placeholder="john@example.com"
            />
          </div>
          <div class="flex justify-end space-x-3">
            <button
              type="button"
              @click="showForgotPassword = false"
              class="px-4 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              :disabled="isResetting"
              class="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
            >
              {{ isResetting ? 'Sending...' : 'Send Reset Link' }}
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- Success Message -->
    <div v-if="showSuccessMessage" class="fixed bottom-4 right-4 bg-green-600 text-white px-6 py-3 rounded-lg shadow-lg z-50">
      {{ successMessage }}
    </div>
  </div>
</template>

<script>
import { ref, reactive } from 'vue';

export default {
  name: 'AuthForm',
  emits: ['sign-in', 'navigate'],
  setup(props, { emit }) {
    const isSignUp = ref(false);
    const isLoading = ref(false);
    const isResetting = ref(false);
    const showPassword = ref(false);
    const showForgotPassword = ref(false);
    const showSuccessMessage = ref(false);
    const successMessage = ref('');
    const errorMessage = ref('');

    const form = reactive({
      firstName: '',
      lastName: '',
      email: '',
      password: '',
      confirmPassword: '',
      rememberMe: false,
      acceptTerms: false
    });

    const resetForm = reactive({
      email: ''
    });

    // Methods
    const showSuccess = (message) => {
      successMessage.value = message;
      showSuccessMessage.value = true;
      setTimeout(() => {
        showSuccessMessage.value = false;
      }, 3000);
    };

    const showError = (message) => {
      errorMessage.value = message;
      setTimeout(() => {
        errorMessage.value = '';
      }, 5000);
    };

    const validateForm = () => {
      if (isSignUp.value) {
        if (!form.firstName.trim() || !form.lastName.trim()) {
          showError('Please enter your first and last name');
          return false;
        }
        if (form.password !== form.confirmPassword) {
          showError('Passwords do not match');
          return false;
        }
        if (form.password.length < 6) {
          showError('Password must be at least 6 characters long');
          return false;
        }
        if (!form.acceptTerms) {
          showError('Please accept the terms and conditions');
          return false;
        }
      }
      
      if (!form.email.trim() || !form.password.trim()) {
        showError('Please enter your email and password');
        return false;
      }
      
      return true;
    };

    const handleSubmit = async () => {
      if (!validateForm()) return;
      
      isLoading.value = true;
      errorMessage.value = '';
      
      try {
        // Simulate API call
        await new Promise(resolve => setTimeout(resolve, 1500));
        
        if (isSignUp.value) {
          // Mock user creation
          const newUser = {
            id: Date.now(),
            name: `${form.firstName} ${form.lastName}`,
            email: form.email,
            avatar: `https://ui-avatars.com/api/?name=${form.firstName}+${form.lastName}&background=3B82F6&color=fff`,
            joinDate: new Date().toISOString().split('T')[0],
            phone: '',
            bio: ''
          };
          
          emit('sign-in', newUser);
          showSuccess('Account created successfully! Welcome aboard!');
        } else {
          // Mock user sign in
          const user = {
            id: 1,
            name: 'John Doe',
            email: form.email,
            avatar: 'https://ui-avatars.com/api/?name=John+Doe&background=3B82F6&color=fff',
            joinDate: '2023-01-15',
            phone: '+1 (555) 123-4567',
            bio: 'Software developer passionate about creating amazing user experiences.'
          };
          
          emit('sign-in', user);
          showSuccess('Welcome back!');
        }
        
        // Navigate to profile after successful auth
        setTimeout(() => {
          emit('navigate', '/profile');
        }, 1000);
        
      } catch (error) {
        showError('Authentication failed. Please try again.');
      } finally {
        isLoading.value = false;
      }
    };

    const toggleAuthMode = () => {
      isSignUp.value = !isSignUp.value;
      errorMessage.value = '';
      // Reset form
      Object.keys(form).forEach(key => {
        if (typeof form[key] === 'boolean') {
          form[key] = false;
        } else {
          form[key] = '';
        }
      });
    };

    const signInWithGoogle = async () => {
      try {
        // Simulate OAuth flow
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        const user = {
          id: 2,
          name: 'Jane Smith',
          email: 'jane.smith@gmail.com',
          avatar: 'https://ui-avatars.com/api/?name=Jane+Smith&background=EA4335&color=fff',
          joinDate: '2023-06-20',
          phone: '',
          bio: ''
        };
        
        emit('sign-in', user);
        showSuccess('Signed in with Google successfully!');
        
        setTimeout(() => {
          emit('navigate', '/profile');
        }, 1000);
      } catch (error) {
        showError('Google sign-in failed. Please try again.');
      }
    };

    const signInWithGitHub = async () => {
      try {
        // Simulate OAuth flow
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        const user = {
          id: 3,
          name: 'Alex Johnson',
          email: 'alex.johnson@github.com',
          avatar: 'https://ui-avatars.com/api/?name=Alex+Johnson&background=24292e&color=fff',
          joinDate: '2023-03-10',
          phone: '',
          bio: 'Full-stack developer and open source contributor.'
        };
        
        emit('sign-in', user);
        showSuccess('Signed in with GitHub successfully!');
        
        setTimeout(() => {
          emit('navigate', '/profile');
        }, 1000);
      } catch (error) {
        showError('GitHub sign-in failed. Please try again.');
      }
    };

    const resetPassword = async () => {
      if (!resetForm.email.trim()) {
        showError('Please enter your email address');
        return;
      }
      
      isResetting.value = true;
      
      try {
        // Simulate API call
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        showForgotPassword.value = false;
        showSuccess('Password reset link sent to your email!');
        resetForm.email = '';
      } catch (error) {
        showError('Failed to send reset link. Please try again.');
      } finally {
        isResetting.value = false;
      }
    };

    return {
      isSignUp,
      isLoading,
      isResetting,
      showPassword,
      showForgotPassword,
      showSuccessMessage,
      successMessage,
      errorMessage,
      form,
      resetForm,
      handleSubmit,
      toggleAuthMode,
      signInWithGoogle,
      signInWithGitHub,
      resetPassword
    };
  }
};
</script>

<style scoped>
.auth-form {
  @apply min-h-screen bg-gray-50 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8;
}
</style>