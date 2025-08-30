import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  currentLocation: null,
  isTracking: false,
  teamMembers: [],
  selectedMember: null,
  trackingHistory: [],
  wifiSignals: [],
  sensorData: {
    accelerometer: null,
    gyroscope: null,
    magnetometer: null,
  },
  networkStatus: {
    isConnected: true,
    type: 'wifi',
  },
};

const trackingSlice = createSlice({
  name: 'tracking',
  initialState,
  reducers: {
    setCurrentLocation: (state, action) => {
      state.currentLocation = action.payload;
      state.trackingHistory.push({
        ...action.payload,
        timestamp: Date.now(),
      });
      // Keep only last 100 locations
      if (state.trackingHistory.length > 100) {
        state.trackingHistory = state.trackingHistory.slice(-100);
      }
    },
    setTrackingStatus: (state, action) => {
      state.isTracking = action.payload;
    },
    updateTeamMembers: (state, action) => {
      state.teamMembers = action.payload;
    },
    selectTeamMember: (state, action) => {
      state.selectedMember = action.payload;
    },
    updateWifiSignals: (state, action) => {
      state.wifiSignals = action.payload;
    },
    updateSensorData: (state, action) => {
      state.sensorData = { ...state.sensorData, ...action.payload };
    },
    setNetworkStatus: (state, action) => {
      state.networkStatus = action.payload;
    },
    clearTrackingHistory: (state) => {
      state.trackingHistory = [];
    },
  },
});

export const {
  setCurrentLocation,
  setTrackingStatus,
  updateTeamMembers,
  selectTeamMember,
  updateWifiSignals,
  updateSensorData,
  setNetworkStatus,
  clearTrackingHistory,
} = trackingSlice.actions;

export default trackingSlice.reducer;
