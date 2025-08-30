import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

export const trackingApi = createApi({
  reducerPath: 'trackingApi',
  baseQuery: fetchBaseQuery({
    baseUrl: '/api/',
    prepareHeaders: (headers, { getState }) => {
      headers.set('Content-Type', 'application/json');
      return headers;
    },
  }),
  tagTypes: ['Location', 'Task', 'Geofence', 'Emergency', 'Schedule'],
  endpoints: (builder) => ({
    // Location tracking endpoints
    updateLocation: builder.mutation({
      query: (locationData) => ({
        url: 'location/update',
        method: 'POST',
        body: locationData,
      }),
      invalidatesTags: ['Location'],
    }),
    getTeamLocations: builder.query({
      query: () => 'location/team',
      providesTags: ['Location'],
      keepUnusedDataFor: 30,
    }),
    
    // Task management endpoints
    getTasks: builder.query({
      query: (userId) => `tasks/${userId}`,
      providesTags: ['Task'],
    }),
    updateTaskStatus: builder.mutation({
      query: ({ taskId, status }) => ({
        url: `tasks/${taskId}/status`,
        method: 'PATCH',
        body: { status },
      }),
      invalidatesTags: ['Task'],
    }),
    
    // Geofence endpoints
    getGeofences: builder.query({
      query: () => 'geofences',
      providesTags: ['Geofence'],
    }),
    checkGeofenceEntry: builder.mutation({
      query: (data) => ({
        url: 'geofences/check',
        method: 'POST',
        body: data,
      }),
    }),
    
    // Emergency endpoints
    sendEmergencyAlert: builder.mutation({
      query: (alertData) => ({
        url: 'emergency/alert',
        method: 'POST',
        body: alertData,
      }),
      invalidatesTags: ['Emergency'],
    }),
    
    // Schedule endpoints
    getSchedule: builder.query({
      query: (userId) => `schedule/${userId}`,
      providesTags: ['Schedule'],
    }),
    
    // Analytics endpoints
    getInsights: builder.query({
      query: (params) => ({
        url: 'insights',
        params,
      }),
    }),
  }),
});

export const {
  useUpdateLocationMutation,
  useGetTeamLocationsQuery,
  useGetTasksQuery,
  useUpdateTaskStatusMutation,
  useGetGeofencesQuery,
  useCheckGeofenceEntryMutation,
  useSendEmergencyAlertMutation,
  useGetScheduleQuery,
  useGetInsightsQuery,
} = trackingApi;
