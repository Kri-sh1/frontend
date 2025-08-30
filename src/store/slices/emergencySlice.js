import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  emergencyAlerts: [],
  activeEmergencies: [],
  emergencyContacts: [],
  panicMode: false,
  lastEmergencyLocation: null,
};

const emergencySlice = createSlice({
  name: 'emergency',
  initialState,
  reducers: {
    triggerEmergency: (state, action) => {
      const emergency = {
        id: Date.now().toString(),
        type: action.payload.type || 'general',
        location: action.payload.location,
        timestamp: Date.now(),
        status: 'active',
        description: action.payload.description,
        userId: action.payload.userId,
      };
      state.emergencyAlerts.push(emergency);
      state.activeEmergencies.push(emergency);
      state.panicMode = true;
      state.lastEmergencyLocation = action.payload.location;
    },
    resolveEmergency: (state, action) => {
      const emergencyId = action.payload;
      const emergencyIndex = state.emergencyAlerts.findIndex(e => e.id === emergencyId);
      if (emergencyIndex !== -1) {
        state.emergencyAlerts[emergencyIndex].status = 'resolved';
        state.emergencyAlerts[emergencyIndex].resolvedAt = Date.now();
      }
      state.activeEmergencies = state.activeEmergencies.filter(e => e.id !== emergencyId);
      if (state.activeEmergencies.length === 0) {
        state.panicMode = false;
      }
    },
    setPanicMode: (state, action) => {
      state.panicMode = action.payload;
    },
    setEmergencyContacts: (state, action) => {
      state.emergencyContacts = action.payload;
    },
    addEmergencyContact: (state, action) => {
      state.emergencyContacts.push(action.payload);
    },
    removeEmergencyContact: (state, action) => {
      const contactId = action.payload;
      state.emergencyContacts = state.emergencyContacts.filter(c => c.id !== contactId);
    },
    clearEmergencyHistory: (state) => {
      state.emergencyAlerts = state.emergencyAlerts.filter(e => e.status === 'active');
    },
  },
});

export const {
  triggerEmergency,
  resolveEmergency,
  setPanicMode,
  setEmergencyContacts,
  addEmergencyContact,
  removeEmergencyContact,
  clearEmergencyHistory,
} = emergencySlice.actions;

export default emergencySlice.reducer;
