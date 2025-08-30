import React, { createContext, useContext, useEffect } from 'react';
import { DeviceMotion, Accelerometer, Gyroscope, Magnetometer } from 'expo-sensors';
import { useDispatch } from 'react-redux';
import { updateSensorData, updateWifiSignals } from '../store/slices/trackingSlice';
import DatabaseService from './DatabaseService';

const SensorContext = createContext();

export const useSensors = () => {
  const context = useContext(SensorContext);
  if (!context) {
    throw new Error('useSensors must be used within a SensorProvider');
  }
  return context;
};

export const SensorProvider = ({ children }) => {
  const dispatch = useDispatch();

  useEffect(() => {
    startSensorUpdates();
    return () => {
      stopSensorUpdates();
    };
  }, []);

  const startSensorUpdates = async () => {
    try {
      // Set update intervals
      Accelerometer.setUpdateInterval(1000); // 1 second
      Gyroscope.setUpdateInterval(1000);
      Magnetometer.setUpdateInterval(1000);

      // Subscribe to accelerometer
      const accelerometerSubscription = Accelerometer.addListener(accelerometerData => {
        dispatch(updateSensorData({
          accelerometer: {
            x: accelerometerData.x,
            y: accelerometerData.y,
            z: accelerometerData.z,
            timestamp: Date.now(),
          },
        }));
      });

      // Subscribe to gyroscope
      const gyroscopeSubscription = Gyroscope.addListener(gyroscopeData => {
        dispatch(updateSensorData({
          gyroscope: {
            x: gyroscopeData.x,
            y: gyroscopeData.y,
            z: gyroscopeData.z,
            timestamp: Date.now(),
          },
        }));
      });

      // Subscribe to magnetometer
      const magnetometerSubscription = Magnetometer.addListener(magnetometerData => {
        dispatch(updateSensorData({
          magnetometer: {
            x: magnetometerData.x,
            y: magnetometerData.y,
            z: magnetometerData.z,
            timestamp: Date.now(),
          },
        }));
      });

      console.log('Sensor updates started');

      // Return cleanup function
      return () => {
        accelerometerSubscription && accelerometerSubscription.remove();
        gyroscopeSubscription && gyroscopeSubscription.remove();
        magnetometerSubscription && magnetometerSubscription.remove();
      };
    } catch (error) {
      console.error('Error starting sensor updates:', error);
    }
  };

  const stopSensorUpdates = () => {
    try {
      Accelerometer.removeAllListeners();
      Gyroscope.removeAllListeners();
      Magnetometer.removeAllListeners();
      console.log('Sensor updates stopped');
    } catch (error) {
      console.error('Error stopping sensor updates:', error);
    }
  };

  // WiFi RSSI scanning (mock implementation for demo)
  const scanWifiSignals = async () => {
    try {
      // In a real implementation, you would use native modules to scan WiFi
      // This is a mock implementation for demonstration
      const mockWifiSignals = [
        {
          ssid: 'Office_WiFi_5G',
          bssid: '00:11:22:33:44:55',
          rssi: -45,
          frequency: 5180,
          timestamp: Date.now(),
        },
        {
          ssid: 'Building_Guest',
          bssid: '66:77:88:99:AA:BB',
          rssi: -67,
          frequency: 2437,
          timestamp: Date.now(),
        },
        {
          ssid: 'Conference_Room_A',
          bssid: 'CC:DD:EE:FF:00:11',
          rssi: -52,
          frequency: 5240,
          timestamp: Date.now(),
        },
      ];

      // Add some randomness to simulate real WiFi signal variations
      const variableSignals = mockWifiSignals.map(signal => ({
        ...signal,
        rssi: signal.rssi + Math.floor(Math.random() * 20) - 10, // ±10 dBm variation
        timestamp: Date.now(),
      }));

      dispatch(updateWifiSignals(variableSignals));

      // Save to database for offline analysis
      for (const signal of variableSignals) {
        await DatabaseService.saveWifiSignal(signal);
      }

      return variableSignals;
    } catch (error) {
      console.error('Error scanning WiFi signals:', error);
      return [];
    }
  };

  // Indoor positioning using WiFi fingerprinting (mock implementation)
  const calculateIndoorPosition = async (wifiSignals) => {
    try {
      // This is a simplified mock implementation
      // In reality, you would use machine learning models trained on WiFi fingerprints
      
      const knownAccessPoints = {
        '00:11:22:33:44:55': { x: 10, y: 20, floor: 1 }, // Office_WiFi_5G
        '66:77:88:99:AA:BB': { x: 50, y: 30, floor: 1 }, // Building_Guest
        'CC:DD:EE:FF:00:11': { x: 30, y: 10, floor: 1 }, // Conference_Room_A
      };

      let totalWeight = 0;
      let weightedX = 0;
      let weightedY = 0;

      wifiSignals.forEach(signal => {
        const ap = knownAccessPoints[signal.bssid];
        if (ap) {
          // Convert RSSI to weight (stronger signal = higher weight)
          const weight = Math.pow(10, (signal.rssi + 100) / 20);
          totalWeight += weight;
          weightedX += ap.x * weight;
          weightedY += ap.y * weight;
        }
      });

      if (totalWeight > 0) {
        return {
          x: weightedX / totalWeight,
          y: weightedY / totalWeight,
          floor: 1,
          accuracy: Math.min(totalWeight / 10, 10), // Estimated accuracy in meters
          timestamp: Date.now(),
        };
      }

      return null;
    } catch (error) {
      console.error('Error calculating indoor position:', error);
      return null;
    }
  };

  // Motion detection for activity recognition
  const detectMotion = (accelerometerData) => {
    if (!accelerometerData) return 'stationary';

    const { x, y, z } = accelerometerData;
    const magnitude = Math.sqrt(x * x + y * y + z * z);

    // Simple activity classification based on acceleration magnitude
    if (magnitude < 0.5) return 'stationary';
    if (magnitude < 1.5) return 'walking';
    if (magnitude < 3.0) return 'running';
    return 'high_activity';
  };

  const value = {
    startSensorUpdates,
    stopSensorUpdates,
    scanWifiSignals,
    calculateIndoorPosition,
    detectMotion,
  };

  return (
    <SensorContext.Provider value={value}>
      {children}
    </SensorContext.Provider>
  );
};
