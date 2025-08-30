import { Platform, Alert, Linking } from 'react-native';
import * as Location from 'expo-location';
import * as Notifications from 'expo-notifications';
import * as Camera from 'expo-camera';
import { PERMISSIONS } from './constants';

// Permission status types
export const PERMISSION_STATUS = {
  GRANTED: 'granted',
  DENIED: 'denied',
  UNDETERMINED: 'undetermined',
  RESTRICTED: 'restricted',
};

// Location Permissions
export const requestLocationPermission = async (background = false) => {
  try {
    // Request foreground location permission first
    const { status: foregroundStatus } = await Location.requestForegroundPermissionsAsync();
    
    if (foregroundStatus !== PERMISSION_STATUS.GRANTED) {
      return {
        granted: false,
        status: foregroundStatus,
        type: 'foreground',
      };
    }

    // If background location is requested
    if (background) {
      const { status: backgroundStatus } = await Location.requestBackgroundPermissionsAsync();
      
      return {
        granted: backgroundStatus === PERMISSION_STATUS.GRANTED,
        status: backgroundStatus,
        type: 'background',
        foregroundGranted: true,
      };
    }

    return {
      granted: true,
      status: foregroundStatus,
      type: 'foreground',
    };
  } catch (error) {
    console.error('Error requesting location permission:', error);
    return {
      granted: false,
      status: PERMISSION_STATUS.DENIED,
      error: error.message,
    };
  }
};

export const checkLocationPermission = async () => {
  try {
    const foregroundStatus = await Location.getForegroundPermissionsAsync();
    const backgroundStatus = await Location.getBackgroundPermissionsAsync();
    
    return {
      foreground: foregroundStatus.status,
      background: backgroundStatus.status,
      canAskAgain: foregroundStatus.canAskAgain,
    };
  } catch (error) {
    console.error('Error checking location permission:', error);
    return {
      foreground: PERMISSION_STATUS.DENIED,
      background: PERMISSION_STATUS.DENIED,
      canAskAgain: false,
    };
  }
};

// Notification Permissions
export const requestNotificationPermission = async () => {
  try {
    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    
    let finalStatus = existingStatus;
    if (existingStatus !== PERMISSION_STATUS.GRANTED) {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }

    return {
      granted: finalStatus === PERMISSION_STATUS.GRANTED,
      status: finalStatus,
    };
  } catch (error) {
    console.error('Error requesting notification permission:', error);
    return {
      granted: false,
      status: PERMISSION_STATUS.DENIED,
      error: error.message,
    };
  }
};

export const checkNotificationPermission = async () => {
  try {
    const { status } = await Notifications.getPermissionsAsync();
    return {
      granted: status === PERMISSION_STATUS.GRANTED,
      status,
    };
  } catch (error) {
    console.error('Error checking notification permission:', error);
    return {
      granted: false,
      status: PERMISSION_STATUS.DENIED,
    };
  }
};

// Camera Permissions
export const requestCameraPermission = async () => {
  try {
    const { status } = await Camera.requestCameraPermissionsAsync();
    
    return {
      granted: status === PERMISSION_STATUS.GRANTED,
      status,
    };
  } catch (error) {
    console.error('Error requesting camera permission:', error);
    return {
      granted: false,
      status: PERMISSION_STATUS.DENIED,
      error: error.message,
    };
  }
};

export const checkCameraPermission = async () => {
  try {
    const { status } = await Camera.getCameraPermissionsAsync();
    return {
      granted: status === PERMISSION_STATUS.GRANTED,
      status,
    };
  } catch (error) {
    console.error('Error checking camera permission:', error);
    return {
      granted: false,
      status: PERMISSION_STATUS.DENIED,
    };
  }
};

// Permission Groups
export const requestAllPermissions = async () => {
  const results = {};
  
  try {
    // Request location permissions
    results.location = await requestLocationPermission(true);
    
    // Request notification permissions
    results.notifications = await requestNotificationPermission();
    
    // Request camera permissions (optional)
    results.camera = await requestCameraPermission();
    
    return results;
  } catch (error) {
    console.error('Error requesting all permissions:', error);
    return {
      error: error.message,
      ...results,
    };
  }
};

export const checkAllPermissions = async () => {
  const results = {};
  
  try {
    results.location = await checkLocationPermission();
    results.notifications = await checkNotificationPermission();
    results.camera = await checkCameraPermission();
    
    return results;
  } catch (error) {
    console.error('Error checking all permissions:', error);
    return {
      error: error.message,
      ...results,
    };
  }
};

// Permission Dialogs
export const showPermissionDialog = (permission, onRetry, onCancel) => {
  const permissionMessages = {
    [PERMISSIONS.LOCATION]: {
      title: 'Location Permission Required',
      message: 'This app needs location access to track your position and provide location-based features.',
    },
    [PERMISSIONS.NOTIFICATIONS]: {
      title: 'Notification Permission Required',
      message: 'This app needs notification access to send you important alerts and updates.',
    },
    [PERMISSIONS.CAMERA]: {
      title: 'Camera Permission Required',
      message: 'This app needs camera access to take photos and scan QR codes.',
    },
  };

  const config = permissionMessages[permission] || {
    title: 'Permission Required',
    message: 'This app needs additional permissions to function properly.',
  };

  Alert.alert(
    config.title,
    config.message,
    [
      {
        text: 'Cancel',
        style: 'cancel',
        onPress: onCancel,
      },
      {
        text: 'Retry',
        onPress: onRetry,
      },
      {
        text: 'Settings',
        onPress: () => Linking.openSettings(),
      },
    ]
  );
};

