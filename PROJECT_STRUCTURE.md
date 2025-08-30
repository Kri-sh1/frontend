# Indoor Field Team Tracker - Project Structure

## 📁 Complete Directory Structure

```
indoor-field-tracker/
├── 📄 App.js                          # Main app component with providers
├── 📄 app.json                        # Expo configuration
├── 📄 package.json                    # Dependencies and scripts
├── 📄 README.md                       # Project documentation
├── 📄 PROJECT_STRUCTURE.md            # This file - project structure guide
│
├── 📁 src/                            # Source code directory
│   ├── 📁 components/                 # Reusable UI components
│   │   ├── 📄 common/                 # Common components
│   │   │   ├── 📄 LoadingSpinner.js
│   │   │   ├── 📄 ErrorBoundary.js
│   │   │   └── 📄 StatusIndicator.js
│   │   ├── 📄 maps/                   # Map-related components
│   │   │   ├── 📄 TeamMarker.js
│   │   │   ├── 📄 GeofenceOverlay.js
│   │   │   └── 📄 TrackingPolyline.js
│   │   └── 📄 forms/                  # Form components
│   │       ├── 📄 TaskForm.js
│   │       ├── 📄 ScheduleForm.js
│   │       └── 📄 EmergencyForm.js
│   │
│   ├── 📁 screens/                    # Main app screens
│   │   ├── 📄 MapScreen.js            # Real-time tracking map
│   │   ├── 📄 TasksScreen.js          # Task management
│   │   ├── 📄 ScheduleScreen.js       # Smart scheduling
│   │   ├── 📄 InsightsScreen.js       # AI-driven analytics
│   │   └── 📄 EmergencyScreen.js      # Emergency response
│   │
│   ├── 📁 navigation/                 # Navigation configuration
│   │   ├── 📄 AppNavigator.js         # Bottom tab navigator
│   │   └── 📄 StackNavigator.js       # Stack navigation (if needed)
│   │
│   ├── 📁 store/                      # Redux state management
│   │   ├── 📄 store.js                # Redux store configuration
│   │   ├── 📁 slices/                 # Redux slices
│   │   │   ├── 📄 trackingSlice.js    # Location tracking state
│   │   │   ├── 📄 taskSlice.js        # Task management state
│   │   │   ├── 📄 geofenceSlice.js    # Geofencing state
│   │   │   ├── 📄 emergencySlice.js   # Emergency response state
│   │   │   ├── 📄 scheduleSlice.js    # Scheduling state
│   │   │   └── 📄 insightsSlice.js    # Analytics state
│   │   └── 📁 api/                    # RTK Query API
│   │       └── 📄 trackingApi.js      # API endpoints
│   │
│   ├── 📁 services/                   # Business logic services
│   │   ├── 📄 DatabaseService.js      # SQLite database operations
│   │   ├── 📄 LocationService.js      # Location tracking service
│   │   ├── 📄 NetworkService.js       # Network monitoring
│   │   └── 📄 SensorService.js        # Sensor data & WiFi RSSI
│   │
│   ├── 📁 utils/                      # Utility functions
│   │   ├── 📄 constants.js            # App constants
│   │   ├── 📄 helpers.js              # Helper functions
│   │   ├── 📄 permissions.js          # Permission utilities
│   │   └── 📄 validation.js           # Form validation
│   │
│   ├── 📁 theme/                      # UI theme configuration
│   │   ├── 📄 theme.js                # Material Design theme
│   │   ├── 📄 colors.js               # Color palette
│   │   └── 📄 typography.js           # Typography styles
│   │
│   └── 📁 assets/                     # Static assets
│       ├── 📁 images/                 # Image files
│       ├── 📁 icons/                  # Icon files
│       └── 📁 fonts/                  # Custom fonts
```

## 🏗️ Architecture Overview

### **State Management**
- **Redux Toolkit** for global state management
- **RTK Query** for API calls and caching
- **Slices** for modular state organization

### **Navigation**
- **React Navigation** with bottom tab navigation
- **Material Design** icons and theming

### **Data Persistence**
- **SQLite** for offline data storage
- **AsyncStorage** for app preferences
- **Background sync** with server APIs

### **Services Architecture**
- **LocationService**: GPS tracking and background location
- **SensorService**: Accelerometer, gyroscope, magnetometer, WiFi RSSI
- **NetworkService**: Network connectivity monitoring
- **DatabaseService**: Local data operations and sync

## 📱 Screen Components

### **MapScreen.js**
- Real-time team location tracking
- Interactive map with markers and geofences
- Tracking history visualization
- Zone awareness and alerts

### **TasksScreen.js**
- Task creation, assignment, and management
- Priority-based filtering and organization
- Progress tracking and completion rates
- Offline-first task storage

### **ScheduleScreen.js**
- Calendar view with schedule management
- AI-powered scheduling suggestions
- Smart recommendations based on patterns
- Team availability optimization

### **InsightsScreen.js**
- Interactive analytics dashboard
- Charts for productivity, tasks, and locations
- AI-driven insights and recommendations
- Performance metrics and trends

### **EmergencyScreen.js**
- One-tap panic button with vibration
- Custom emergency alerts by type
- Emergency contact management
- Real-time alert notifications

## 🔧 Key Services

### **DatabaseService.js**
```javascript
// SQLite tables and operations
- locations: GPS tracking data
- tasks: Task management data
- geofences: Zone definitions
- emergencies: Emergency alerts
- schedules: Calendar events
- wifi_signals: WiFi RSSI data
```

### **LocationService.js**
```javascript
// Location tracking capabilities
- Foreground/background GPS tracking
- Permission management
- Location history storage
- Background task integration
```

### **SensorService.js**
```javascript
// Sensor data collection
- Accelerometer, gyroscope, magnetometer
- WiFi RSSI scanning (mock implementation)
- Indoor positioning algorithms
- Motion detection and analysis
```

### **NetworkService.js**
```javascript
// Network monitoring
- Connection status tracking
- Network type detection
- Offline/online state management
- Redux integration
```

## 🎨 UI/UX Design

### **Theme System**
- **Material Design 3** principles
- **React Native Paper** components
- **Consistent color palette** and typography
- **Responsive design** for different screen sizes

### **Component Library**
- **Reusable components** for forms, maps, charts
- **Loading states** and error handling
- **Accessibility support** with proper labels
- **Smooth animations** and transitions

## 📊 Data Flow

```
User Interaction → Screen Component → Redux Action → 
API Call (RTK Query) → Database Service → 
Local Storage (SQLite) → State Update → UI Refresh
```

## 🚀 Development Workflow

### **Getting Started**
1. `npm install` - Install dependencies
2. `npx expo start` - Start development server
3. Scan QR code with Expo Go app

### **Available Scripts**
- `npm start` - Start Expo development server
- `npm run ios` - Run on iOS simulator
- `npm run android` - Run on Android emulator
- `npm run web` - Run in web browser

### **Testing**
- Physical device recommended for location/sensor features
- Background location requires device testing
- WiFi RSSI currently uses mock data

## 📦 Dependencies

### **Core Dependencies**
- `expo` - React Native framework
- `react-native` - Mobile app framework
- `@reduxjs/toolkit` - State management
- `react-native-paper` - UI components
- `react-native-maps` - Map integration

### **Feature Dependencies**
- `expo-location` - GPS tracking
- `expo-sensors` - Device sensors
- `expo-sqlite` - Local database
- `@react-native-community/netinfo` - Network monitoring
- `react-native-chart-kit` - Analytics charts

This structure provides a scalable, maintainable codebase for the indoor field team tracking application with comprehensive features and robust architecture.
