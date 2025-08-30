import React, { useMemo } from 'react';
import { View, StyleSheet } from 'react-native';
import { Text, Chip } from 'react-native-paper';
import { Polyline, Marker } from 'react-native-maps';
import { colors } from '../../theme/colors';
import { formatDistance, formatDate, calculateDistance } from '../../utils/helpers';

export default function TrackingPolyline({
  trackingData,
  userId,
  showPath = true,
  showWaypoints = false,
  showStartEnd = true,
  pathColor,
  onWaypointPress,
}) {
  // Filter and sort tracking data for the specific user
  const userTrackingData = useMemo(() => {
    if (!trackingData || !userId) return [];
    
    return trackingData
      .filter(point => point.userId === userId)
      .sort((a, b) => a.timestamp - b.timestamp);
  }, [trackingData, userId]);

  // Calculate path statistics
  const pathStats = useMemo(() => {
    if (userTrackingData.length < 2) return null;

    let totalDistance = 0;
    let maxSpeed = 0;
    let avgSpeed = 0;
    let speedCount = 0;

    for (let i = 1; i < userTrackingData.length; i++) {
      const prev = userTrackingData[i - 1];
      const curr = userTrackingData[i];
      
      const distance = calculateDistance(
        prev.latitude,
        prev.longitude,
        curr.latitude,
        curr.longitude
      );
      
      totalDistance += distance;
      
      // Calculate speed (m/s)
      const timeDiff = (curr.timestamp - prev.timestamp) / 1000; // seconds
      if (timeDiff > 0) {
        const speed = distance / timeDiff;
        maxSpeed = Math.max(maxSpeed, speed);
        avgSpeed += speed;
        speedCount++;
      }
    }

    avgSpeed = speedCount > 0 ? avgSpeed / speedCount : 0;

    return {
      totalDistance,
      maxSpeed: maxSpeed * 3.6, // Convert to km/h
      avgSpeed: avgSpeed * 3.6, // Convert to km/h
      duration: userTrackingData[userTrackingData.length - 1].timestamp - userTrackingData[0].timestamp,
      pointCount: userTrackingData.length,
    };
  }, [userTrackingData]);

  // Generate coordinates for polyline
  const coordinates = useMemo(() => {
    return userTrackingData.map(point => ({
      latitude: point.latitude,
      longitude: point.longitude,
    }));
  }, [userTrackingData]);

  // Get waypoints (significant points along the path)
  const waypoints = useMemo(() => {
    if (!showWaypoints || userTrackingData.length < 3) return [];
    
    const points = [];
    const minDistanceThreshold = 50; // meters
    const minTimeThreshold = 5 * 60 * 1000; // 5 minutes
    
    for (let i = 1; i < userTrackingData.length - 1; i++) {
      const prev = userTrackingData[i - 1];
      const curr = userTrackingData[i];
      const next = userTrackingData[i + 1];
      
      // Check if this point represents a significant pause or direction change
      const timeSincePrev = curr.timestamp - prev.timestamp;
      const timeToNext = next.timestamp - curr.timestamp;
      
      const distFromPrev = calculateDistance(
        prev.latitude, prev.longitude,
        curr.latitude, curr.longitude
      );
      
      const distToNext = calculateDistance(
        curr.latitude, curr.longitude,
        next.latitude, next.longitude
      );
      
      // Add waypoint if there was a significant pause or distance gap
      if (
        (timeSincePrev > minTimeThreshold || timeToNext > minTimeThreshold) ||
        (distFromPrev > minDistanceThreshold || distToNext > minDistanceThreshold)
      ) {
        points.push({
          ...curr,
          index: i,
          type: timeSincePrev > minTimeThreshold ? 'pause' : 'waypoint',
        });
      }
    }
    
    return points;
  }, [userTrackingData, showWaypoints]);

  const getPathColor = () => {
    if (pathColor) return pathColor;
    
    // Color based on recency
    const now = Date.now();
    const latestPoint = userTrackingData[userTrackingData.length - 1];
    if (!latestPoint) return colors.primary;
    
    const timeSinceLatest = now - latestPoint.timestamp;
    const oneHour = 60 * 60 * 1000;
    const sixHours = 6 * 60 * 60 * 1000;
    
    if (timeSinceLatest < oneHour) return colors.success; // Recent (green)
    if (timeSinceLatest < sixHours) return colors.warning; // Moderate (orange)
    return colors.error; // Old (red)
  };

  if (!userTrackingData.length || coordinates.length < 2) {
    return null;
  }

  const startPoint = userTrackingData[0];
  const endPoint = userTrackingData[userTrackingData.length - 1];
  const lineColor = getPathColor();

  return (
    <>
      {/* Main tracking path */}
      {showPath && (
        <Polyline
          coordinates={coordinates}
          strokeColor={lineColor}
          strokeWidth={3}
          lineDashPattern={[]}
          geodesic={true}
        />
      )}

      {/* Start point marker */}
      {showStartEnd && (
        <Marker
          coordinate={{
            latitude: startPoint.latitude,
            longitude: startPoint.longitude,
          }}
          anchor={{ x: 0.5, y: 0.5 }}
          onPress={() => onWaypointPress && onWaypointPress(startPoint, 'start')}
        >
          <View style={[styles.startMarker, { borderColor: lineColor }]}>
            <Text style={styles.startMarkerText}>S</Text>
          </View>
        </Marker>
      )}

      {/* End point marker */}
      {showStartEnd && startPoint !== endPoint && (
        <Marker
          coordinate={{
            latitude: endPoint.latitude,
            longitude: endPoint.longitude,
          }}
          anchor={{ x: 0.5, y: 0.5 }}
          onPress={() => onWaypointPress && onWaypointPress(endPoint, 'end')}
        >
          <View style={[styles.endMarker, { borderColor: lineColor }]}>
            <Text style={styles.endMarkerText}>E</Text>
          </View>
        </Marker>
      )}

      {/* Waypoint markers */}
      {waypoints.map((waypoint, index) => (
        <Marker
          key={`waypoint-${waypoint.index}`}
          coordinate={{
            latitude: waypoint.latitude,
            longitude: waypoint.longitude,
          }}
          anchor={{ x: 0.5, y: 0.5 }}
          onPress={() => onWaypointPress && onWaypointPress(waypoint, 'waypoint')}
        >
          <View style={[
            styles.waypointMarker,
            { 
              borderColor: lineColor,
              backgroundColor: waypoint.type === 'pause' ? colors.warning : colors.primary 
            }
          ]}>
            <Text style={styles.waypointText}>
              {waypoint.type === 'pause' ? '⏸' : '•'}
            </Text>
          </View>
        </Marker>
      ))}

      {/* Path statistics overlay (if needed) */}
      {pathStats && (
        <View style={styles.statsOverlay}>
          <Chip
            mode="flat"
            compact
            style={[styles.statChip, { backgroundColor: `${lineColor}20` }]}
            textStyle={{ color: lineColor, fontSize: 10 }}
          >
            📏 {formatDistance(pathStats.totalDistance)}
          </Chip>
          <Chip
            mode="flat"
            compact
            style={[styles.statChip, { backgroundColor: `${lineColor}20` }]}
            textStyle={{ color: lineColor, fontSize: 10 }}
          >
            ⏱ {formatDuration(pathStats.duration)}
          </Chip>
          {pathStats.avgSpeed > 0 && (
            <Chip
              mode="flat"
              compact
              style={[styles.statChip, { backgroundColor: `${lineColor}20` }]}
              textStyle={{ color: lineColor, fontSize: 10 }}
            >
              🚶 {pathStats.avgSpeed.toFixed(1)} km/h
            </Chip>
          )}
        </View>
      )}
    </>
  );
}

