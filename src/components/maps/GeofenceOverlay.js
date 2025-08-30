import React from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { Text, Chip, IconButton } from 'react-native-paper';
import { Circle, Marker, Callout } from 'react-native-maps';
import { colors } from '../../theme/colors';
import { formatDistance, getRelativeTime } from '../../utils/helpers';

export default function GeofenceOverlay({
  geofence,
  onPress,
  onEdit,
  onDelete,
  isSelected = false,
  showControls = false,
}) {
  const getGeofenceColor = () => {
    if (!geofence.isActive) return colors.disabled;
    
    switch (geofence.type) {
      case 'restricted':
        return colors.error;
      case 'safe_zone':
        return colors.success;
      case 'work_area':
        return colors.primary;
      case 'alert_zone':
        return colors.warning;
      default:
        return colors.secondary;
    }
  };

  const getGeofenceIcon = () => {
    switch (geofence.type) {
      case 'restricted':
        return 'alert-octagon';
      case 'safe_zone':
        return 'shield-check';
      case 'work_area':
        return 'office-building';
      case 'alert_zone':
        return 'alert-circle';
      default:
        return 'map-marker-radius';
    }
  };

  const getStatusText = () => {
    if (!geofence.isActive) return 'Inactive';
    
    const entriesCount = geofence.currentOccupants?.length || 0;
    if (entriesCount === 0) return 'Empty';
    if (entriesCount === 1) return '1 person inside';
    return `${entriesCount} people inside`;
  };

  const fillColor = getGeofenceColor();
  const strokeColor = fillColor;

  return (
    <>
      {/* Circle overlay */}
      <Circle
        center={{
          latitude: geofence.latitude,
          longitude: geofence.longitude,
        }}
        radius={geofence.radius}
        fillColor={`${fillColor}20`} // 20% opacity
        strokeColor={strokeColor}
        strokeWidth={isSelected ? 3 : 2}
        lineDashPattern={geofence.isActive ? [] : [10, 5]}
        onPress={() => onPress && onPress(geofence)}
      />

      {/* Center marker */}
      <Marker
        coordinate={{
          latitude: geofence.latitude,
          longitude: geofence.longitude,
        }}
        onPress={() => onPress && onPress(geofence)}
        anchor={{ x: 0.5, y: 0.5 }}
      >
        <View style={[
          styles.markerContainer,
          isSelected && styles.selectedMarker,
          { borderColor: strokeColor }
        ]}>
          <View style={[
            styles.markerIcon,
            { backgroundColor: fillColor }
          ]}>
            <Text style={styles.markerIconText}>
              {geofence.type === 'restricted' ? '🚫' : 
               geofence.type === 'safe_zone' ? '🛡️' :
               geofence.type === 'work_area' ? '🏢' :
               geofence.type === 'alert_zone' ? '⚠️' : '📍'}
            </Text>
          </View>
        </View>

        <Callout
          onPress={() => onPress && onPress(geofence)}
          style={styles.callout}
        >
          <View style={styles.calloutContent}>
            <View style={styles.calloutHeader}>
              <Text variant="titleMedium" style={styles.geofenceName}>
                {geofence.name}
              </Text>
              <Chip
                mode="outlined"
                compact
                style={[
                  styles.typeChip,
                  { borderColor: fillColor }
                ]}
                textStyle={{ color: fillColor, fontSize: 10 }}
              >
                {geofence.type?.replace('_', ' ').toUpperCase()}
              </Chip>
            </View>
            
            <Text variant="bodySmall" style={styles.statusText}>
              {getStatusText()}
            </Text>
            
            <Text variant="bodySmall" style={styles.radiusText}>
              📏 Radius: {formatDistance(geofence.radius)}
            </Text>
            
            {geofence.description && (
              <Text variant="bodySmall" style={styles.descriptionText}>
                {geofence.description}
              </Text>
            )}
            
            {geofence.lastTriggered && (
              <Text variant="bodySmall" style={styles.lastTriggeredText}>
                Last triggered: {getRelativeTime(geofence.lastTriggered)}
              </Text>
            )}

            {/* Current occupants */}
            {geofence.currentOccupants && geofence.currentOccupants.length > 0 && (
              <View style={styles.occupantsContainer}>
                <Text variant="bodySmall" style={styles.occupantsTitle}>
                  👥 Inside:
                </Text>
                {geofence.currentOccupants.slice(0, 3).map((occupant, index) => (
                  <Text key={index} variant="bodySmall" style={styles.occupantText}>
                    • {occupant.name}
                  </Text>
                ))}
                {geofence.currentOccupants.length > 3 && (
                  <Text variant="bodySmall" style={styles.occupantText}>
                    • +{geofence.currentOccupants.length - 3} more
                  </Text>
                )}
              </View>
            )}

            {/* Action buttons */}
            {showControls && (
              <View style={styles.actionButtons}>
                <TouchableOpacity
                  style={[styles.actionButton, styles.editButton]}
                  onPress={() => onEdit && onEdit(geofence)}
                >
                  <Text style={styles.actionButtonText}>Edit</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.actionButton, styles.deleteButton]}
                  onPress={() => onDelete && onDelete(geofence)}
                >
                  <Text style={styles.actionButtonText}>Delete</Text>
                </TouchableOpacity>
              </View>
            )}
            
            <TouchableOpacity
              style={styles.viewDetailsButton}
              onPress={() => onPress && onPress(geofence)}
            >
              <Text variant="bodySmall" style={styles.viewDetailsText}>
                View Details →
              </Text>
            </TouchableOpacity>
          </View>
        </Callout>
      </Marker>

      {/* Radius indicator points */}
      {isSelected && (
        <>
          <Marker
            coordinate={{
              latitude: geofence.latitude + (geofence.radius / 111320), // North point
              longitude: geofence.longitude,
            }}
            anchor={{ x: 0.5, y: 0.5 }}
          >
            <View style={styles.radiusPoint} />
          </Marker>
          <Marker
            coordinate={{
              latitude: geofence.latitude - (geofence.radius / 111320), // South point
              longitude: geofence.longitude,
            }}
            anchor={{ x: 0.5, y: 0.5 }}
          >
            <View style={styles.radiusPoint} />
          </Marker>
          <Marker
            coordinate={{
              latitude: geofence.latitude,
              longitude: geofence.longitude + (geofence.radius / (111320 * Math.cos(geofence.latitude * Math.PI / 180))), // East point
            }}
            anchor={{ x: 0.5, y: 0.5 }}
          >
            <View style={styles.radiusPoint} />
          </Marker>
          <Marker
            coordinate={{
              latitude: geofence.latitude,
              longitude: geofence.longitude - (geofence.radius / (111320 * Math.cos(geofence.latitude * Math.PI / 180))), // West point
            }}
            anchor={{ x: 0.5, y: 0.5 }}
          >
            <View style={styles.radiusPoint} />
          </Marker>
        </>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  markerContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderRadius: 20,
    backgroundColor: 'white',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.22,
    shadowRadius: 2.22,
  },
  selectedMarker: {
    borderWidth: 3,
    transform: [{ scale: 1.1 }],
  },
  markerIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  markerIconText: {
    fontSize: 16,
  },
  radiusPoint: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.primary,
    borderWidth: 2,
    borderColor: 'white',
  },
  callout: {
    width: 220,
    padding: 0,
  },
  calloutContent: {
    padding: 12,
    minWidth: 200,
  },
  calloutHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  geofenceName: {
    fontWeight: 'bold',
    color: colors.onSurface,
    flex: 1,
    marginRight: 8,
  },
  typeChip: {
    height: 24,
  },
  statusText: {
    color: colors.onSurfaceVariant,
    marginBottom: 4,
    fontWeight: '500',
  },
  radiusText: {
    color: colors.primary,
    marginBottom: 4,
  },
  descriptionText: {
    color: colors.onSurfaceVariant,
    marginBottom: 4,
    fontStyle: 'italic',
  },
  lastTriggeredText: {
    color: colors.onSurfaceVariant,
    fontSize: 10,
    marginBottom: 8,
  },
  occupantsContainer: {
    backgroundColor: colors.surfaceVariant,
    padding: 8,
    borderRadius: 4,
    marginBottom: 8,
  },
  occupantsTitle: {
    fontWeight: '500',
    marginBottom: 4,
    color: colors.onSurface,
  },
  occupantText: {
    color: colors.onSurfaceVariant,
    marginBottom: 2,
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 8,
  },
  actionButton: {
    flex: 1,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 4,
    alignItems: 'center',
  },
  editButton: {
    backgroundColor: colors.primaryContainer,
  },
  deleteButton: {
    backgroundColor: colors.errorContainer,
  },
  actionButtonText: {
    fontSize: 12,
    fontWeight: '500',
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
