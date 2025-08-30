import React, { useState, useEffect } from 'react';
import { View, StyleSheet, FlatList, Alert } from 'react-native';
import { useSelector, useDispatch } from 'react-redux';
import {
  Card,
  Text,
  FAB,
  Chip,
  Button,
  Portal,
  Modal,
  TextInput,
  Menu,
  Divider,
  IconButton,
  ProgressBar,
} from 'react-native-paper';
import { setTasks, addTask, updateTask, setTaskFilters } from '../store/slices/taskSlice';
import { useGetTasksQuery, useUpdateTaskStatusMutation } from '../store/api/trackingApi';
import DatabaseService from '../services/DatabaseService';

export default function TasksScreen() {
  const dispatch = useDispatch();
  const { tasks, activeTasks, taskFilters, automatedTasks } = useSelector(state => state.tasks);
  const { currentLocation } = useSelector(state => state.tracking);
  
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [showFilterMenu, setShowFilterMenu] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);
  const [newTask, setNewTask] = useState({
    title: '',
    description: '',
    priority: 'medium',
    dueDate: '',
  });

  const { data: serverTasks, refetch } = useGetTasksQuery('current_user');
  const [updateTaskStatus] = useUpdateTaskStatusMutation();

  useEffect(() => {
    loadTasks();
  }, []);

  useEffect(() => {
    if (serverTasks) {
      dispatch(setTasks(serverTasks));
    }
  }, [serverTasks, dispatch]);

  const loadTasks = async () => {
    try {
      const localTasks = await DatabaseService.getTasks();
      if (localTasks.length > 0) {
        dispatch(setTasks(localTasks));
      }
    } catch (error) {
      console.error('Error loading tasks:', error);
    }
  };

  const handleCreateTask = async () => {
    if (!newTask.title.trim()) {
      Alert.alert('Error', 'Task title is required');
      return;
    }

    const task = {
      id: Date.now().toString(),
      ...newTask,
      status: 'pending',
      createdAt: Date.now(),
      location: currentLocation,
      assignedTo: 'current_user',
    };

    try {
      await DatabaseService.saveTask(task);
      dispatch(addTask(task));
      setNewTask({ title: '', description: '', priority: 'medium', dueDate: '' });
      setShowTaskModal(false);
    } catch (error) {
      console.error('Error creating task:', error);
      Alert.alert('Error', 'Failed to create task');
    }
  };

  const handleUpdateTaskStatus = async (taskId, newStatus) => {
    try {
      await updateTaskStatus({ taskId, status: newStatus });
      dispatch(updateTask({ taskId, updates: { status: newStatus } }));
      
      // Update local database
      const updatedTask = tasks.find(t => t.id === taskId);
      if (updatedTask) {
        await DatabaseService.saveTask({ ...updatedTask, status: newStatus });
      }
    } catch (error) {
      console.error('Error updating task status:', error);
    }
  };

  const getTasksByFilter = () => {
    let filteredTasks = tasks;

    if (taskFilters.status !== 'all') {
      filteredTasks = filteredTasks.filter(task => task.status === taskFilters.status);
    }

    if (taskFilters.priority !== 'all') {
      filteredTasks = filteredTasks.filter(task => task.priority === taskFilters.priority);
    }

    return filteredTasks;
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high': return '#F44336';
      case 'medium': return '#FF9800';
      case 'low': return '#4CAF50';
      default: return '#757575';
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed': return '#4CAF50';
      case 'in_progress': return '#2196F3';
      case 'pending': return '#FF9800';
      default: return '#757575';
    }
  };

  const renderTaskItem = ({ item }) => (
    <Card style={styles.taskCard} onPress={() => setSelectedTask(item)}>
      <Card.Content>
        <View style={styles.taskHeader}>
          <Text variant="titleMedium" style={styles.taskTitle}>{item.title}</Text>
          <View style={styles.taskChips}>
            <Chip
              mode="outlined"
              textStyle={{ color: getPriorityColor(item.priority) }}
              style={{ borderColor: getPriorityColor(item.priority) }}
            >
              {item.priority}
            </Chip>
            <Chip
              mode="flat"
              textStyle={{ color: getStatusColor(item.status) }}
              style={{ backgroundColor: `${getStatusColor(item.status)}20` }}
            >
              {item.status}
            </Chip>
          </View>
        </View>
        
        {item.description && (
          <Text variant="bodyMedium" style={styles.taskDescription}>
            {item.description}
          </Text>
        )}
        
        {item.dueDate && (
          <Text variant="bodySmall" style={styles.dueDate}>
            Due: {new Date(item.dueDate).toLocaleDateString()}
          </Text>
        )}

        <View style={styles.taskActions}>
          {item.status === 'pending' && (
            <Button
              mode="outlined"
              onPress={() => handleUpdateTaskStatus(item.id, 'in_progress')}
              style={styles.actionButton}
            >
              Start
            </Button>
          )}
          {item.status === 'in_progress' && (
            <Button
              mode="contained"
              onPress={() => handleUpdateTaskStatus(item.id, 'completed')}
              style={styles.actionButton}
            >
              Complete
            </Button>
          )}
          {item.status === 'completed' && (
            <Text variant="bodySmall" style={styles.completedText}>
              ✓ Completed
            </Text>
          )}
        </View>
      </Card.Content>
    </Card>
  );

  const filteredTasks = getTasksByFilter();
  const completionRate = tasks.length > 0 ? 
    (tasks.filter(t => t.status === 'completed').length / tasks.length) : 0;

  return (
    <View style={styles.container}>
      {/* Stats Header */}
      <Card style={styles.statsCard}>
        <Card.Content>
          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <Text variant="headlineSmall">{activeTasks.length}</Text>
              <Text variant="bodySmall">Active Tasks</Text>
            </View>
            <View style={styles.statItem}>
              <Text variant="headlineSmall">{tasks.filter(t => t.status === 'completed').length}</Text>
              <Text variant="bodySmall">Completed</Text>
            </View>
            <View style={styles.statItem}>
              <Text variant="headlineSmall">{automatedTasks.length}</Text>
              <Text variant="bodySmall">Automated</Text>
            </View>
          </View>
          <View style={styles.progressSection}>
            <Text variant="bodyMedium">Completion Rate</Text>
            <ProgressBar progress={completionRate} style={styles.progressBar} />
            <Text variant="bodySmall">{Math.round(completionRate * 100)}%</Text>
          </View>
        </Card.Content>
      </Card>

      {/* Filter Controls */}
      <View style={styles.filterRow}>
        <Menu
          visible={showFilterMenu}
          onDismiss={() => setShowFilterMenu(false)}
          anchor={
            <Button
              mode="outlined"
              onPress={() => setShowFilterMenu(true)}
              icon="filter"
            >
              Filter
            </Button>
          }
        >
          <Menu.Item
            onPress={() => {
              dispatch(setTaskFilters({ status: 'all' }));
              setShowFilterMenu(false);
            }}
            title="All Tasks"
          />
          <Menu.Item
            onPress={() => {
              dispatch(setTaskFilters({ status: 'pending' }));
              setShowFilterMenu(false);
            }}
            title="Pending"
          />
          <Menu.Item
            onPress={() => {
              dispatch(setTaskFilters({ status: 'in_progress' }));
              setShowFilterMenu(false);
            }}
            title="In Progress"
          />
          <Menu.Item
            onPress={() => {
              dispatch(setTaskFilters({ status: 'completed' }));
              setShowFilterMenu(false);
            }}
            title="Completed"
          />
        </Menu>
      </View>

      {/* Task List */}
      <FlatList
        data={filteredTasks}
        renderItem={renderTaskItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.taskList}
        showsVerticalScrollIndicator={false}
      />

      {/* Create Task FAB */}
      <FAB
        icon="plus"
        style={styles.fab}
        onPress={() => setShowTaskModal(true)}
      />

      {/* Create Task Modal */}
      <Portal>
        <Modal
          visible={showTaskModal}
          onDismiss={() => setShowTaskModal(false)}
          contentContainerStyle={styles.modal}
        >
          <Text variant="headlineSmall" style={styles.modalTitle}>Create New Task</Text>
          
          <TextInput
            label="Task Title"
            value={newTask.title}
            onChangeText={(text) => setNewTask({ ...newTask, title: text })}
            style={styles.input}
          />
          
          <TextInput
            label="Description"
            value={newTask.description}
            onChangeText={(text) => setNewTask({ ...newTask, description: text })}
            multiline
            numberOfLines={3}
            style={styles.input}
          />
          
          <TextInput
            label="Due Date (YYYY-MM-DD)"
            value={newTask.dueDate}
            onChangeText={(text) => setNewTask({ ...newTask, dueDate: text })}
            style={styles.input}
          />

          <View style={styles.prioritySection}>
            <Text variant="bodyMedium">Priority:</Text>
            <View style={styles.priorityChips}>
              {['low', 'medium', 'high'].map(priority => (
                <Chip
                  key={priority}
                  mode={newTask.priority === priority ? 'flat' : 'outlined'}
                  selected={newTask.priority === priority}
                  onPress={() => setNewTask({ ...newTask, priority })}
                  style={styles.priorityChip}
                >
                  {priority}
                </Chip>
              ))}
            </View>
          </View>

          <View style={styles.modalActions}>
            <Button
              mode="outlined"
              onPress={() => setShowTaskModal(false)}
              style={styles.modalButton}
            >
              Cancel
            </Button>
            <Button
              mode="contained"
              onPress={handleCreateTask}
              style={styles.modalButton}
            >
              Create
            </Button>
          </View>
        </Modal>
      </Portal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  statsCard: {
    margin: 16,
    elevation: 2,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 16,
  },
  statItem: {
    alignItems: 'center',
  },
  progressSection: {
    alignItems: 'center',
  },
  progressBar: {
    width: '100%',
    marginVertical: 8,
  },
  filterRow: {
    paddingHorizontal: 16,
    marginBottom: 8,
  },
  taskList: {
    paddingHorizontal: 16,
    paddingBottom: 80,
  },
  taskCard: {
    marginBottom: 12,
    elevation: 1,
  },
  taskHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  taskTitle: {
    flex: 1,
    marginRight: 8,
  },
  taskChips: {
    flexDirection: 'row',
    gap: 4,
  },
  taskDescription: {
    marginBottom: 8,
    color: '#666',
  },
  dueDate: {
    color: '#888',
    marginBottom: 12,
  },
  taskActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  actionButton: {
    marginLeft: 8,
  },
  completedText: {
    color: '#4CAF50',
    fontWeight: 'bold',
  },
  fab: {
    position: 'absolute',
    margin: 16,
    right: 0,
    bottom: 0,
  },
  modal: {
    backgroundColor: 'white',
    padding: 20,
    margin: 20,
    borderRadius: 8,
  },
  modalTitle: {
    marginBottom: 16,
    textAlign: 'center',
  },
  input: {
    marginBottom: 12,
  },
  prioritySection: {
    marginBottom: 16,
  },
  priorityChips: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 8,
  },
  priorityChip: {
    flex: 1,
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  modalButton: {
    flex: 1,
  },
});