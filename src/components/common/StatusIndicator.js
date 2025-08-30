import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Text, Chip, IconButton } from 'react-native-paper';

export default function StatusIndicator({ 
  status, 
  type = 'default',
  size = 'medium',
  showIcon = true,
  showText = true,
  style,
  onPress 
}) {
  const getStatusConfig = () => {
    const configs = {
      // Connection status
      online: { color: '#4CAF50', icon: 'wifi', text: 'Online' },
      offline: { color: '#F44336', icon: 'wifi-off', text: 'Offline' },
      connecting: { color: '#FF9800', icon: 'wifi-strength-2', text: 'Connecting' },
      
      // Tracking status
      tracking: { color: '#2196F3', icon: 'crosshairs-gps', text: 'Tracking' },
      paused: { color: '#FF9800', icon: 'pause', text: 'Paused' },
      stopped: { color: '#757575', icon: 'stop', text: 'Stopped' },
      
      // Task status
      pending: { color: '#FF9800', icon: 'clock-outline', text: 'Pending' },
      in_progress: { color: '#2196F3', icon: 'play', text: 'In Progress' },
      completed: { color: '#4CAF50', icon: 'check', text: 'Completed' },
      overdue: { color: '#F44336', icon: 'alert', text: 'Overdue' },
      
      // Emergency status
      emergency: { color: '#F44336', icon: 'alert-octagon', text: 'Emergency' },
      safe: { color: '#4CAF50', icon: 'shield-check', text: 'Safe' },
      
      // Battery status
      battery_high: { color: '#4CAF50', icon: 'battery', text: 'High' },
      battery_medium: { color: '#FF9800', icon: 'battery-50', text: 'Medium' },
      battery_low: { color: '#F44336', icon: 'battery-20', text: 'Low' },
      
      // Location accuracy
      gps_high: { color: '#4CAF50', icon: 'crosshairs-gps', text: 'High Accuracy' },
      gps_medium: { color: '#FF9800', icon: 'crosshairs', text: 'Medium Accuracy' },
      gps_low: { color: '#F44336', icon: 'crosshairs-question', text: 'Low Accuracy' },
      
      // Sync status
      synced: { color: '#4CAF50', icon: 'sync', text: 'Synced' },
      syncing: { color: '#2196F3', icon: 'sync', text: 'Syncing' },
      sync_error: { color: '#F44336', icon: 'sync-alert', text: 'Sync Error' },
      
      // Default fallback
      default: { color: '#757575', icon: 'information', text: status }
    };
    
    return configs[status] || configs.default;
  };

  const config = getStatusConfig();
  
  const getSizeConfig = () => {
    switch (size) {
      case 'small':
        return { iconSize: 16, textVariant: 'bodySmall', chipHeight: 24 };
      case 'large':
        return { iconSize: 24, textVariant: 'bodyLarge', chipHeight: 36 };
      default:
        return { iconSize: 20, textVariant: 'bodyMedium', chipHeight: 32 };
    }
  };

  const sizeConfig = getSizeConfig();

  if (type === 'chip') {
    return (
      <Chip
        icon={showIcon ? config.icon : undefined}
        mode="outlined"
        style={[
          styles.chip,
          { 
            borderColor: config.color,
            backgroundColor: `${config.color}10`,
            height: sizeConfig.chipHeight
          },
          style
        ]}
        textStyle={{ color: config.color }}
        onPress={onPress}
      >
        {showText ? config.text : ''}
      </Chip>
    );
  }

  if (type === 'dot') {
    return (
      <View style={[styles.dotContainer, style]}>
        <View 
          style={[
            styles.dot, 
            { 
              backgroundColor: config.color,
              width: sizeConfig.iconSize,
              height: sizeConfig.iconSize,
              borderRadius: sizeConfig.iconSize / 2
            }
          ]} 
        />
        {showText && (
          <Text 
            variant={sizeConfig.textVariant} 
            style={[styles.dotText, { color: config.color }]}
          >
            {config.text}
          </Text>
        )}
      </View>
    );
  }

  if (type === 'icon') {
    return (
      <View style={[styles.iconContainer, style]}>
        <IconButton
          icon={config.icon}
          iconColor={config.color}
          size={sizeConfig.iconSize}
          onPress={onPress}
        />
        {showText && (
          <Text 
            variant={sizeConfig.textVariant} 
            style={[styles.iconText, { color: config.color }]}
          >
            {config.text}
          </Text>
        )}
      </View>
    );
  }

  // Default type
  return (
    <View style={[styles.defaultContainer, style]}>
      {showIcon && (
        <IconButton
          icon={config.icon}
          iconColor={config.color}
          size={sizeConfig.iconSize}
        />
      )}
      {showText && (
        <Text 
          variant={sizeConfig.textVariant} 
          style={[styles.defaultText, { color: config.color }]}
        >
          {config.text}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  chip: {
    alignSelf: 'flex-start',
  },
  dotContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dot: {
    marginRight: 8,
  },
  dotText: {
    fontWeight: '500',
  },
  iconContainer: {
    alignItems: 'center',
  },
  iconText: {
    marginTop: 4,
    textAlign: 'center',
  },
  defaultContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  defaultText: {
    marginLeft: 8,
    fontWeight: '500',
  },
});