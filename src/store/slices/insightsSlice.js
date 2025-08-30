import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  analytics: {
    productivity: [],
    locationHeatmap: [],
    timeSpent: [],
    taskCompletion: [],
  },
  insights: [],
  recommendations: [],
  reports: [],
  dateRange: {
    start: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    end: new Date().toISOString().split('T')[0],
  },
};

const insightsSlice = createSlice({
  name: 'insights',
  initialState,
  reducers: {
    setAnalytics: (state, action) => {
      state.analytics = { ...state.analytics, ...action.payload };
    },
    addInsight: (state, action) => {
      state.insights.push({
        ...action.payload,
        id: Date.now().toString(),
        timestamp: Date.now(),
      });
    },
    setInsights: (state, action) => {
      state.insights = action.payload;
    },
    addRecommendation: (state, action) => {
      state.recommendations.push({
        ...action.payload,
        id: Date.now().toString(),
        timestamp: Date.now(),
      });
    },
    setRecommendations: (state, action) => {
      state.recommendations = action.payload;
    },
    dismissRecommendation: (state, action) => {
      const recommendationId = action.payload;
      state.recommendations = state.recommendations.filter(r => r.id !== recommendationId);
    },
    addReport: (state, action) => {
      state.reports.push({
        ...action.payload,
        id: Date.now().toString(),
        generatedAt: Date.now(),
      });
    },
    setDateRange: (state, action) => {
      state.dateRange = action.payload;
    },
  },
});

export const {
  setAnalytics,
  addInsight,
  setInsights,
  addRecommendation,
  setRecommendations,
  dismissRecommendation,
  addReport,
  setDateRange,
} = insightsSlice.actions;

export default insightsSlice.reducer;