// Helper function to format duration
const formatDuration = (milliseconds) => {
  const seconds = Math.floor(milliseconds / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  
  if (hours > 0) {
    return `${hours}h ${minutes % 60}m`;
  } else if (minutes > 0) {
    return `${minutes}m ${seconds % 60}s`;
  } else {
    return `${seconds}s`;
  }
};

// Component for displaying multiple user paths
export const MultiUserTrackingPolylines = ({
  trackingData,
  userIds,
  userColors = {},
  showPaths = true,
  showWaypoints = false,
  onWaypointPress,
}) => {
  if (!trackingData || !userIds?.length) return null;

  return (
    <>
      {userIds.map((userId, index) => (
        <TrackingPolyline
          key={userId}
          trackingData={trackingData}
          userId={userId}
          showPath={showPaths}
          showWaypoints={showWaypoints}
          pathColor={userColors[userId] || colors.chartColors[index % colors.chartColors.length]}
          onWaypointPress={onWaypointPress}
        />
      ))}
    </>
  );
};

const styles = StyleSheet.create({
  startMarker: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: 'white',
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.22,
    shadowRadius: 2.22,
  },
  startMarkerText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: colors.success,
  },
  endMarker: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: 'white',
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.22,
    shadowRadius: 2.22,
  },
  endMarkerText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: colors.error,
  },
  waypointMarker: {
    width: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.18,
    shadowRadius: 1.0,
  },
  waypointText: {
    fontSize: 8,
    color: 'white',
    fontWeight: 'bold',
  },
  statsOverlay: {
    position: 'absolute',
    top: 10,
    right: 10,
    flexDirection: 'column',
    gap: 4,
  },
  statChip: {
    height: 24,
    alignSelf: 'flex-end',
  },
});
