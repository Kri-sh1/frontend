import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, Alert, Vibration } from 'react-native';
import { useSelector, useDispatch } from 'react-redux';
import {
  Card,
  Text,
  Button,
  FAB,
  Portal,
  Modal,
  TextInput,
  Chip,
  List,
  IconButton,
} from 'react-native-paper';
import { triggerPanic, addEmergencyAlert, setActiveEmergencies } from '../store/slices/emergencySlice';

export default function EmergencyScreen() {
  const dispatch = useDispatch();
  const { alerts, activeEmergencies, emergencyContacts, panicMode } = useSelector(state => state.emergency);
  
  const [showAlertModal, setShowAlertModal] = useState(false);
  const [newAlert, setNewAlert] = useState({
    type: 'general',
    description: '',
    location: '',
  });

  const emergencyTypes = [
    { value: 'medical', label: 'Medical Emergency', icon: 'medical-bag', color: '#F44336' },
    { value: 'security', label: 'Security Issue', icon: 'shield-alert', color: '#FF5722' },
    { value: 'fire', label: 'Fire Emergency', icon: 'fire', color: '#FF9800' },
    { value: 'general', label: 'General Emergency', icon: 'alert', color: '#2196F3' },
  ];

  const handlePanicButton = () => {
    Alert.alert(
      'Emergency Alert',
      'Are you sure you want to trigger a panic alert? This will notify all emergency contacts.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'TRIGGER ALERT',
          style: 'destructive',
          onPress: () => {
            Vibration.vibrate([0, 500, 200, 500]);
            dispatch(triggerPanic({
              location: { latitude: 37.7749, longitude: -122.4194 },
              timestamp: Date.now(),
            }));
          },
        },
      ]
    );
  };

  const handleCreateAlert = () => {
    const alert = {
      id: Date.now().toString(),
      ...newAlert,
      userId: 'current_user',
      timestamp: Date.now(),
      status: 'active',
      location: { latitude: 37.7749, longitude: -122.4194 },
    };

    dispatch(addEmergencyAlert(alert));
    setNewAlert({ type: 'general', description: '', location: '' });
    setShowAlertModal(false);
  };

  const getTypeConfig = (type) => {
    return emergencyTypes.find(t => t.value === type) || emergencyTypes[3];
  };

  const renderAlertCard = (alert) => {
    const typeConfig = getTypeConfig(alert.type);
    const timeAgo = Math.floor((Date.now() - alert.timestamp) / (1000 * 60));
    
    return (
      <Card key={alert.id} style={[styles.alertCard, { borderLeftColor: typeConfig.color }]}>
        <Card.Content>
          <View style={styles.alertHeader}>
            <View style={styles.alertInfo}>
              <Text variant="titleMedium">{typeConfig.label}</Text>
              <Text variant="bodySmall" style={styles.timeAgo}>
                {timeAgo < 1 ? 'Just now' : `${timeAgo} min ago`}
              </Text>
            </View>
            <View style={styles.alertMeta}>
              <Chip
                mode="outlined"
                style={[styles.statusChip, { borderColor: alert.status === 'active' ? '#F44336' : '#4CAF50' }]}
              >
                {alert.status}
              </Chip>
              <IconButton
                icon={typeConfig.icon}
                iconColor={typeConfig.color}
                size={24}
              />
            </View>
          </View>
          
          {alert.description && (
            <Text variant="bodyMedium" style={styles.alertDescription}>
              {alert.description}
            </Text>
          )}
          
          <View style={styles.alertActions}>
            {alert.status === 'active' && (
              <Button
                mode="outlined"
                onPress={() => {
                  // Handle resolve alert
                }}
                style={styles.actionButton}
              >
                Resolve
              </Button>
            )}
            <Button
              mode="text"
              onPress={() => {
                // Handle view details
              }}
              style={styles.actionButton}
            >
              Details
            </Button>
          </View>
        </Card.Content>
      </Card>
    );
  };

  return (
    <ScrollView style={styles.container}>
      <Card style={styles.panicCard}>
        <Card.Content>
          <Text variant="titleLarge" style={styles.panicTitle}>Emergency Response</Text>
          <Text variant="bodyMedium" style={styles.panicSubtitle}>
            Tap the panic button in case of emergency
          </Text>
          
          <Button
            mode="contained"
            onPress={handlePanicButton}
            style={styles.panicButton}
            buttonColor="#F44336"
            textColor="white"
            icon="alert"
          >
            PANIC BUTTON
          </Button>
          
          {panicMode && (
            <View style={styles.panicActive}>
              <Text variant="bodyMedium" style={styles.panicActiveText}>
                🚨 EMERGENCY ALERT ACTIVE
              </Text>
              <Text variant="bodySmall">
                Emergency contacts have been notified
              </Text>
            </View>
          )}
        </Card.Content>
      </Card>

      <Card style={styles.quickActionsCard}>
        <Card.Content>
          <Text variant="titleMedium" style={styles.sectionTitle}>Quick Actions</Text>
          <View style={styles.quickActions}>
            {emergencyTypes.map((type) => (
              <Button
                key={type.value}
                mode="outlined"
                onPress={() => {
                  setNewAlert({ ...newAlert, type: type.value });
                  setShowAlertModal(true);
                }}
                style={[styles.quickActionButton, { borderColor: type.color }]}
                textColor={type.color}
                icon={type.icon}
              >
                {type.label}
              </Button>
            ))}
          </View>
        </Card.Content>
      </Card>

      <View style={styles.section}>
        <Text variant="titleMedium" style={styles.sectionTitle}>Recent Alerts</Text>
        {alerts.length === 0 ? (
          <Card style={styles.emptyCard}>
            <Card.Content>
              <Text variant="bodyMedium" style={styles.emptyText}>
                No emergency alerts. Stay safe!
              </Text>
            </Card.Content>
          </Card>
        ) : (
          alerts.map(renderAlertCard)
        )}
      </View>

      <View style={styles.section}>
        <Text variant="titleMedium" style={styles.sectionTitle}>Emergency Contacts</Text>
        <Card style={styles.contactsCard}>
          <List.Item
            title="Security Team"
            description="+1 (555) 123-4567"
            left={(props) => <List.Icon {...props} icon="shield" />}
            right={(props) => <IconButton {...props} icon="phone" onPress={() => {}} />}
          />
          <List.Item
            title="Medical Emergency"
            description="911"
            left={(props) => <List.Icon {...props} icon="medical-bag" />}
            right={(props) => <IconButton {...props} icon="phone" onPress={() => {}} />}
          />
          <List.Item
            title="Facility Manager"
            description="+1 (555) 987-6543"
            left={(props) => <List.Icon {...props} icon="account-tie" />}
            right={(props) => <IconButton {...props} icon="phone" onPress={() => {}} />}
          />
        </Card>
      </View>

      <FAB
        icon="plus"
        style={styles.fab}
        onPress={() => setShowAlertModal(true)}
      />

      <Portal>
        <Modal
          visible={showAlertModal}
          onDismiss={() => setShowAlertModal(false)}
          contentContainerStyle={styles.modal}
        >
          <Text variant="headlineSmall" style={styles.modalTitle}>Create Emergency Alert</Text>
          
          <Text variant="bodyMedium" style={styles.fieldLabel}>Emergency Type</Text>
          <View style={styles.typeSelector}>
            {emergencyTypes.map((type) => (
              <Chip
                key={type.value}
                selected={newAlert.type === type.value}
                onPress={() => setNewAlert({ ...newAlert, type: type.value })}
                style={styles.typeChip}
                selectedColor={type.color}
              >
                {type.label}
              </Chip>
            ))}
          </View>
          
          <TextInput
            label="Description"
            value={newAlert.description}
            onChangeText={(text) => setNewAlert({ ...newAlert, description: text })}
            multiline
            numberOfLines={3}
            style={styles.input}
          />
          
          <TextInput
            label="Location (optional)"
            value={newAlert.location}
            onChangeText={(text) => setNewAlert({ ...newAlert, location: text })}
            style={styles.input}
          />

          <View style={styles.modalActions}>
            <Button
              mode="outlined"
              onPress={() => setShowAlertModal(false)}
              style={styles.modalButton}
            >
              Cancel
            </Button>
            <Button
              mode="contained"
              onPress={handleCreateAlert}
              style={styles.modalButton}
              buttonColor="#F44336"
            >
              Create Alert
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
  panicCard: {
    margin: 16,
    elevation: 3,
    backgroundColor: '#FFEBEE',
  },
  panicTitle: {
    textAlign: 'center',
    color: '#D32F2F',
    marginBottom: 8,
  },
  panicSubtitle: {
    textAlign: 'center',
    color: '#666',
    marginBottom: 20,
  },
  panicButton: {
    marginVertical: 8,
    paddingVertical: 8,
  },
  panicActive: {
    marginTop: 16,
    padding: 12,
    backgroundColor: '#F44336',
    borderRadius: 8,
    alignItems: 'center',
  },
  panicActiveText: {
    color: 'white',
    fontWeight: 'bold',
  },
  quickActionsCard: {
    margin: 16,
    marginTop: 0,
    elevation: 2,
  },
  quickActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 8,
  },
  quickActionButton: {
    flex: 1,
    minWidth: '45%',
  },
  section: {
    margin: 16,
    marginTop: 0,
  },
  sectionTitle: {
    marginBottom: 12,
  },
  alertCard: {
    marginBottom: 8,
    elevation: 1,
    borderLeftWidth: 4,
  },
  alertHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  alertInfo: {
    flex: 1,
  },
  timeAgo: {
    color: '#666',
    marginTop: 2,
  },
  alertMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  statusChip: {
    alignSelf: 'flex-start',
  },
  alertDescription: {
    marginBottom: 12,
    color: '#666',
  },
  alertActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 8,
  },
  actionButton: {
    minWidth: 80,
  },
  emptyCard: {
    elevation: 1,
  },
  emptyText: {
    textAlign: 'center',
    color: '#666',
    fontStyle: 'italic',
  },
  contactsCard: {
    elevation: 1,
  },
  fab: {
    position: 'absolute',
    margin: 16,
    right: 0,
    bottom: 0,
    backgroundColor: '#F44336',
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
  fieldLabel: {
    marginBottom: 8,
    fontWeight: 'bold',
  },
  typeSelector: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 16,
  },
  typeChip: {
    marginBottom: 4,
  },
  input: {
    marginBottom: 12,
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
