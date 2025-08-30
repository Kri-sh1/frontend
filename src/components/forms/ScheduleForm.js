import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, Alert } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import {
  Card,
  Text,
  TextInput,
  Button,
  Chip,
  IconButton,
  HelperText,
  Switch,
} from 'react-native-paper';
import { addSchedule, updateSchedule } from '../../store/slices/scheduleSlice';
import { validateSchedule } from '../../utils/validation';
import { generateId, formatDate } from '../../utils/helpers';

export default function ScheduleForm({ 
  schedule = null, 
  onClose, 
  onSubmit,
  mode = 'create' // 'create' or 'edit'
}) {
  const dispatch = useDispatch();
  const { currentLocation } = useSelector(state => state.tracking);
  
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    date: new Date().toISOString().split('T')[0],
    startTime: '09:00',
    endTime: '10:00',
    location: '',
    isRecurring: false,
    recurringType: 'weekly',
    participants: [],
    ...schedule,
  });
  
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (schedule) {
      setFormData({
        title: schedule.title || '',
        description: schedule.description || '',
        date: schedule.date || new Date().toISOString().split('T')[0],
        startTime: schedule.startTime || '09:00',
        endTime: schedule.endTime || '10:00',
        location: schedule.location || '',
        isRecurring: schedule.isRecurring || false,
        recurringType: schedule.recurringType || 'weekly',
        participants: schedule.participants || [],
      });
    }
  }, [schedule]);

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
    const validation = validateSchedule(formData);
    if (!validation.isValid) {
      setErrors(validation.errors);
      setIsSubmitting(false);
      return;
    }

    try {
      const scheduleData = {
        ...formData,
        id: schedule?.id || generateId(),
        userId: 'current_user',
        createdAt: schedule?.createdAt || Date.now(),
        updatedAt: Date.now(),
        status: 'scheduled',
      };

      if (mode === 'create') {
        dispatch(addSchedule(scheduleData));
      } else {
        dispatch(updateSchedule({ scheduleId: schedule.id, updates: scheduleData }));
      }

      if (onSubmit) {
        onSubmit(scheduleData);
      }

      if (onClose) {
        onClose();
      }
    } catch (error) {
      console.error('Error saving schedule:', error);
      Alert.alert('Error', 'Failed to save schedule. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancel = () => {
    if (onClose) {
      onClose();
    }
  };

  const recurringOptions = [
    { value: 'daily', label: 'Daily' },
    { value: 'weekly', label: 'Weekly' },
    { value: 'monthly', label: 'Monthly' },
  ];

  const suggestedTimes = [
    '08:00', '09:00', '10:00', '11:00', '12:00',
    '13:00', '14:00', '15:00', '16:00', '17:00'
  ];

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <Card style={styles.formCard}>
        <Card.Content>
          <View style={styles.header}>
            <Text variant="headlineSmall">
              {mode === 'create' ? 'Create Schedule' : 'Edit Schedule'}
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
              label="Schedule Title *"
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
              numberOfLines={2}
              style={styles.input}
              error={!!errors.description}
              maxLength={300}
            />
            <HelperText type="error" visible={!!errors.description}>
              {errors.description}
            </HelperText>
          </View>

          {/* Date Input */}
          <View style={styles.inputGroup}>
            <TextInput
              label="Date *"
              value={formData.date}
              onChangeText={(text) => handleInputChange('date', text)}
              mode="outlined"
              style={styles.input}
              error={!!errors.date}
              placeholder="YYYY-MM-DD"
              right={<TextInput.Icon icon="calendar" />}
            />
            <HelperText type="error" visible={!!errors.date}>
              {errors.date}
            </HelperText>
          </View>

          {/* Time Inputs */}
          <View style={styles.timeRow}>
            <View style={[styles.inputGroup, styles.timeInput]}>
              <TextInput
                label="Start Time *"
                value={formData.startTime}
                onChangeText={(text) => handleInputChange('startTime', text)}
                mode="outlined"
                style={styles.input}
                error={!!errors.startTime}
                placeholder="HH:MM"
                right={<TextInput.Icon icon="clock" />}
              />
              <HelperText type="error" visible={!!errors.startTime}>
                {errors.startTime}
              </HelperText>
            </View>

            <View style={[styles.inputGroup, styles.timeInput]}>
              <TextInput
                label="End Time *"
                value={formData.endTime}
                onChangeText={(text) => handleInputChange('endTime', text)}
                mode="outlined"
                style={styles.input}
                error={!!errors.endTime}
                placeholder="HH:MM"
                right={<TextInput.Icon icon="clock" />}
              />
              <HelperText type="error" visible={!!errors.endTime}>
                {errors.endTime}
              </HelperText>
            </View>
          </View>

          {/* Quick Time Selection */}
          <View style={styles.inputGroup}>
            <Text variant="bodyMedium" style={styles.fieldLabel}>
              Quick Time Selection
            </Text>
            <View style={styles.timeChipsContainer}>
              {suggestedTimes.map((time) => (
                <Chip
                  key={time}
                  mode="outlined"
                  onPress={() => handleInputChange('startTime', time)}
                  style={styles.timeChip}
                >
                  {time}
                </Chip>
              ))}
            </View>
          </View>

          {/* Location Input */}
          <View style={styles.inputGroup}>
            <TextInput
              label="Location"
              value={formData.location}
              onChangeText={(text) => handleInputChange('location', text)}
              mode="outlined"
              style={styles.input}
              right={<TextInput.Icon icon="map-marker" />}
            />
          </View>

          {/* Recurring Schedule */}
          <View style={styles.inputGroup}>
            <View style={styles.switchRow}>
              <Text variant="bodyMedium">Recurring Schedule</Text>
              <Switch
                value={formData.isRecurring}
                onValueChange={(value) => handleInputChange('isRecurring', value)}
              />
            </View>
            
            {formData.isRecurring && (
              <View style={styles.recurringOptions}>
                <Text variant="bodySmall" style={styles.fieldLabel}>
                  Repeat every:
                </Text>
                <View style={styles.recurringChips}>
                  {recurringOptions.map((option) => (
                    <Chip
                      key={option.value}
                      mode={formData.recurringType === option.value ? 'flat' : 'outlined'}
                      selected={formData.recurringType === option.value}
                      onPress={() => handleInputChange('recurringType', option.value)}
                      style={styles.recurringChip}
                    >
                      {option.label}
                    </Chip>
                  ))}
                </View>
              </View>
            )}
          </View>

          {/* Duration Info */}
          {formData.startTime && formData.endTime && (
            <View style={styles.durationInfo}>
              <Text variant="bodySmall" style={styles.durationLabel}>
                ⏱️ Duration: {calculateDuration(formData.startTime, formData.endTime)}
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
              {mode === 'create' ? 'Create Schedule' : 'Update Schedule'}
            </Button>
          </View>
        </Card.Content>
      </Card>
    </ScrollView>
  );
}

// Helper function to calculate duration
const calculateDuration = (startTime, endTime) => {
  if (!startTime || !endTime) return '';
  
  const [startHour, startMin] = startTime.split(':').map(Number);
  const [endHour, endMin] = endTime.split(':').map(Number);
  
  const startMinutes = startHour * 60 + startMin;
  const endMinutes = endHour * 60 + endMin;
  
  if (endMinutes <= startMinutes) return 'Invalid time range';
  
  const durationMinutes = endMinutes - startMinutes;
  const hours = Math.floor(durationMinutes / 60);
  const minutes = durationMinutes % 60;
  
  if (hours === 0) {
    return `${minutes} minutes`;
  } else if (minutes === 0) {
    return `${hours} hour${hours > 1 ? 's' : ''}`;
  } else {
    return `${hours}h ${minutes}m`;
  }
};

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
  timeRow: {
    flexDirection: 'row',
    gap: 12,
  },
  timeInput: {
    flex: 1,
  },
  timeChipsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  timeChip: {
    marginBottom: 4,
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  recurringOptions: {
    marginTop: 8,
    padding: 12,
    backgroundColor: '#F5F5F5',
    borderRadius: 8,
  },
  recurringChips: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
  },
  recurringChip: {
    flex: 1,
    minWidth: '30%',
  },
  durationInfo: {
    backgroundColor: '#E8F5E8',
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
  },
  durationLabel: {
    fontWeight: '500',
    color: '#2E7D32',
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
