import React, { useState, useEffect } from 'react';
import { View, StyleSheet, FlatList, ScrollView } from 'react-native';
import { useSelector, useDispatch } from 'react-redux';
import {
  Card,
  Text,
  FAB,
  Button,
  Portal,
  Modal,
  TextInput,
  Chip,
  IconButton,
} from 'react-native-paper';
import { setSchedules, addSchedule, setSmartSuggestions } from '../store/slices/scheduleSlice';

export default function ScheduleScreen() {
  const dispatch = useDispatch();
  const { schedules, todaySchedule, upcomingSchedules, smartSuggestions } = useSelector(state => state.schedule);
  
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [newSchedule, setNewSchedule] = useState({
    title: '',
    description: '',
    date: new Date().toISOString().split('T')[0],
    startTime: '09:00',
    endTime: '10:00',
    location: '',
  });

  useEffect(() => {
    generateSmartSuggestions();
  }, []);

  const generateSmartSuggestions = () => {
    const suggestions = [
      {
        id: '1',
        title: 'Daily Team Standup',
        description: 'Based on your team patterns, consider scheduling daily standups',
        suggestedTime: '09:00',
        confidence: 0.85,
        type: 'recurring',
      },
      {
        id: '2',
        title: 'Zone Inspection - North Wing',
        description: 'Last inspection was 3 days ago, consider scheduling a follow-up',
        suggestedTime: '14:00',
        confidence: 0.75,
        type: 'task-based',
      },
      {
        id: '3',
        title: 'Equipment Maintenance',
        description: 'Optimal time based on usage patterns and team availability',
        suggestedTime: '16:00',
        confidence: 0.90,
        type: 'predictive',
      },
    ];
    dispatch(setSmartSuggestions(suggestions));
  };

  const handleCreateSchedule = async () => {
    const schedule = {
      id: Date.now().toString(),
      ...newSchedule,
      userId: 'current_user',
      createdAt: Date.now(),
    };

    dispatch(addSchedule(schedule));
    setNewSchedule({
      title: '',
      description: '',
      date: new Date().toISOString().split('T')[0],
      startTime: '09:00',
      endTime: '10:00',
      location: '',
    });
    setShowScheduleModal(false);
  };

  const renderSuggestionItem = ({ item }) => (
    <Card style={styles.suggestionCard}>
      <Card.Content>
        <View style={styles.suggestionHeader}>
          <View style={styles.suggestionInfo}>
            <Text variant="titleMedium">{item.title}</Text>
            <Chip mode="outlined" style={styles.confidenceChip}>
              {Math.round(item.confidence * 100)}% confidence
            </Chip>
          </View>
          <IconButton icon="lightbulb-outline" size={20} iconColor="#FF9800" />
        </View>
        
        <Text variant="bodyMedium" style={styles.suggestionDescription}>
          {item.description}
        </Text>
        
        <Text variant="bodySmall" style={styles.suggestedTime}>
          Suggested time: {item.suggestedTime}
        </Text>
        
        <View style={styles.suggestionActions}>
          <Button
            mode="outlined"
            onPress={() => {
              setNewSchedule({
                ...newSchedule,
                title: item.title,
                description: item.description,
                startTime: item.suggestedTime,
              });
              setShowScheduleModal(true);
            }}
          >
            Schedule
          </Button>
        </View>
      </Card.Content>
    </Card>
  );

  return (
    <ScrollView style={styles.container}>
      <Card style={styles.overviewCard}>
        <Card.Content>
          <Text variant="titleMedium" style={styles.overviewTitle}>Today's Schedule</Text>
          <View style={styles.overviewStats}>
            <View style={styles.statItem}>
              <Text variant="headlineSmall">{todaySchedule.length}</Text>
              <Text variant="bodySmall">Today</Text>
            </View>
            <View style={styles.statItem}>
              <Text variant="headlineSmall">{upcomingSchedules.length}</Text>
              <Text variant="bodySmall">Upcoming</Text>
            </View>
            <View style={styles.statItem}>
              <Text variant="headlineSmall">{smartSuggestions.length}</Text>
              <Text variant="bodySmall">Suggestions</Text>
            </View>
          </View>
        </Card.Content>
      </Card>

      <View style={styles.section}>
        <Text variant="titleMedium" style={styles.sectionTitle}>Smart Suggestions</Text>
        <FlatList
          data={smartSuggestions}
          renderItem={renderSuggestionItem}
          keyExtractor={(item) => item.id}
          scrollEnabled={false}
        />
      </View>

      <FAB
        icon="plus"
        style={styles.fab}
        onPress={() => setShowScheduleModal(true)}
      />

      <Portal>
        <Modal
          visible={showScheduleModal}
          onDismiss={() => setShowScheduleModal(false)}
          contentContainerStyle={styles.modal}
        >
          <Text variant="headlineSmall" style={styles.modalTitle}>Create Schedule</Text>
          
          <TextInput
            label="Title"
            value={newSchedule.title}
            onChangeText={(text) => setNewSchedule({ ...newSchedule, title: text })}
            style={styles.input}
          />
          
          <TextInput
            label="Description"
            value={newSchedule.description}
            onChangeText={(text) => setNewSchedule({ ...newSchedule, description: text })}
            multiline
            numberOfLines={2}
            style={styles.input}
          />
          
          <View style={styles.timeRow}>
            <TextInput
              label="Start Time"
              value={newSchedule.startTime}
              onChangeText={(text) => setNewSchedule({ ...newSchedule, startTime: text })}
              style={[styles.input, styles.timeInput]}
              placeholder="HH:MM"
            />
            <TextInput
              label="End Time"
              value={newSchedule.endTime}
              onChangeText={(text) => setNewSchedule({ ...newSchedule, endTime: text })}
              style={[styles.input, styles.timeInput]}
              placeholder="HH:MM"
            />
          </View>

          <View style={styles.modalActions}>
            <Button
              mode="outlined"
              onPress={() => setShowScheduleModal(false)}
              style={styles.modalButton}
            >
              Cancel
            </Button>
            <Button
              mode="contained"
              onPress={handleCreateSchedule}
              style={styles.modalButton}
            >
              Create
            </Button>
          </View>
        </Modal>
      </Portal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  overviewCard: {
    margin: 16,
    elevation: 2,
  },
  overviewTitle: {
    marginBottom: 12,
    textAlign: 'center',
  },
  overviewStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  statItem: {
    alignItems: 'center',
  },
  section: {
    margin: 16,
    marginTop: 0,
  },
  sectionTitle: {
    marginBottom: 12,
  },
  suggestionCard: {
    marginBottom: 8,
    elevation: 1,
    borderLeftWidth: 3,
    borderLeftColor: '#FF9800',
  },
  suggestionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  suggestionInfo: {
    flex: 1,
  },
  confidenceChip: {
    marginTop: 4,
    alignSelf: 'flex-start',
  },
  suggestionDescription: {
    marginBottom: 8,
    color: '#666',
  },
  suggestedTime: {
    color: '#FF9800',
    fontWeight: 'bold',
    marginBottom: 8,
  },
  suggestionActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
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
  timeRow: {
    flexDirection: 'row',
    gap: 12,
  },
  timeInput: {
    flex: 1,
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
    marginTop: 8,
  },
  modalButton: {
    flex: 1,
  },
});
