import React, { useState, useEffect } from 'react';
import { View, StyleSheet, Alert } from 'react-native';
import { useSelector, useDispatch } from 'react-redux';
import { FAB, Card, Text, Chip, Portal, Modal, Button } from 'react-native-paper';
import MapView, { Marker, Circle, Polyline } from 'react-native-maps';
import * as Location from 'expo-location';
import { setCurrentLocation, setTrackingStatus, updateTeamMembers } from '../store/slices/trackingSlice';
import { setCurrentZone, addGeofenceAlert } from '../store/slices/geofenceSlice';
import { useGetTeamLocationsQuery, useGetGeofencesQuery } from '../store/api/trackingApi';

export default function MapScreen() {
  const dispatch = useDispatch();
  const { currentLocation, isTracking, teamMembers, trackingHistory } = useSelector(state => state.tracking);
  const { activeGeofences, currentZone } = useSelector(state => state.geofences);
  
  const [mapRegion, setMapRegion] = useState({
    latitude: 37.78825,
    longitude: -122.4324,
    latitudeDelta: 0.0922,
    longitudeDelta: 0.0421,
  });
  const [showTeamModal, setShowTeamModal] = useState(false);

  const { data: teamLocations, refetch: refetchTeam } = useGetTeamLocationsQuery();
  const { data: geofences } = useGetGeofencesQuery();

  useEffect(() => {
    requestLocationPermission();
  }, []);

  useEffect(() => {
    if (isTracking) {
      const interval = setInterval(() => {
        getCurrentLocation();
      }, 5000); // Update every 5 seconds
      return () => clearInterval(interval);
    }
  }, [isTracking]);

  useEffect(() => {
    if (teamLocations) {
      dispatch(updateTeamMembers(teamLocations));
    }
  }, [teamLocations, dispatch]);

  const requestLocationPermission = async () => {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission denied', 'Location permission is required for tracking');
      return;
    }
    getCurrentLocation();
  };

  const getCurrentLocation = async () => {
    try {
      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });
      
      const locationData = {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
        accuracy: location.coords.accuracy,
        timestamp: location.timestamp,
      };

      dispatch(setCurrentLocation(locationData));
      
      setMapRegion({
        ...mapRegion,
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      });

      // Check geofences
      checkGeofences(locationData);
    } catch (error) {
      console.error('Error getting location:', error);
    }
  };

  const checkGeofences = (location) => {
    if (!activeGeofences) return;

    activeGeofences.forEach(fence => {
      const distance = calculateDistance(
        location.latitude,
        location.longitude,
        fence.latitude,
        fence.longitude
      );

      if (distance <= fence.radius) {
        if (!currentZone || currentZone.id !== fence.id) {
          dispatch(setCurrentZone(fence));
          dispatch(addGeofenceAlert({
            type: 'enter',
            fence: fence,
            location: location,
          }));
        }
      } else if (currentZone && currentZone.id === fence.id) {
        dispatch(setCurrentZone(null));
        dispatch(addGeofenceAlert({
          type: 'exit',
          fence: fence,
          location: location,
        }));
      }
    });
  };

  const calculateDistance = (lat1, lon1, lat2, lon2) => {
    const R = 6371e3; // Earth's radius in meters
    const φ1 = lat1 * Math.PI/180;
    const φ2 = lat2 * Math.PI/180;
    const Δφ = (lat2-lat1) * Math.PI/180;
    const Δλ = (lon2-lon1) * Math.PI/180;

    const a = Math.sin(Δφ/2) * Math.sin(Δφ/2) +
              Math.cos(φ1) * Math.cos(φ2) *
              Math.sin(Δλ/2) * Math.sin(Δλ/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));

    return R * c;
  };

  const toggleTracking = () => {
    dispatch(setTrackingStatus(!isTracking));
    if (!isTracking) {
      getCurrentLocation();
    }
  };

  return (
    <View style={styles.container}>
      <MapView
        style={styles.map}
        region={mapRegion}
        onRegionChangeComplete={setMapRegion}
        showsUserLocation={true}
        showsMyLocationButton={true}
      >
        {/* Current location marker */}
        {currentLocation && (
          <Marker
            coordinate={{
              latitude: currentLocation.latitude,
              longitude: currentLocation.longitude,
            }}
            title="Your Location"
            pinColor="blue"
          />
        )}

        {/* Team members markers */}
        {teamMembers.map(member => (
          <Marker
            key={member.id}
            coordinate={{
              latitude: member.latitude,
              longitude: member.longitude,
            }}
            title={member.name}
            description={member.status}
            pinColor="green"
          />
        ))}

        {/* Geofences */}
        {activeGeofences?.map(fence => (
          <Circle
            key={fence.id}
            center={{
              latitude: fence.latitude,
              longitude: fence.longitude,
            }}
            radius={fence.radius}
            strokeColor="rgba(33, 150, 243, 0.5)"
            fillColor="rgba(33, 150, 243, 0.2)"
          />
        ))}

        {/* Tracking history polyline */}
        {trackingHistory.length > 1 && (
          <Polyline
            coordinates={trackingHistory.map(point => ({
              latitude: point.latitude,
              longitude: point.longitude,
            }))}
            strokeColor="#2196F3"
            strokeWidth={3}
          />
        )}
      </MapView>

      {/* Current zone indicator */}
      {currentZone && (
        <Card style={styles.zoneCard}>
          <Card.Content>
            <Text variant="titleMedium">Current Zone</Text>
            <Text variant="bodyMedium">{currentZone.name}</Text>
          </Card.Content>
        </Card>
      )}

      {/* Team status chips */}
      <View style={styles.teamChips}>
        <Chip
          icon="account-group"
          onPress={() => setShowTeamModal(true)}
        >
          Team ({teamMembers.length})
        </Chip>
        <Chip
          icon={isTracking ? "pause" : "play"}
          mode={isTracking ? "flat" : "outlined"}
          onPress={toggleTracking}
        >
          {isTracking ? "Tracking" : "Start Tracking"}
        </Chip>
      </View>

      {/* Floating action button */}
      <FAB
        icon="crosshairs-gps"
        style={styles.fab}
        onPress={getCurrentLocation}
      />

      {/* Team modal */}
      <Portal>
        <Modal
          visible={showTeamModal}
          onDismiss={() => setShowTeamModal(false)}
          contentContainerStyle={styles.modal}
        >
          <Text variant="headlineSmall" style={styles.modalTitle}>Team Members</Text>
          {teamMembers.map(member => (
            <Card key={member.id} style={styles.memberCard}>
              <Card.Content>
                <Text variant="titleMedium">{member.name}</Text>
                <Text variant="bodyMedium">Status: {member.status}</Text>
                <Text variant="bodySmall">
                  Last seen: {new Date(member.lastUpdate).toLocaleTimeString()}
                </Text>
              </Card.Content>
            </Card>
          ))}
          <Button mode="contained" onPress={() => setShowTeamModal(false)}>
            Close
          </Button>
        </Modal>
      </Portal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  map: {
    flex: 1,
  },
  zoneCard: {
    position: 'absolute',
    top: 10,
    left: 10,
    right: 10,
    elevation: 4,
  },
  teamChips: {
    position: 'absolute',
    bottom: 100,
    left: 10,
    right: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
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
  memberCard: {
    marginBottom: 8,
  },
});
