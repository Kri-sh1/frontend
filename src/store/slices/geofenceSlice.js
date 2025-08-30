import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  geofences: [],
  activeGeofences: [],
  geofenceAlerts: [],
  currentZone: null,
  zoneHistory: [],
};

const geofenceSlice = createSlice({
  name: 'geofences',
  initialState,
  reducers: {
    setGeofences: (state, action) => {
      state.geofences = action.payload;
      state.activeGeofences = action.payload.filter(fence => fence.isActive);
    },
    addGeofence: (state, action) => {
      state.geofences.push(action.payload);
      if (action.payload.isActive) {
        state.activeGeofences.push(action.payload);
      }
    },
    updateGeofence: (state, action) => {
      const { fenceId, updates } = action.payload;
      const fenceIndex = state.geofences.findIndex(fence => fence.id === fenceId);
      if (fenceIndex !== -1) {
        state.geofences[fenceIndex] = { ...state.geofences[fenceIndex], ...updates };
        state.activeGeofences = state.geofences.filter(fence => fence.isActive);
      }
    },
    deleteGeofence: (state, action) => {
      const fenceId = action.payload;
      state.geofences = state.geofences.filter(fence => fence.id !== fenceId);
      state.activeGeofences = state.activeGeofences.filter(fence => fence.id !== fenceId);
    },
    setCurrentZone: (state, action) => {
      const newZone = action.payload;
      if (state.currentZone?.id !== newZone?.id) {
        state.currentZone = newZone;
        state.zoneHistory.push({
          zone: newZone,
          timestamp: Date.now(),
          action: newZone ? 'enter' : 'exit',
        });
        // Keep only last 50 zone changes
        if (state.zoneHistory.length > 50) {
          state.zoneHistory = state.zoneHistory.slice(-50);
        }
      }
    },
    addGeofenceAlert: (state, action) => {
      state.geofenceAlerts.push({
        ...action.payload,
        timestamp: Date.now(),
        id: Date.now().toString(),
      });
      // Keep only last 20 alerts
      if (state.geofenceAlerts.length > 20) {
        state.geofenceAlerts = state.geofenceAlerts.slice(-20);
      }
    },
    clearGeofenceAlert: (state, action) => {
      const alertId = action.payload;
      state.geofenceAlerts = state.geofenceAlerts.filter(alert => alert.id !== alertId);
    },
    clearAllAlerts: (state) => {
      state.geofenceAlerts = [];
    },
  },
});

export const {
  setGeofences,
  addGeofence,
  updateGeofence,
  deleteGeofence,
  setCurrentZone,
  addGeofenceAlert,
  clearGeofenceAlert,
  clearAllAlerts,
} = geofenceSlice.actions;

export default geofenceSlice.reducer;
