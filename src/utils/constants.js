// API Configuration
export const API_CONFIG = {
  BASE_URL: 'https://api.indoor-tracker.com/v1',
  TIMEOUT: 10000,
  RETRY_ATTEMPTS: 3,
  RETRY_DELAY: 1000,
};

// Location Configuration
export const LOCATION_CONFIG = {
  UPDATE_INTERVAL: 5000, // 5 seconds
  DISTANCE_FILTER: 5, // 5 meters
  HIGH_ACCURACY: true,
  BACKGROUND_UPDATE_INTERVAL: 30000, // 30 seconds
  MAX_LOCATION_HISTORY: 100,
  GEOFENCE_RADIUS_MIN: 10, // meters
  GEOFENCE_RADIUS_MAX: 1000, // meters
};

// Task Configuration
export const TASK_CONFIG = {
  PRIORITIES: ['low', 'medium', 'high'],
  STATUSES: ['pending', 'in_progress', 'completed', 'cancelled'],
  AUTO_COMPLETE_RADIUS: 50, // meters
  REMINDER_INTERVALS: [15, 30, 60], // minutes
};

// Emergency Configuration
export const EMERGENCY_CONFIG = {
  PANIC_VIBRATION_PATTERN: [0, 500, 200, 500],
  ALERT_TYPES: ['medical', 'security', 'fire', 'general'],
  AUTO_ESCALATION_TIME: 300000, // 5 minutes
  MAX_ALERT_HISTORY: 50,
};

// Sensor Configuration
export const SENSOR_CONFIG = {
  ACCELEROMETER_INTERVAL: 1000, // 1 second
  GYROSCOPE_INTERVAL: 1000,
  MAGNETOMETER_INTERVAL: 2000,
  WIFI_SCAN_INTERVAL: 5000,
  MOTION_THRESHOLD: 1.2,
  STEP_THRESHOLD: 1.1,
};

// Network Configuration
export const NETWORK_CONFIG = {
  OFFLINE_SYNC_INTERVAL: 30000, // 30 seconds
  MAX_RETRY_QUEUE: 100,
  SYNC_BATCH_SIZE: 20,
  CONNECTION_TIMEOUT: 5000,
};

// UI Configuration
export const UI_CONFIG = {
  ANIMATION_DURATION: 300,
  DEBOUNCE_DELAY: 500,
  TOAST_DURATION: 3000,
  MODAL_ANIMATION: 'slide',
  REFRESH_THRESHOLD: 50,
};

// Map Configuration
export const MAP_CONFIG = {
  DEFAULT_REGION: {
    latitude: 37.78825,
    longitude: -122.4324,
    latitudeDelta: 0.0922,
    longitudeDelta: 0.0421,
  },
  MARKER_COLORS: {
    self: 'blue',
    teammate: 'green',
    task: 'orange',
    emergency: 'red',
    geofence: 'purple',
  },
  ZOOM_LEVELS: {
    building: 18,
    floor: 20,
    room: 22,
  },
};

// Storage Keys
export const STORAGE_KEYS = {
  USER_PREFERENCES: '@user_preferences',
  LOCATION_HISTORY: '@location_history',
  OFFLINE_TASKS: '@offline_tasks',
  WIFI_FINGERPRINTS: '@wifi_fingerprints',
  EMERGENCY_CONTACTS: '@emergency_contacts',
  GEOFENCES: '@geofences',
  ANALYTICS_DATA: '@analytics_data',
};

// Database Configuration
export const DATABASE_CONFIG = {
  NAME: 'FieldTracker.db',
  VERSION: 1,
  LOCATION: 'default',
  BATCH_SIZE: 50,
  CLEANUP_DAYS: 30,
};

// Notification Configuration
export const NOTIFICATION_CONFIG = {
  CHANNELS: {
    LOCATION: 'location_tracking',
    TASKS: 'task_reminders',
    EMERGENCY: 'emergency_alerts',
    GEOFENCE: 'geofence_alerts',
  },
  PRIORITIES: {
    LOW: 'low',
    DEFAULT: 'default',
    HIGH: 'high',
    MAX: 'max',
  },
};

