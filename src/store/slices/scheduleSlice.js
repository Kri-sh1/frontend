import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  schedules: [],
  todaySchedule: [],
  upcomingSchedules: [],
  smartSuggestions: [],
  scheduleFilters: {
    date: new Date().toISOString().split('T')[0],
    status: 'all',
  },
};

const scheduleSlice = createSlice({
  name: 'schedule',
  initialState,
  reducers: {
    setSchedules: (state, action) => {
      state.schedules = action.payload;
      const today = new Date().toISOString().split('T')[0];
      state.todaySchedule = action.payload.filter(schedule => 
        schedule.date === today
      );
      state.upcomingSchedules = action.payload.filter(schedule => 
        new Date(schedule.date) > new Date()
      );
    },
    addSchedule: (state, action) => {
      state.schedules.push(action.payload);
      const today = new Date().toISOString().split('T')[0];
      if (action.payload.date === today) {
        state.todaySchedule.push(action.payload);
      }
      if (new Date(action.payload.date) > new Date()) {
        state.upcomingSchedules.push(action.payload);
      }
    },
    updateSchedule: (state, action) => {
      const { scheduleId, updates } = action.payload;
      const scheduleIndex = state.schedules.findIndex(s => s.id === scheduleId);
      if (scheduleIndex !== -1) {
        state.schedules[scheduleIndex] = { ...state.schedules[scheduleIndex], ...updates };
        
        // Update filtered arrays
        const today = new Date().toISOString().split('T')[0];
        state.todaySchedule = state.schedules.filter(schedule => 
          schedule.date === today
        );
        state.upcomingSchedules = state.schedules.filter(schedule => 
          new Date(schedule.date) > new Date()
        );
      }
    },
    deleteSchedule: (state, action) => {
      const scheduleId = action.payload;
      state.schedules = state.schedules.filter(s => s.id !== scheduleId);
      state.todaySchedule = state.todaySchedule.filter(s => s.id !== scheduleId);
      state.upcomingSchedules = state.upcomingSchedules.filter(s => s.id !== scheduleId);
    },
    setSmartSuggestions: (state, action) => {
      state.smartSuggestions = action.payload;
    },
    setScheduleFilters: (state, action) => {
      state.scheduleFilters = { ...state.scheduleFilters, ...action.payload };
    },
  },
});

export const {
  setSchedules,
  addSchedule,
  updateSchedule,
  deleteSchedule,
  setSmartSuggestions,
  setScheduleFilters,
} = scheduleSlice.actions;

export default scheduleSlice.reducer;
