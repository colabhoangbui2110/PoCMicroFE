<template>
  <div class="user-settings">
    <!-- Settings Header -->
    <div class="settings-header mb-8">
      <h1 class="text-3xl font-bold text-gray-900 mb-2">Account Settings</h1>
      <p class="text-gray-600">Manage your account preferences and security settings</p>
    </div>

    <!-- Settings Tabs -->
    <div class="settings-tabs mb-8">
      <nav class="flex space-x-8 border-b border-gray-200">
        <button
          v-for="tab in tabs"
          :key="tab.id"
          @click="activeTab = tab.id"
          :class="[
            'py-2 px-1 border-b-2 font-medium text-sm transition-colors duration-200',
            activeTab === tab.id
              ? 'border-blue-500 text-blue-600'
              : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
          ]"
        >
          {{ tab.name }}
        </button>
      </nav>
    </div>

    <!-- Tab Content -->
    <div class="tab-content">
      <!-- Profile Settings -->
      <div v-if="activeTab === 'profile'" class="space-y-6">
        <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h2 class="text-lg font-semibold text-gray-900 mb-4">Profile Information</h2>
          <form @submit.prevent="updateProfile" class="space-y-4">
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label for="firstName" class="block text-sm font-medium text-gray-700 mb-1">
                  First Name
                </label>
                <input
                  id="firstName"
                  v-model="profileForm.firstName"
                  type="text"
                  class="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              <div>
                <label for="lastName" class="block text-sm font-medium text-gray-700 mb-1">
                  Last Name
                </label>
                <input
                  id="lastName"
                  v-model="profileForm.lastName"
                  type="text"
                  class="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
            </div>
            <div>
              <label for="email" class="block text-sm font-medium text-gray-700 mb-1">
                Email Address
              </label>
              <input
                id="email"
                v-model="profileForm.email"
                type="email"
                class="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
            <div>
              <label for="phone" class="block text-sm font-medium text-gray-700 mb-1">
                Phone Number
              </label>
              <input
                id="phone"
                v-model="profileForm.phone"
                type="tel"
                class="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
            <div>
              <label for="bio" class="block text-sm font-medium text-gray-700 mb-1">
                Bio
              </label>
              <textarea
                id="bio"
                v-model="profileForm.bio"
                rows="3"
                class="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                placeholder="Tell us about yourself..."
              ></textarea>
            </div>
            <div class="flex justify-end">
              <button
                type="submit"
                :disabled="isUpdating"
                class="bg-blue-600 text-white px-4 py-2 rounded-md font-medium hover:bg-blue-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
              >
                {{ isUpdating ? 'Updating...' : 'Update Profile' }}
              </button>
            </div>
          </form>
        </div>
      </div>

      <!-- Security Settings -->
      <div v-if="activeTab === 'security'" class="space-y-6">
        <!-- Change Password -->
        <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h2 class="text-lg font-semibold text-gray-900 mb-4">Change Password</h2>
          <form @submit.prevent="changePassword" class="space-y-4">
            <div>
              <label for="currentPassword" class="block text-sm font-medium text-gray-700 mb-1">
                Current Password
              </label>
              <input
                id="currentPassword"
                v-model="passwordForm.currentPassword"
                type="password"
                class="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
            <div>
              <label for="newPassword" class="block text-sm font-medium text-gray-700 mb-1">
                New Password
              </label>
              <input
                id="newPassword"
                v-model="passwordForm.newPassword"
                type="password"
                class="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
            <div>
              <label for="confirmPassword" class="block text-sm font-medium text-gray-700 mb-1">
                Confirm New Password
              </label>
              <input
                id="confirmPassword"
                v-model="passwordForm.confirmPassword"
                type="password"
                class="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
            <div class="flex justify-end">
              <button
                type="submit"
                :disabled="isChangingPassword"
                class="bg-blue-600 text-white px-4 py-2 rounded-md font-medium hover:bg-blue-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
              >
                {{ isChangingPassword ? 'Changing...' : 'Change Password' }}
              </button>
            </div>
          </form>
        </div>

        <!-- Two-Factor Authentication -->
        <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div class="flex items-center justify-between mb-4">
            <div>
              <h2 class="text-lg font-semibold text-gray-900">Two-Factor Authentication</h2>
              <p class="text-sm text-gray-600">Add an extra layer of security to your account</p>
            </div>
            <div class="flex items-center">
              <input
                id="twoFactor"
                v-model="securitySettings.twoFactorEnabled"
                type="checkbox"
                class="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
              <label for="twoFactor" class="ml-2 text-sm text-gray-700">
                {{ securitySettings.twoFactorEnabled ? 'Enabled' : 'Disabled' }}
              </label>
            </div>
          </div>
          <div v-if="securitySettings.twoFactorEnabled" class="bg-green-50 border border-green-200 rounded-md p-4">
            <div class="flex">
              <svg class="w-5 h-5 text-green-400" fill="currentColor" viewBox="0 0 20 20">
                <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd" />
              </svg>
              <div class="ml-3">
                <p class="text-sm font-medium text-green-800">Two-factor authentication is enabled</p>
                <p class="text-sm text-green-700 mt-1">Your account is protected with 2FA</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Preferences -->
      <div v-if="activeTab === 'preferences'" class="space-y-6">
        <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h2 class="text-lg font-semibold text-gray-900 mb-4">Notification Preferences</h2>
          <div class="space-y-4">
            <div class="flex items-center justify-between">
              <div>
                <h3 class="text-sm font-medium text-gray-900">Email Notifications</h3>
                <p class="text-sm text-gray-600">Receive notifications via email</p>
              </div>
              <input
                v-model="preferences.emailNotifications"
                type="checkbox"
                class="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
            </div>
            <div class="flex items-center justify-between">
              <div>
                <h3 class="text-sm font-medium text-gray-900">Push Notifications</h3>
                <p class="text-sm text-gray-600">Receive push notifications in your browser</p>
              </div>
              <input
                v-model="preferences.pushNotifications"
                type="checkbox"
                class="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
            </div>
            <div class="flex items-center justify-between">
              <div>
                <h3 class="text-sm font-medium text-gray-900">Marketing Emails</h3>
                <p class="text-sm text-gray-600">Receive promotional emails and offers</p>
              </div>
              <input
                v-model="preferences.marketingEmails"
                type="checkbox"
                class="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
            </div>
          </div>
        </div>

        <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h2 class="text-lg font-semibold text-gray-900 mb-4">Display Preferences</h2>
          <div class="space-y-4">
            <div>
              <label for="theme" class="block text-sm font-medium text-gray-700 mb-1">
                Theme
              </label>
              <select
                id="theme"
                v-model="preferences.theme"
                class="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="light">Light</option>
                <option value="dark">Dark</option>
                <option value="auto">Auto</option>
              </select>
            </div>
            <div>
              <label for="language" class="block text-sm font-medium text-gray-700 mb-1">
                Language
              </label>
              <select
                id="language"
                v-model="preferences.language"
                class="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="en">English</option>
                <option value="es">Spanish</option>
                <option value="fr">French</option>
                <option value="de">German</option>
              </select>
            </div>
          </div>
        </div>

        <div class="flex justify-end">
          <button
            @click="savePreferences"
            :disabled="isSavingPreferences"
            class="bg-blue-600 text-white px-4 py-2 rounded-md font-medium hover:bg-blue-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
          >
            {{ isSavingPreferences ? 'Saving...' : 'Save Preferences' }}
          </button>
        </div>
      </div>

      <!-- Privacy Settings -->
      <div v-if="activeTab === 'privacy'" class="space-y-6">
        <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h2 class="text-lg font-semibold text-gray-900 mb-4">Privacy Settings</h2>
          <div class="space-y-4">
            <div class="flex items-center justify-between">
              <div>
                <h3 class="text-sm font-medium text-gray-900">Profile Visibility</h3>
                <p class="text-sm text-gray-600">Make your profile visible to other users</p>
              </div>
              <input
                v-model="privacySettings.profileVisible"
                type="checkbox"
                class="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
            </div>
            <div class="flex items-center justify-between">
              <div>
                <h3 class="text-sm font-medium text-gray-900">Activity Tracking</h3>
                <p class="text-sm text-gray-600">Allow tracking of your activity for analytics</p>
              </div>
              <input
                v-model="privacySettings.activityTracking"
                type="checkbox"
                class="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
            </div>
            <div class="flex items-center justify-between">
              <div>
                <h3 class="text-sm font-medium text-gray-900">Data Sharing</h3>
                <p class="text-sm text-gray-600">Share anonymized data with partners</p>
              </div>
              <input
                v-model="privacySettings.dataSharing"
                type="checkbox"
                class="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
            </div>
          </div>
        </div>

        <div class="bg-red-50 border border-red-200 rounded-lg p-6">
          <h2 class="text-lg font-semibold text-red-900 mb-4">Danger Zone</h2>
          <div class="space-y-4">
            <div>
              <h3 class="text-sm font-medium text-red-900">Delete Account</h3>
              <p class="text-sm text-red-700 mb-3">Permanently delete your account and all associated data</p>
              <button
                @click="showDeleteConfirm = true"
                class="bg-red-600 text-white px-4 py-2 rounded-md font-medium hover:bg-red-700 transition-colors"
              >
                Delete Account
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Delete Confirmation Modal -->
    <div v-if="showDeleteConfirm" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div class="bg-white rounded-lg p-6 max-w-md w-full mx-4">
        <h3 class="text-lg font-semibold text-gray-900 mb-4">Confirm Account Deletion</h3>
        <p class="text-gray-600 mb-6">Are you sure you want to delete your account? This action cannot be undone.</p>
        <div class="flex justify-end space-x-3">
          <button
            @click="showDeleteConfirm = false"
            class="px-4 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
          >
            Cancel
          </button>
          <button
            @click="deleteAccount"
            class="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
          >
            Delete Account
          </button>
        </div>
      </div>
    </div>

    <!-- Success Message -->
    <div v-if="showSuccessMessage" class="fixed bottom-4 right-4 bg-green-600 text-white px-6 py-3 rounded-lg shadow-lg z-50">
      {{ successMessage }}
    </div>
  </div>
