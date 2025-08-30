import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, Alert, Vibration } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import {
  Card,
  Text,
  TextInput,
  Button,
  Chip,
  IconButton,
  HelperText,
  ProgressBar,
} from 'react-native-paper';
import { triggerEmergency } from '../../store/slices/emergencySlice';
import { useSendEmergencyAlertMutation } from '../../store/api/trackingApi';
import { generateId } from '../../utils/helpers';
import { EMERGENCY_CONFIG } from '../../utils/constants';

export default function EmergencyForm({ 
  onClose, 
  onSubmit,
  autoTrigger = false // For panic button scenarios
}) {
  const dispatch = useDispatch();
  const { currentLocation } = useSelector(state => state.tracking);
  const { emergencyContacts } = useSelector(state => state.emergency);
  
  const [sendEmergencyAlert] = useSendEmergencyAlertMutation();
  
  const [formData, setFormData] = useState({
    type: 'general',
    description: '',
    severity: 'medium',
    requiresImmediate: false,
  });
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [countdown, setCountdown] = useState(autoTrigger ? 10 : 0);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (autoTrigger && countdown > 0) {
      const timer = setTimeout(() => {
        setCountdown(prev => prev - 1);
        // Vibrate every second during countdown
        Vibration.vibrate(200);
      }, 1000);
      
      return () => clearTimeout(timer);
    } else if (autoTrigger && countdown === 0) {
      handleAutoSubmit();
    }
  }, [countdown, autoTrigger]);

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value,
    }));
    
    if (errors[field]) {
      setErrors(prev => ({
        ...prev,
        [field]: null,
      }));
    }
  };

  const handleAutoSubmit = async () => {
    await handleSubmit(true);
  };

  const handleSubmit = async (isAuto = false) => {
    setIsSubmitting(true);
    
    // Validate required fields
    const newErrors = {};
    if (!isAuto && !formData.description.trim()) {
      newErrors.description = 'Please describe the emergency situation';
    }
    
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      setIsSubmitting(false);
      return;
    }

    try {
      const emergencyData = {
        id: generateId(),
        type: formData.type,
        description: isAuto ? 'Panic button activated - immediate assistance required' : formData.description,
        severity: formData.severity,
        location: currentLocation,
        timestamp: Date.now(),
        userId: 'current_user',
        requiresImmediate: isAuto || formData.requiresImmediate,
        contacts: emergencyContacts,
      };

      // Dispatch to local store
      dispatch(triggerEmergency(emergencyData));

      // Send to server
      await sendEmergencyAlert(emergencyData);

      // Trigger vibration pattern for emergency
      Vibration.vibrate(EMERGENCY_CONFIG.PANIC_VIBRATION_PATTERN);

      if (onSubmit) {
        onSubmit(emergencyData);
      }

      if (onClose) {
        onClose();
      }

      Alert.alert(
        'Emergency Alert Sent',
        'Your emergency alert has been sent to all contacts and emergency services.',
        [{ text: 'OK' }]
      );

    } catch (error) {
      console.error('Error sending emergency alert:', error);
      Alert.alert('Error', 'Failed to send emergency alert. Please try again or call emergency services directly.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancel = () => {
    if (autoTrigger) {
      setCountdown(0); // Stop auto-trigger
    }
    if (onClose) {
      onClose();
    }
  };

  const emergencyTypes = [
    { value: 'medical', label: 'Medical', icon: 'medical-bag', color: '#F44336' },
    { value: 'security', label: 'Security', icon: 'shield-alert', color: '#FF5722' },
    { value: 'fire', label: 'Fire', icon: 'fire', color: '#FF9800' },
    { value: 'general', label: 'General', icon: 'alert', color: '#9C27B0' },
  ];

  const severityLevels = [
    { value: 'low', label: 'Low', color: '#4CAF50' },
    { value: 'medium', label: 'Medium', color: '#FF9800' },
    { value: 'high', label: 'High', color: '#F44336' },
    { value: 'critical', label: 'Critical', color: '#D32F2F' },
  ];

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <Card style={[styles.formCard, autoTrigger && styles.emergencyCard]}>
        <Card.Content>
          <View style={styles.header}>
            <Text variant="headlineSmall" style={autoTrigger ? styles.emergencyTitle : null}>
              {autoTrigger ? '🚨 EMERGENCY ALERT' : 'Emergency Report'}
            </Text>
            {!autoTrigger && onClose && (
              <IconButton
                icon="close"
                size={24}
                onPress={handleCancel}
              />
            )}
          </View>

          {/* Auto-trigger countdown */}
          {autoTrigger && countdown > 0 && (
            <View style={styles.countdownContainer}>
              <Text variant="headlineMedium" style={styles.countdownText}>
                {countdown}
              </Text>
              <Text variant="bodyMedium" style={styles.countdownLabel}>
                Sending emergency alert in {countdown} seconds
              </Text>
              <ProgressBar 
                progress={(10 - countdown) / 10} 
                style={styles.countdownProgress}
                color="#F44336"
              />
              <Button
                mode="outlined"
                onPress={handleCancel}
                style={styles.cancelButton}
              >
                Cancel Emergency Alert
              </Button>
            </View>
          )}

          {/* Emergency Type Selection */}
          {!autoTrigger && (
            <View style={styles.inputGroup}>
              <Text variant="bodyMedium" style={styles.fieldLabel}>
                Emergency Type *
              </Text>
              <View style={styles.typeContainer}>
                {emergencyTypes.map((type) => (
                  <Chip
                    key={type.value}
                    mode={formData.type === type.value ? 'flat' : 'outlined'}
                    selected={formData.type === type.value}
                    onPress={() => handleInputChange('type', type.value)}
                    icon={type.icon}
                    style={[
                      styles.typeChip,
                      {
                        borderColor: type.color,
                        backgroundColor: formData.type === type.value 
                          ? `${type.color}20` 
                          : 'transparent'
                      }
                    ]}
                    textStyle={{
                      color: formData.type === type.value ? type.color : undefined
                    }}
                  >
                    {type.label}
                  </Chip>
                ))}
              </View>
            </View>
          )}

          {/* Severity Level */}
          {!autoTrigger && (
            <View style={styles.inputGroup}>
              <Text variant="bodyMedium" style={styles.fieldLabel}>
                Severity Level
              </Text>
              <View style={styles.severityContainer}>
                {severityLevels.map((level) => (
                  <Chip
                    key={level.value}
                    mode={formData.severity === level.value ? 'flat' : 'outlined'}
                    selected={formData.severity === level.value}
                    onPress={() => handleInputChange('severity', level.value)}
                    style={[
                      styles.severityChip,
                      {
                        borderColor: level.color,
                        backgroundColor: formData.severity === level.value 
                          ? `${level.color}20` 
                          : 'transparent'
                      }
                    ]}
                    textStyle={{
                      color: formData.severity === level.value ? level.color : undefined
                    }}
                  >
                    {level.label}
                  </Chip>
                ))}
              </View>
            </View>
          )}

          {/* Description Input */}
          {!autoTrigger && (
            <View style={styles.inputGroup}>
              <TextInput
                label="Describe the Emergency *"
                value={formData.description}
                onChangeText={(text) => handleInputChange('description', text)}
                mode="outlined"
                multiline
                numberOfLines={4}
                style={styles.input}
                error={!!errors.description}
                maxLength={500}
                placeholder="Please provide details about the emergency situation..."
              />
              <HelperText type="error" visible={!!errors.description}>
                {errors.description}
              </HelperText>
            </View>
          )}

          {/* Location Info */}
          {currentLocation && (
            <View style={styles.locationInfo}>
              <Text variant="bodySmall" style={styles.locationLabel}>
                📍 Your Current Location
              </Text>
              <Text variant="bodySmall" style={styles.locationText}>
                Lat: {currentLocation.latitude.toFixed(6)}
              </Text>
              <Text variant="bodySmall" style={styles.locationText}>
                Lng: {currentLocation.longitude.toFixed(6)}
              </Text>
              <Text variant="bodySmall" style={styles.locationAccuracy}>
                Accuracy: ±{Math.round(currentLocation.accuracy || 0)}m
              </Text>
            </View>
          )}

          {/* Emergency Contacts Info */}
          {emergencyContacts.length > 0 && (
            <View style={styles.contactsInfo}>
              <Text variant="bodySmall" style={styles.contactsLabel}>
                📞 Emergency Contacts ({emergencyContacts.length})
              </Text>
              {emergencyContacts.slice(0, 3).map((contact, index) => (
                <Text key={index} variant="bodySmall" style={styles.contactText}>
                  • {contact.name} - {contact.phone}
                </Text>
              ))}
              {emergencyContacts.length > 3 && (
                <Text variant="bodySmall" style={styles.contactText}>
                  • +{emergencyContacts.length - 3} more contacts
                </Text>
              )}
            </View>
          )}

          {/* Action Buttons */}
          {!autoTrigger && (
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
                onPress={() => handleSubmit(false)}
                style={[styles.button, styles.emergencyButton]}
                loading={isSubmitting}
                disabled={isSubmitting}
                buttonColor="#F44336"
              >
                Send Emergency Alert
              </Button>
            </View>
          )}

          {/* Emergency Instructions */}
          <View style={styles.instructionsContainer}>
            <Text variant="bodySmall" style={styles.instructionsTitle}>
              ⚠️ Emergency Instructions:
            </Text>
            <Text variant="bodySmall" style={styles.instructionsText}>
              • Stay calm and ensure your safety first
            </Text>
            <Text variant="bodySmall" style={styles.instructionsText}>
              • If life-threatening, call emergency services immediately
            </Text>
            <Text variant="bodySmall" style={styles.instructionsText}>
              • This alert will notify your emergency contacts and team
            </Text>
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
    elevation: 4,
  },
  emergencyCard: {
    borderColor: '#F44336',
    borderWidth: 2,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  emergencyTitle: {
    color: '#F44336',
    fontWeight: 'bold',
  },
  countdownContainer: {
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#FFEBEE',
    borderRadius: 8,
    marginBottom: 24,
  },
  countdownText: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#F44336',
  },
  countdownLabel: {
    textAlign: 'center',
    marginVertical: 8,
    color: '#D32F2F',
  },
  countdownProgress: {
    width: '100%',
    marginVertical: 12,
  },
  cancelButton: {
    marginTop: 8,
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
  typeContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  typeChip: {
    flex: 1,
    minWidth: '45%',
  },
  severityContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  severityChip: {
    flex: 1,
    minWidth: '22%',
  },
  locationInfo: {
    backgroundColor: '#FFEBEE',
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
    borderLeftWidth: 4,
    borderLeftColor: '#F44336',
  },
  locationLabel: {
    fontWeight: '500',
    marginBottom: 4,
    color: '#D32F2F',
  },
  locationText: {
    color: '#666',
    marginBottom: 2,
  },
  locationAccuracy: {
    color: '#888',
    fontSize: 11,
  },
  contactsInfo: {
    backgroundColor: '#E3F2FD',
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
  },
  contactsLabel: {
    fontWeight: '500',
    marginBottom: 4,
    color: '#1976D2',
  },
  contactText: {
    color: '#666',
    marginBottom: 2,
  },
  instructionsContainer: {
    backgroundColor: '#FFF3E0',
    padding: 12,
    borderRadius: 8,
    marginTop: 16,
  },
  instructionsTitle: {
    fontWeight: '500',
    marginBottom: 4,
    color: '#E65100',
  },
  instructionsText: {
    color: '#666',
    marginBottom: 2,
  },
  buttonContainer: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 8,
  },
  button: {
    flex: 1,
  },
  emergencyButton: {
    elevation: 4,
  },
});