// Analytics Configuration
export const ANALYTICS_CONFIG = {
  METRICS: {
    PRODUCTIVITY: 'productivity',
    LOCATION_HEATMAP: 'location_heatmap',
    TASK_COMPLETION: 'task_completion',
    TIME_SPENT: 'time_spent',
  },
  PERIODS: ['day', 'week', 'month', 'quarter', 'year'],
  CHART_COLORS: ['#2196F3', '#FF9800', '#4CAF50', '#9C27B0', '#FF5722'],
};

// Validation Rules
export const VALIDATION_RULES = {
  TASK_TITLE_MAX_LENGTH: 100,
  TASK_DESCRIPTION_MAX_LENGTH: 500,
  GEOFENCE_NAME_MAX_LENGTH: 50,
  USERNAME_MIN_LENGTH: 3,
  USERNAME_MAX_LENGTH: 20,
  PASSWORD_MIN_LENGTH: 8,
  EMAIL_REGEX: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  PHONE_REGEX: /^\+?[\d\s\-\(\)]+$/,
};

// Error Messages
export const ERROR_MESSAGES = {
  NETWORK_ERROR: 'Network connection failed. Please check your internet connection.',
  LOCATION_PERMISSION: 'Location permission is required for tracking.',
  LOCATION_UNAVAILABLE: 'Unable to get current location.',
  TASK_CREATION_FAILED: 'Failed to create task. Please try again.',
  EMERGENCY_SEND_FAILED: 'Failed to send emergency alert.',
  SYNC_FAILED: 'Data synchronization failed.',
  INVALID_INPUT: 'Please check your input and try again.',
  UNAUTHORIZED: 'You are not authorized to perform this action.',
  SERVER_ERROR: 'Server error occurred. Please try again later.',
};

// Success Messages
export const SUCCESS_MESSAGES = {
  TASK_CREATED: 'Task created successfully',
  TASK_UPDATED: 'Task updated successfully',
  TASK_COMPLETED: 'Task completed successfully',
  EMERGENCY_SENT: 'Emergency alert sent successfully',
  LOCATION_UPDATED: 'Location updated successfully',
  SYNC_COMPLETED: 'Data synchronized successfully',
  SETTINGS_SAVED: 'Settings saved successfully',
};

// Feature Flags
export const FEATURE_FLAGS = {
  ENABLE_BACKGROUND_LOCATION: true,
  ENABLE_WIFI_POSITIONING: true,
  ENABLE_SENSOR_TRACKING: true,
  ENABLE_OFFLINE_MODE: true,
  ENABLE_ANALYTICS: true,
  ENABLE_PUSH_NOTIFICATIONS: true,
  ENABLE_EMERGENCY_MODE: true,
  ENABLE_GEOFENCING: true,
};

// App Metadata
export const APP_METADATA = {
  NAME: 'Indoor Field Tracker',
  VERSION: '1.0.0',
  BUILD_NUMBER: '1',
  DEVELOPER: 'Field Tracker Team',
  SUPPORT_EMAIL: 'support@fieldtracker.com',
  PRIVACY_POLICY_URL: 'https://fieldtracker.com/privacy',
  TERMS_OF_SERVICE_URL: 'https://fieldtracker.com/terms',
};

// Time Constants
export const TIME_CONSTANTS = {
  SECOND: 1000,
  MINUTE: 60 * 1000,
  HOUR: 60 * 60 * 1000,
  DAY: 24 * 60 * 60 * 1000,
  WEEK: 7 * 24 * 60 * 60 * 1000,
  MONTH: 30 * 24 * 60 * 60 * 1000,
};

// Permissions
export const PERMISSIONS = {
  LOCATION: 'location',
  CAMERA: 'camera',
  MICROPHONE: 'microphone',
  NOTIFICATIONS: 'notifications',
  STORAGE: 'storage',
  CONTACTS: 'contacts',
};

export default {
  API_CONFIG,
  LOCATION_CONFIG,
  TASK_CONFIG,
  EMERGENCY_CONFIG,
  SENSOR_CONFIG,
  NETWORK_CONFIG,
  UI_CONFIG,
  MAP_CONFIG,
  STORAGE_KEYS,
  DATABASE_CONFIG,
  NOTIFICATION_CONFIG,
  ANALYTICS_CONFIG,
  VALIDATION_RULES,
  ERROR_MESSAGES,
  SUCCESS_MESSAGES,
  FEATURE_FLAGS,
  APP_METADATA,
  TIME_CONSTANTS,
  PERMISSIONS,
};
