import { configureStore } from '@reduxjs/toolkit';
import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { createSlice } from '@reduxjs/toolkit';

// RTK Query API slice
export const trackingApi = createApi({
  reducerPath: 'trackingApi',
  baseQuery: fetchBaseQuery({
    baseUrl: '/api/',
  }),
  tagTypes: ['Task', 'Tracking', 'Schedule', 'Emergency', 'Geofence', 'Insight'],
  endpoints: (builder) => ({
    getTasks: builder.query({
      query: () => 'tasks',
      providesTags: ['Task'],
    }),
    createTask: builder.mutation({
      query: (task) => ({
        url: 'tasks',
        method: 'POST',
        body: task,
      }),
      invalidatesTags: ['Task'],
    }),
    getTrackingData: builder.query({
      query: () => 'tracking',
      providesTags: ['Tracking'],
    }),
    updateLocation: builder.mutation({
      query: (location) => ({
        url: 'tracking/location',
        method: 'PUT',
        body: location,
      }),
      invalidatesTags: ['Tracking'],
    }),
    getSchedule: builder.query({
      query: () => 'schedule',
      providesTags: ['Schedule'],
    }),
    getEmergencyContacts: builder.query({
      query: () => 'emergency/contacts',
      providesTags: ['Emergency'],
    }),
    triggerEmergency: builder.mutation({
      query: (emergency) => ({
        url: 'emergency/trigger',
        method: 'POST',
        body: emergency,
      }),
      invalidatesTags: ['Emergency'],
    }),
    getGeofences: builder.query({
      query: () => 'geofences',
      providesTags: ['Geofence'],
    }),
    getInsights: builder.query({
      query: () => 'insights',
      providesTags: ['Insight'],
    }),
  }),
});

// Local state slices
const tasksSlice = createSlice({
  name: 'tasks',
  initialState: {
    currentTask: null,
    taskList: [],
    isLoading: false,
  },
  reducers: {
    setCurrentTask: (state, action) => {
      state.currentTask = action.payload;
    },
    addTask: (state, action) => {
      state.taskList.push(action.payload);
    },
    setLoading: (state, action) => {
      state.isLoading = action.payload;
    },
  },
});

const trackingSlice = createSlice({
  name: 'tracking',
  initialState: {
    currentLocation: null,
    isTracking: false,
    trackingHistory: [],
  },
  reducers: {
    setCurrentLocation: (state, action) => {
      state.currentLocation = action.payload;
    },
    setTracking: (state, action) => {
      state.isTracking = action.payload;
    },
    addTrackingPoint: (state, action) => {
      state.trackingHistory.push(action.payload);
    },
  },
});

const scheduleSlice = createSlice({
  name: 'schedule',
  initialState: {
    currentSchedule: null,
    upcomingEvents: [],
  },
  reducers: {
    setSchedule: (state, action) => {
      state.currentSchedule = action.payload;
    },
    addEvent: (state, action) => {
      state.upcomingEvents.push(action.payload);
    },
  },
});

const emergencySlice = createSlice({
  name: 'emergency',
  initialState: {
    contacts: [],
    isEmergencyActive: false,
    emergencyHistory: [],
  },
  reducers: {
    setContacts: (state, action) => {
      state.contacts = action.payload;
    },
    setEmergencyActive: (state, action) => {
      state.isEmergencyActive = action.payload;
    },
    addEmergencyEvent: (state, action) => {
      state.emergencyHistory.push(action.payload);
    },
  },
});

const geofencesSlice = createSlice({
  name: 'geofences',
  initialState: {
    activeGeofences: [],
    violations: [],
  },
  reducers: {
    setGeofences: (state, action) => {
      state.activeGeofences = action.payload;
    },
    addViolation: (state, action) => {
      state.violations.push(action.payload);
    },
  },
});

const insightsSlice = createSlice({
  name: 'insights',
  initialState: {
    dailyStats: null,
    weeklyStats: null,
    monthlyStats: null,
  },
  reducers: {
    setDailyStats: (state, action) => {
      state.dailyStats = action.payload;
    },
    setWeeklyStats: (state, action) => {
      state.weeklyStats = action.payload;
    },
    setMonthlyStats: (state, action) => {
      state.monthlyStats = action.payload;
    },
  },
});

// Configure store
export const store = configureStore({
  reducer: {
    [trackingApi.reducerPath]: trackingApi.reducer,
    tasks: tasksSlice.reducer,
    tracking: trackingSlice.reducer,
    schedule: scheduleSlice.reducer,
    emergency: emergencySlice.reducer,
    geofences: geofencesSlice.reducer,
    insights: insightsSlice.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: [trackingApi.util.getRunningQueriesThunk.type],
        ignoredActionsPaths: ['meta.arg', 'payload.timestamp'],
        ignoredPaths: ['items.dates'],
      },
    }).concat(trackingApi.middleware),
  devTools: process.env.NODE_ENV !== 'production',
});

// Export RTK Query hooks
export const {
  useGetTasksQuery,
  useCreateTaskMutation,
  useGetTrackingDataQuery,
  useUpdateLocationMutation,
  useGetScheduleQuery,
  useGetEmergencyContactsQuery,
  useTriggerEmergencyMutation,
  useGetGeofencesQuery,
  useGetInsightsQuery,
} = trackingApi;

// Export action creators
export const tasksActions = tasksSlice.actions;
export const trackingActions = trackingSlice.actions;
export const scheduleActions = scheduleSlice.actions;
export const emergencyActions = emergencySlice.actions;
export const geofencesActions = geofencesSlice.actions;
export const insightsActions = insightsSlice.actions;