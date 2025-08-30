import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  tasks: [],
  activeTasks: [],
  completedTasks: [],
  automatedTasks: [],
  taskFilters: {
    status: 'all',
    priority: 'all',
    assignee: 'all',
  },
  selectedTask: null,
};

const taskSlice = createSlice({
  name: 'tasks',
  initialState,
  reducers: {
    setTasks: (state, action) => {
      state.tasks = action.payload;
      state.activeTasks = action.payload.filter(task => 
        ['pending', 'in_progress'].includes(task.status)
      );
      state.completedTasks = action.payload.filter(task => 
        task.status === 'completed'
      );
    },
    addTask: (state, action) => {
      state.tasks.push(action.payload);
      if (['pending', 'in_progress'].includes(action.payload.status)) {
        state.activeTasks.push(action.payload);
      }
    },
    updateTask: (state, action) => {
      const { taskId, updates } = action.payload;
      const taskIndex = state.tasks.findIndex(task => task.id === taskId);
      if (taskIndex !== -1) {
        state.tasks[taskIndex] = { ...state.tasks[taskIndex], ...updates };
        
        // Update filtered arrays
        state.activeTasks = state.tasks.filter(task => 
          ['pending', 'in_progress'].includes(task.status)
        );
        state.completedTasks = state.tasks.filter(task => 
          task.status === 'completed'
        );
      }
    },
    deleteTask: (state, action) => {
      const taskId = action.payload;
      state.tasks = state.tasks.filter(task => task.id !== taskId);
      state.activeTasks = state.activeTasks.filter(task => task.id !== taskId);
      state.completedTasks = state.completedTasks.filter(task => task.id !== taskId);
    },
    setTaskFilters: (state, action) => {
      state.taskFilters = { ...state.taskFilters, ...action.payload };
    },
    selectTask: (state, action) => {
      state.selectedTask = action.payload;
    },
    addAutomatedTask: (state, action) => {
      state.automatedTasks.push(action.payload);
    },
    removeAutomatedTask: (state, action) => {
      const taskId = action.payload;
      state.automatedTasks = state.automatedTasks.filter(task => task.id !== taskId);
    },
  },
});

export const {
  setTasks,
  addTask,
  updateTask,
  deleteTask,
  setTaskFilters,
  selectTask,
  addAutomatedTask,
  removeAutomatedTask,
} = taskSlice.actions;

export default taskSlice.reducer;
