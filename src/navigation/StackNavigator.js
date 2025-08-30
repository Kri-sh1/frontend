import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { useTheme } from 'react-native-paper';

// Import screens
import MapScreen from '../screens/MapScreen';
import TasksScreen from '../screens/TasksScreen';
import ScheduleScreen from '../screens/ScheduleScreen';
import InsightsScreen from '../screens/InsightsScreen';
import EmergencyScreen from '../screens/EmergencyScreen';

// Import detail screens (if needed)
import TaskDetailScreen from '../screens/TaskDetailScreen';
import ScheduleDetailScreen from '../screens/ScheduleDetailScreen';
import GeofenceDetailScreen from '../screens/GeofenceDetailScreen';
import TeamMemberDetailScreen from '../screens/TeamMemberDetailScreen';

const Stack = createStackNavigator();

// Map Stack
export const MapStack = () => {
  const theme = useTheme();
  
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: {
          backgroundColor: theme.colors.primary,
        },
        headerTintColor: theme.colors.onPrimary,
        headerTitleStyle: {
          fontWeight: 'bold',
        },
      }}
    >
      <Stack.Screen 
        name="MapMain" 
        component={MapScreen}
        options={{ title: 'Team Map' }}
      />
      <Stack.Screen 
        name="TeamMemberDetail" 
        component={TeamMemberDetailScreen}
        options={{ title: 'Team Member' }}
      />
      <Stack.Screen 
        name="GeofenceDetail" 
        component={GeofenceDetailScreen}
        options={{ title: 'Geofence Details' }}
      />
    </Stack.Navigator>
  );
};

// Tasks Stack
export const TasksStack = () => {
  const theme = useTheme();
  
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: {
          backgroundColor: theme.colors.primary,
        },
        headerTintColor: theme.colors.onPrimary,
        headerTitleStyle: {
          fontWeight: 'bold',
        },
      }}
    >
      <Stack.Screen 
        name="TasksMain" 
        component={TasksScreen}
        options={{ title: 'Tasks' }}
      />
      <Stack.Screen 
        name="TaskDetail" 
        component={TaskDetailScreen}
        options={{ title: 'Task Details' }}
      />
    </Stack.Navigator>
  );
};

// Schedule Stack
export const ScheduleStack = () => {
  const theme = useTheme();
  
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: {
          backgroundColor: theme.colors.primary,
        },
        headerTintColor: theme.colors.onPrimary,
        headerTitleStyle: {
          fontWeight: 'bold',
        },
      }}
    >
      <Stack.Screen 
        name="ScheduleMain" 
        component={ScheduleScreen}
        options={{ title: 'Schedule' }}
      />
      <Stack.Screen 
        name="ScheduleDetail" 
        component={ScheduleDetailScreen}
        options={{ title: 'Schedule Details' }}
      />
    </Stack.Navigator>
  );
};

// Insights Stack
export const InsightsStack = () => {
  const theme = useTheme();
  
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: {
          backgroundColor: theme.colors.primary,
        },
        headerTintColor: theme.colors.onPrimary,
        headerTitleStyle: {
          fontWeight: 'bold',
        },
      }}
    >
      <Stack.Screen 
        name="InsightsMain" 
        component={InsightsScreen}
        options={{ title: 'Insights' }}
      />
    </Stack.Navigator>
  );
};

// Emergency Stack
export const EmergencyStack = () => {
  const theme = useTheme();
  
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: {
          backgroundColor: theme.colors.error,
        },
        headerTintColor: theme.colors.onError,
        headerTitleStyle: {
          fontWeight: 'bold',
        },
      }}
    >
      <Stack.Screen 
        name="EmergencyMain" 
        component={EmergencyScreen}
        options={{ title: 'Emergency' }}
      />
    </Stack.Navigator>
  );
};

// Main Stack Navigator (if needed for modal screens)
export const MainStackNavigator = () => {
  const theme = useTheme();
  
  return (
    <Stack.Navigator
      mode="modal"
      screenOptions={{
        headerStyle: {
          backgroundColor: theme.colors.primary,
        },
        headerTintColor: theme.colors.onPrimary,
        headerTitleStyle: {
          fontWeight: 'bold',
        },
      }}
    >
      <Stack.Screen 
        name="Main" 
        component={AppNavigator}
        options={{ headerShown: false }}
      />
      <Stack.Screen 
        name="CreateTask" 
        component={TaskFormModal}
        options={{ title: 'Create Task' }}
      />
      <Stack.Screen 
        name="CreateSchedule" 
        component={ScheduleFormModal}
        options={{ title: 'Create Schedule' }}
      />
      <Stack.Screen 
        name="EmergencyAlert" 
        component={EmergencyFormModal}
        options={{ title: 'Emergency Alert' }}
      />
    </Stack.Navigator>
  );
};

// Placeholder components for detail screens
const TaskDetailScreen = ({ route }) => {
  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
      <Text>Task Detail Screen</Text>
      <Text>Task ID: {route.params?.taskId}</Text>
    </View>
  );
};

const ScheduleDetailScreen = ({ route }) => {
  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
      <Text>Schedule Detail Screen</Text>
      <Text>Schedule ID: {route.params?.scheduleId}</Text>
    </View>
  );
};

const GeofenceDetailScreen = ({ route }) => {
  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
      <Text>Geofence Detail Screen</Text>
      <Text>Geofence ID: {route.params?.geofenceId}</Text>
    </View>
  );
};

const TeamMemberDetailScreen = ({ route }) => {
  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
      <Text>Team Member Detail Screen</Text>
      <Text>Member ID: {route.params?.memberId}</Text>
    </View>
  );
};

// Modal form components
const TaskFormModal = ({ navigation }) => {
  return (
    <View style={{ flex: 1, padding: 16 }}>
      <TaskForm onClose={() => navigation.goBack()} />
    </View>
  );
};

const ScheduleFormModal = ({ navigation }) => {
  return (
    <View style={{ flex: 1, padding: 16 }}>
      <ScheduleForm onClose={() => navigation.goBack()} />
    </View>
  );
};

const EmergencyFormModal = ({ navigation }) => {
  return (
    <View style={{ flex: 1, padding: 16 }}>
      <EmergencyForm onClose={() => navigation.goBack()} />
    </View>
  );
};

export default MainStackNavigator;