</template>

<script>
import { ref, reactive, onMounted } from 'vue';

export default {
  name: 'UserSettings',
  props: {
    isSignedIn: {
      type: Boolean,
      default: false
    },
    user: {
      type: Object,
      default: null
    }
  },
  emits: ['update-user', 'sign-out'],
  setup(props, { emit }) {
    const activeTab = ref('profile');
    const isUpdating = ref(false);
    const isChangingPassword = ref(false);
    const isSavingPreferences = ref(false);
    const showDeleteConfirm = ref(false);
    const showSuccessMessage = ref(false);
    const successMessage = ref('');

    const tabs = [
      { id: 'profile', name: 'Profile' },
      { id: 'security', name: 'Security' },
      { id: 'preferences', name: 'Preferences' },
      { id: 'privacy', name: 'Privacy' }
    ];

    const profileForm = reactive({
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      bio: ''
    });

    const passwordForm = reactive({
      currentPassword: '',
      newPassword: '',
      confirmPassword: ''
    });

    const securitySettings = reactive({
      twoFactorEnabled: false
    });

    const preferences = reactive({
      emailNotifications: true,
      pushNotifications: true,
      marketingEmails: false,
      theme: 'light',
      language: 'en'
    });

    const privacySettings = reactive({
      profileVisible: true,
      activityTracking: true,
      dataSharing: false
    });

    // Methods
    const showSuccess = (message) => {
      successMessage.value = message;
      showSuccessMessage.value = true;
      setTimeout(() => {
        showSuccessMessage.value = false;
      }, 3000);
    };

    const updateProfile = async () => {
      isUpdating.value = true;
      try {
        // Simulate API call
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        const updatedUser = {
          ...props.user,
          name: `${profileForm.firstName} ${profileForm.lastName}`,
          email: profileForm.email,
          phone: profileForm.phone,
          bio: profileForm.bio
        };
        
        emit('update-user', updatedUser);
        showSuccess('Profile updated successfully!');
      } catch (error) {
        console.error('Error updating profile:', error);
      } finally {
        isUpdating.value = false;
      }
    };

    const changePassword = async () => {
      if (passwordForm.newPassword !== passwordForm.confirmPassword) {
        alert('New passwords do not match');
        return;
      }
      
      isChangingPassword.value = true;
      try {
        // Simulate API call
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        // Reset form
        passwordForm.currentPassword = '';
        passwordForm.newPassword = '';
        passwordForm.confirmPassword = '';
        
        showSuccess('Password changed successfully!');
      } catch (error) {
        console.error('Error changing password:', error);
      } finally {
        isChangingPassword.value = false;
      }
    };

    const savePreferences = async () => {
      isSavingPreferences.value = true;
      try {
        // Simulate API call
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        // Save to localStorage for demo
        localStorage.setItem('userPreferences', JSON.stringify(preferences));
        
        showSuccess('Preferences saved successfully!');
      } catch (error) {
        console.error('Error saving preferences:', error);
      } finally {
        isSavingPreferences.value = false;
      }
    };

    const deleteAccount = async () => {
      try {
        // Simulate API call
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        emit('sign-out');
        showDeleteConfirm.value = false;
        showSuccess('Account deleted successfully!');
      } catch (error) {
        console.error('Error deleting account:', error);
      }
    };

    // Initialize form data
    onMounted(() => {
      if (props.user) {
        const nameParts = props.user.name?.split(' ') || ['', ''];
        profileForm.firstName = nameParts[0] || '';
        profileForm.lastName = nameParts.slice(1).join(' ') || '';
        profileForm.email = props.user.email || '';
        profileForm.phone = props.user.phone || '';
        profileForm.bio = props.user.bio || '';
      }
      
      // Load preferences from localStorage
      const savedPreferences = localStorage.getItem('userPreferences');
      if (savedPreferences) {
        Object.assign(preferences, JSON.parse(savedPreferences));
      }
    });

    return {
      activeTab,
      tabs,
      profileForm,
      passwordForm,
      securitySettings,
      preferences,
      privacySettings,
      isUpdating,
      isChangingPassword,
      isSavingPreferences,
      showDeleteConfirm,
      showSuccessMessage,
      successMessage,
      updateProfile,
      changePassword,
      savePreferences,
      deleteAccount
    };
  }
};
</script>

<style scoped>
.user-settings {
  @apply max-w-4xl;
}

.settings-tabs {
  @apply border-b border-gray-200;
}

.tab-content {
  @apply mt-6;
}
</style>