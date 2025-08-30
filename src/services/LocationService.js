import React, { createContext, useContext, useEffect } from 'react';
import * as Location from 'expo-location';
import * as TaskManager from 'expo-task-manager';
import { useDispatch } from 'react-redux';
import { setCurrentLocation } from '../store/slices/trackingSlice';
import DatabaseService from './DatabaseService';

const LOCATION_TASK_NAME = 'background-location-task';

const LocationContext = createContext();

export const useLocation = () => {
  const context = useContext(LocationContext);
  if (!context) {
    throw new Error('useLocation must be used within a LocationProvider');
  }
  return context;
};

// Define the background task
TaskManager.defineTask(LOCATION_TASK_NAME, ({ data, error }) => {
  if (error) {
    console.error('Background location task error:', error);
    return;
  }
  if (data) {
    const { locations } = data;
    const location = locations[0];
    
    // Save to local database
    DatabaseService.saveLocation({
      latitude: location.coords.latitude,
      longitude: location.coords.longitude,
      accuracy: location.coords.accuracy,
      timestamp: location.timestamp,
    });
  }
});

export const LocationProvider = ({ children }) => {
  const dispatch = useDispatch();

  useEffect(() => {
    initializeLocationService();
    return () => {
      stopLocationUpdates();
    };
  }, []);

  const initializeLocationService = async () => {
    try {
      await DatabaseService.initDatabase();
    } catch (error) {
      console.error('Failed to initialize database:', error);
    }
  };

  const startLocationUpdates = async () => {
    try {
      const { status: foregroundStatus } = await Location.requestForegroundPermissionsAsync();
      if (foregroundStatus !== 'granted') {
        throw new Error('Foreground location permission not granted');
      }

      const { status: backgroundStatus } = await Location.requestBackgroundPermissionsAsync();
      if (backgroundStatus !== 'granted') {
        console.warn('Background location permission not granted');
      }

      await Location.startLocationUpdatesAsync(LOCATION_TASK_NAME, {
        accuracy: Location.Accuracy.Balanced,
        timeInterval: 5000,
        distanceInterval: 10,
        deferredUpdatesInterval: 10000,
        foregroundService: {
          notificationTitle: 'Field Tracker',
          notificationBody: 'Tracking your location for team coordination',
        },
      });

      console.log('Location updates started');
    } catch (error) {
      console.error('Error starting location updates:', error);
    }
  };

  const stopLocationUpdates = async () => {
    try {
      const isRegistered = await TaskManager.isTaskRegisteredAsync(LOCATION_TASK_NAME);
      if (isRegistered) {
        await Location.stopLocationUpdatesAsync(LOCATION_TASK_NAME);
        console.log('Location updates stopped');
      }
    } catch (error) {
      console.error('Error stopping location updates:', error);
    }
  };

  const getCurrentLocation = async () => {
    try {
      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });
      
      const locationData = {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
        accuracy: location.coords.accuracy,
        timestamp: location.timestamp,
      };

      dispatch(setCurrentLocation(locationData));
      await DatabaseService.saveLocation(locationData);
      
      return locationData;
    } catch (error) {
      console.error('Error getting current location:', error);
      throw error;
    }
  };

  const value = {
    startLocationUpdates,
    stopLocationUpdates,
    getCurrentLocation,
  };

  return (
    <LocationContext.Provider value={value}>
      {children}
    </LocationContext.Provider>
  );
};
