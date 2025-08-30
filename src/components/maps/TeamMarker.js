import React from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { Text, Avatar, Badge } from 'react-native-paper';
import { Marker, Callout } from 'react-native-maps';
import { formatDistance, getRelativeTime } from '../../utils/helpers';
import { colors } from '../../theme/colors';

export default function TeamMarker({
  member,
  currentLocation,
  onPress,
  onCalloutPress,
  isSelected = false,
}) {
  const getMarkerColor = () => {
    if (member.isCurrentUser) return colors.primary;
    
    const lastSeen = Date.now() - member.lastSeen;
    const fiveMinutes = 5 * 60 * 1000;
    const fifteenMinutes = 15 * 60 * 1000;
    
    if (lastSeen < fiveMinutes) return colors.success; // Active (green)
    if (lastSeen < fifteenMinutes) return colors.warning; // Away (orange)
    return colors.error; // Offline (red)
  };

  const getStatusText = () => {
    if (member.isCurrentUser) return 'You';
    
    const lastSeen = Date.now() - member.lastSeen;
    const fiveMinutes = 5 * 60 * 1000;
    
    if (lastSeen < fiveMinutes) return 'Active';
    return `Last seen ${getRelativeTime(member.lastSeen)}`;
  };

  const getDistanceFromUser = () => {
    if (!currentLocation || member.isCurrentUser) return null;
    
    return formatDistance(
      calculateDistance(
        currentLocation.latitude,
        currentLocation.longitude,
        member.latitude,
        member.longitude
      )
    );
  };

  const calculateDistance = (lat1, lon1, lat2, lon2) => {
    const R = 6371e3; // Earth's radius in meters
    const φ1 = (lat1 * Math.PI) / 180;
    const φ2 = (lat2 * Math.PI) / 180;
    const Δφ = ((lat2 - lat1) * Math.PI) / 180;
    const Δλ = ((lon2 - lon1) * Math.PI) / 180;

    const a =
      Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
      Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    return R * c;
  };

  return (
    <Marker
      coordinate={{
        latitude: member.latitude,
        longitude: member.longitude,
      }}
      onPress={() => onPress && onPress(member)}
      anchor={{ x: 0.5, y: 0.5 }}
      centerOffset={{ x: 0, y: 0 }}
    >
      <View style={[
        styles.markerContainer,
        isSelected && styles.selectedMarker,
        { borderColor: getMarkerColor() }
      ]}>
        <Avatar.Text
          size={40}
          label={member.name.charAt(0).toUpperCase()}
          style={[
            styles.avatar,
            { backgroundColor: getMarkerColor() }
          ]}
          labelStyle={styles.avatarLabel}
        />
        
        {/* Status indicator */}
        <View style={[
          styles.statusIndicator,
          { backgroundColor: getMarkerColor() }
        ]} />
        
        {/* Task count badge */}
        {member.activeTasks > 0 && (
          <Badge
            size={16}
            style={[
              styles.taskBadge,
              { backgroundColor: colors.secondary }
            ]}
          >
            {member.activeTasks}
          </Badge>
        )}
        
        {/* Emergency indicator */}
        {member.hasEmergency && (
          <View style={styles.emergencyIndicator}>
            <Text style={styles.emergencyText}>🚨</Text>
          </View>
        )}
      </View>

      <Callout
        onPress={() => onCalloutPress && onCalloutPress(member)}
        style={styles.callout}
      >
        <View style={styles.calloutContent}>
          <Text variant="titleMedium" style={styles.memberName}>
            {member.name}
          </Text>
          
          <Text variant="bodySmall" style={styles.statusText}>
            {getStatusText()}
          </Text>
          
          {member.currentTask && (
            <Text variant="bodySmall" style={styles.taskText}>
              📋 {member.currentTask}
            </Text>
          )}
          
          {getDistanceFromUser() && (
            <Text variant="bodySmall" style={styles.distanceText}>
              📍 {getDistanceFromUser()} away
            </Text>
          )}
          
          {member.accuracy && (
            <Text variant="bodySmall" style={styles.accuracyText}>
              Accuracy: ±{Math.round(member.accuracy)}m
            </Text>
          )}
          
          <TouchableOpacity
            style={styles.viewDetailsButton}
            onPress={() => onCalloutPress && onCalloutPress(member)}
          >
            <Text variant="bodySmall" style={styles.viewDetailsText}>
              View Details →
            </Text>
          </TouchableOpacity>
        </View>
      </Callout>
    </Marker>
  );
}

const styles = StyleSheet.create({
  markerContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    borderWidth: 3,
    borderRadius: 25,
    backgroundColor: 'white',
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  selectedMarker: {
    borderWidth: 4,
    transform: [{ scale: 1.2 }],
  },
  avatar: {
    elevation: 0,
  },
  avatarLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    color: 'white',
  },
  statusIndicator: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    width: 12,
    height: 12,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: 'white',
  },
  taskBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    minWidth: 16,
    height: 16,
  },
  emergencyIndicator: {
    position: 'absolute',
    top: -8,
    left: -8,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: colors.error,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'white',
  },
  emergencyText: {
    fontSize: 10,
  },
  callout: {
    width: 200,
    padding: 0,
  },
  calloutContent: {
    padding: 12,
    minWidth: 180,
  },
  memberName: {
    fontWeight: 'bold',
    marginBottom: 4,
    color: colors.onSurface,
  },
  statusText: {
    color: colors.onSurfaceVariant,
    marginBottom: 4,
  },
  taskText: {
    color: colors.secondary,
    marginBottom: 2,
  },
  distanceText: {
    color: colors.primary,
    marginBottom: 2,
  },
  accuracyText: {
    color: colors.onSurfaceVariant,
    fontSize: 10,
    marginBottom: 8,
  },
  viewDetailsButton: {
    paddingVertical: 4,
    paddingHorizontal: 8,
    backgroundColor: colors.primaryContainer,
    borderRadius: 4,
    alignSelf: 'flex-start',
  },
  viewDetailsText: {
    color: colors.primary,
    fontWeight: '500',
  },
});
