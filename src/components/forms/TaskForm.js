import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, Alert } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import {
  Card,
  Text,
  TextInput,
  Button,
  Chip,
  SegmentedButtons,
  IconButton,
  HelperText,
} from 'react-native-paper';
import { addTask, updateTask } from '../../store/slices/taskSlice';
import { validateTask } from '../../utils/validation';
import { generateId } from '../../utils/helpers';

export default function TaskForm({ 
  task = null, 
  onClose, 
  onSubmit,
  mode = 'create' // 'create' or 'edit'
}) {
  const dispatch = useDispatch();
  const { currentLocation } = useSelector(state => state.tracking);
  
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    priority: 'medium',
    dueDate: '',
    assignedTo: 'current_user',
    location: null,
    ...task,
  });
  
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (task) {
      setFormData({
        title: task.title || '',
        description: task.description || '',
        priority: task.priority || 'medium',
        dueDate: task.dueDate || '',
        assignedTo: task.assignedTo || 'current_user',
        location: task.location || null,
      });
    }
  }, [task]);

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value,
    }));
    
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({
        ...prev,
        [field]: null,
      }));
    }
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    
    // Validate form
    const validation = validateTask(formData);
    if (!validation.isValid) {
      setErrors(validation.errors);
      setIsSubmitting(false);
      return;
    }

    try {
      const taskData = {
        ...formData,
        id: task?.id || generateId(),
        status: task?.status || 'pending',
        createdAt: task?.createdAt || Date.now(),
        updatedAt: Date.now(),
        location: currentLocation,
      };

      if (mode === 'create') {
        dispatch(addTask(taskData));
      } else {
        dispatch(updateTask({ taskId: task.id, updates: taskData }));
      }

      if (onSubmit) {
        onSubmit(taskData);
      }

      if (onClose) {
        onClose();
      }
    } catch (error) {
      console.error('Error saving task:', error);
      Alert.alert('Error', 'Failed to save task. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancel = () => {
    if (onClose) {
      onClose();
    }
  };

  const priorityOptions = [
    { value: 'low', label: 'Low', icon: 'arrow-down', color: '#4CAF50' },
    { value: 'medium', label: 'Medium', icon: 'minus', color: '#FF9800' },
    { value: 'high', label: 'High', icon: 'arrow-up', color: '#F44336' },
  ];

  const getCurrentPriorityConfig = () => {
    return priorityOptions.find(option => option.value === formData.priority) || priorityOptions[1];
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <Card style={styles.formCard}>
        <Card.Content>
          <View style={styles.header}>
            <Text variant="headlineSmall">
              {mode === 'create' ? 'Create New Task' : 'Edit Task'}
            </Text>
            {onClose && (
              <IconButton
                icon="close"
                size={24}
                onPress={handleCancel}
              />
            )}
          </View>

          {/* Title Input */}
          <View style={styles.inputGroup}>
            <TextInput
              label="Task Title *"
              value={formData.title}
              onChangeText={(text) => handleInputChange('title', text)}
              mode="outlined"
              style={styles.input}
              error={!!errors.title}
              maxLength={100}
            />
            <HelperText type="error" visible={!!errors.title}>
              {errors.title}
            </HelperText>
          </View>

          {/* Description Input */}
          <View style={styles.inputGroup}>
            <TextInput
              label="Description"
              value={formData.description}
              onChangeText={(text) => handleInputChange('description', text)}
              mode="outlined"
              multiline
              numberOfLines={3}
              style={styles.input}
              error={!!errors.description}
              maxLength={500}
            />
            <HelperText type="error" visible={!!errors.description}>
              {errors.description}
            </HelperText>
          </View>

          {/* Priority Selection */}
          <View style={styles.inputGroup}>
            <Text variant="bodyMedium" style={styles.fieldLabel}>
              Priority
            </Text>
            <View style={styles.priorityContainer}>
              {priorityOptions.map((option) => (
                <Chip
                  key={option.value}
                  mode={formData.priority === option.value ? 'flat' : 'outlined'}
                  selected={formData.priority === option.value}
                  onPress={() => handleInputChange('priority', option.value)}
                  icon={option.icon}
                  style={[
                    styles.priorityChip,
                    {
                      borderColor: option.color,
                      backgroundColor: formData.priority === option.value 
                        ? `${option.color}20` 
                        : 'transparent'
                    }
                  ]}
                  textStyle={{
                    color: formData.priority === option.value ? option.color : undefined
                  }}
                >
                  {option.label}
                </Chip>
              ))}
            </View>
          </View>

          {/* Due Date Input */}
          <View style={styles.inputGroup}>
            <TextInput
              label="Due Date (YYYY-MM-DD)"
              value={formData.dueDate}
              onChangeText={(text) => handleInputChange('dueDate', text)}
              mode="outlined"
              style={styles.input}
              error={!!errors.dueDate}
              placeholder="2024-12-31"
              right={<TextInput.Icon icon="calendar" />}
            />
            <HelperText type="error" visible={!!errors.dueDate}>
              {errors.dueDate}
            </HelperText>
            <HelperText type="info" visible={!errors.dueDate}>
              Optional: Leave empty for no due date
            </HelperText>
          </View>

          {/* Location Info */}
          {currentLocation && (
            <View style={styles.locationInfo}>
              <Text variant="bodySmall" style={styles.locationLabel}>
                📍 Current Location
              </Text>
              <Text variant="bodySmall" style={styles.locationText}>
                {currentLocation.latitude.toFixed(6)}, {currentLocation.longitude.toFixed(6)}
              </Text>
              <Text variant="bodySmall" style={styles.locationAccuracy}>
                Accuracy: ±{Math.round(currentLocation.accuracy || 0)}m
              </Text>
            </View>
          )}

          {/* Action Buttons */}
          <View style={styles.buttonContainer}>
            <Button
              mode="outlined"
              onPress={handleCancel}
              style={styles.button}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button
              mode="contained"
              onPress={handleSubmit}
              style={styles.button}
              loading={isSubmitting}
              disabled={isSubmitting}
            >
              {mode === 'create' ? 'Create Task' : 'Update Task'}
            </Button>
          </View>
        </Card.Content>
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  formCard: {
    margin: 16,
    elevation: 2,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  inputGroup: {
    marginBottom: 16,
  },
  input: {
    backgroundColor: 'white',
  },
  fieldLabel: {
    marginBottom: 8,
    fontWeight: '500',
  },
  priorityContainer: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
  },
  priorityChip: {
    flex: 1,
    minWidth: '30%',
  },
  locationInfo: {
    backgroundColor: '#E3F2FD',
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
  },
  locationLabel: {
    fontWeight: '500',
    marginBottom: 4,
  },
  locationText: {
    color: '#666',
    marginBottom: 2,
  },
  locationAccuracy: {
    color: '#888',
    fontSize: 11,
  },
  buttonContainer: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 8,
  },
  button: {
    flex: 1,
  },
});