export const showLocationPermissionDialog = (onRetry, onCancel) => {
  Alert.alert(
    'Location Permission Required',
    'This app needs location access to:\n\n• Track your position in real-time\n• Create geofences and location alerts\n• Provide indoor positioning\n• Enable emergency features\n\nPlease grant location permission in Settings.',
    [
      {
        text: 'Cancel',
        style: 'cancel',
        onPress: onCancel,
      },
      {
        text: 'Retry',
        onPress: onRetry,
      },
      {
        text: 'Open Settings',
        onPress: () => Linking.openSettings(),
      },
    ]
  );
};

export const showBackgroundLocationDialog = (onRetry, onCancel) => {
  Alert.alert(
    'Background Location Required',
    'For the best experience, please enable "Allow all the time" location access. This allows:\n\n• Continuous team tracking\n• Geofence monitoring when app is closed\n• Emergency location sharing\n• Automatic task completion\n\nYou can change this in Settings later.',
    [
      {
        text: 'Skip',
        style: 'cancel',
        onPress: onCancel,
      },
      {
        text: 'Enable',
        onPress: onRetry,
      },
    ]
  );
};

// Permission Utilities
export const isPermissionGranted = (status) => {
  return status === PERMISSION_STATUS.GRANTED;
};

export const canRequestPermission = (status, canAskAgain = true) => {
  return status === PERMISSION_STATUS.UNDETERMINED || 
         (status === PERMISSION_STATUS.DENIED && canAskAgain);
};

export const shouldShowPermissionRationale = (status, canAskAgain = true) => {
  return status === PERMISSION_STATUS.DENIED && !canAskAgain;
};

export const getPermissionStatusMessage = (permission, status) => {
  const messages = {
    [PERMISSION_STATUS.GRANTED]: 'Permission granted',
    [PERMISSION_STATUS.DENIED]: 'Permission denied',
    [PERMISSION_STATUS.UNDETERMINED]: 'Permission not requested',
    [PERMISSION_STATUS.RESTRICTED]: 'Permission restricted',
  };

  return messages[status] || 'Unknown permission status';
};

// Platform-specific permission handling
export const handlePermissionResult = async (permission, result, onSuccess, onFailure) => {
  if (result.granted) {
    onSuccess && onSuccess(result);
    return true;
  }

  // Handle different failure scenarios
  if (result.status === PERMISSION_STATUS.DENIED) {
    if (Platform.OS === 'ios' && !result.canAskAgain) {
      // iOS - user denied permanently, show settings dialog
      showPermissionDialog(permission, 
        () => Linking.openSettings(),
        onFailure
      );
    } else {
      // Android or iOS with retry option
      showPermissionDialog(permission,
        async () => {
          // Retry permission request
          const retryResult = await requestPermissionByType(permission);
          return handlePermissionResult(permission, retryResult, onSuccess, onFailure);
        },
        onFailure
      );
    }
  }

  onFailure && onFailure(result);
  return false;
};

const requestPermissionByType = async (permission) => {
  switch (permission) {
    case PERMISSIONS.LOCATION:
      return await requestLocationPermission();
    case PERMISSIONS.NOTIFICATIONS:
      return await requestNotificationPermission();
    case PERMISSIONS.CAMERA:
      return await requestCameraPermission();
    default:
      throw new Error(`Unknown permission type: ${permission}`);
  }
};

// Permission manager class
export class PermissionManager {
  static async initialize() {
    const permissions = await checkAllPermissions();
    return permissions;
  }

  static async requestEssentialPermissions() {
    const results = {};
    
    // Location is essential
    results.location = await requestLocationPermission(true);
    
    // Notifications are important
    results.notifications = await requestNotificationPermission();
    
    return results;
  }

  static async ensureLocationPermission() {
    const current = await checkLocationPermission();
    
    if (!isPermissionGranted(current.foreground)) {
      return await requestLocationPermission();
    }
    
    return {
      granted: true,
      status: current.foreground,
      type: 'foreground',
    };
  }

  static async ensureBackgroundLocationPermission() {
    const current = await checkLocationPermission();
    
    if (!isPermissionGranted(current.background)) {
      return await requestLocationPermission(true);
    }
    
    return {
      granted: true,
      status: current.background,
      type: 'background',
    };
  }
}

export default {
  requestLocationPermission,
  checkLocationPermission,
  requestNotificationPermission,
  checkNotificationPermission,
  requestCameraPermission,
  checkCameraPermission,
  requestAllPermissions,
  checkAllPermissions,
  showPermissionDialog,
  showLocationPermissionDialog,
  showBackgroundLocationDialog,
  isPermissionGranted,
  canRequestPermission,
  shouldShowPermissionRationale,
  getPermissionStatusMessage,
  handlePermissionResult,
  PermissionManager,
  PERMISSION_STATUS,
};
