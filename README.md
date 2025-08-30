# Indoor Field Team Tracker

A comprehensive React Native application for real-time tracking, geo-fencing, task automation, zone/area awareness, emergency response, smart scheduling, and AI-driven insights for indoor field teams.

## Features

### 🗺️ Real-time Tracking & Mapping
- Live location tracking with react-native-maps
- Team member location visualization
- Indoor positioning using WiFi fingerprinting
- Tracking history with polyline visualization
- Zone/area awareness with geofencing

### 📋 Task Management & Automation
- Create, assign, and track tasks
- Task automation based on location and time
- Priority-based task filtering
- Progress tracking with completion rates
- Location-based task suggestions

### 🚨 Emergency Response System
- One-tap panic button with vibration feedback
- Custom emergency alerts by type (medical, security, fire, general)
- Real-time emergency notifications
- Emergency contact management
- Location-based emergency routing

### 📅 Smart Scheduling
- AI-powered scheduling suggestions
- Calendar integration with visual timeline
- Smart recommendations based on patterns
- Team availability optimization
- Location-aware scheduling

### 📊 AI-Driven Insights & Analytics
- Productivity analytics with charts
- Location heatmaps and usage patterns
- Task completion trends
- Time allocation analysis
- Performance recommendations

### 🔧 Technical Features
- Offline-first architecture with SQLite
- Network status monitoring
- Background location tracking
- Sensor data collection (accelerometer, gyroscope, magnetometer)
- WiFi RSSI signal analysis
- Redux state management with RTK Query
- Material Design UI with React Native Paper

## Tech Stack

- **Framework**: React Native with Expo
- **State Management**: Redux Toolkit + React Query
- **Database**: SQLite with AsyncStorage
- **Maps**: react-native-maps
- **UI Library**: React Native Paper (Material Design)
- **Charts**: react-native-chart-kit
- **Sensors**: expo-sensors
- **Location**: expo-location with background tasks
- **Notifications**: expo-notifications
- **Network**: @react-native-community/netinfo

## Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd indoor-field-tracker
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Install iOS dependencies (if developing for iOS)**
   ```bash
   cd ios && pod install && cd ..
   ```

4. **Start the development server**
   ```bash
   npm start
   ```

5. **Run on device/simulator**
   ```bash
   # iOS
   npm run ios
   
   # Android
   npm run android
   
   # Web
   npm run web
   ```

## Project Structure

```
src/
├── components/          # Reusable UI components
├── navigation/          # Navigation configuration
├── screens/            # Main application screens
│   ├── MapScreen.js    # Real-time tracking & mapping
│   ├── TasksScreen.js  # Task management
│   ├── ScheduleScreen.js # Smart scheduling
│   ├── InsightsScreen.js # Analytics dashboard
│   └── EmergencyScreen.js # Emergency response
├── services/           # Core services
│   ├── DatabaseService.js # SQLite operations
│   ├── LocationService.js # Location tracking
│   ├── NetworkService.js  # Network monitoring
│   └── SensorService.js   # Sensor data collection
├── store/              # Redux store configuration
│   ├── store.js        # Main store setup
│   ├── api/           # RTK Query APIs
│   └── slices/        # Redux slices
└── theme/             # UI theme configuration
```

## Configuration

### Permissions Required

**iOS (Info.plist)**
- `NSLocationWhenInUseUsageDescription`
- `NSLocationAlwaysAndWhenInUseUsageDescription`

**Android (app.json)**
- `ACCESS_FINE_LOCATION`
- `ACCESS_COARSE_LOCATION`
- `ACCESS_BACKGROUND_LOCATION`
- `ACCESS_WIFI_STATE`
- `CHANGE_WIFI_STATE`
- `WAKE_LOCK`
- `RECEIVE_BOOT_COMPLETED`

### Environment Setup

1. **Database Initialization**
   The app automatically initializes SQLite database on first launch with tables for:
   - Location tracking data
   - Task management
   - Geofences
   - Emergency alerts
   - Schedules
   - WiFi signal data

2. **Background Services**
   - Location tracking continues in background
   - Sensor data collection
   - Emergency alert monitoring

## Usage

### Getting Started

1. **Grant Permissions**: Allow location and notification permissions when prompted
2. **Start Tracking**: Tap the tracking button on the map screen
3. **Create Tasks**: Use the FAB button to create and assign tasks
4. **Set Geofences**: Define zones for automatic notifications
5. **Emergency Setup**: Configure emergency contacts in settings

### Key Workflows

**Real-time Tracking**
1. Open Map screen
2. Enable tracking
3. View team member locations
4. Monitor zone entries/exits

**Task Management**
1. Navigate to Tasks screen
2. Create new tasks with priority and due dates
3. Track progress and completion rates
4. Use filters to organize tasks

**Emergency Response**
1. Access Emergency screen
2. Use panic button for immediate alerts
3. Create custom emergency reports
4. Monitor active emergencies

**Smart Scheduling**
1. Open Schedule screen
2. View calendar with existing schedules
3. Review AI suggestions
4. Create optimized schedules

**Analytics & Insights**
1. Navigate to Insights screen
2. Select date ranges and metrics
3. Review productivity analytics
4. Implement AI recommendations

## API Integration

The app supports server integration through RTK Query endpoints:

- `GET /api/location/team` - Team locations
- `POST /api/location/update` - Location updates
- `GET /api/tasks/{userId}` - User tasks
- `POST /api/emergency/alert` - Emergency alerts
- `GET /api/insights` - Analytics data

## Offline Support

- All data is stored locally in SQLite
- Automatic sync when network is available
- Offline maps and cached data
- Background data collection continues offline

## Development

### Adding New Features

1. Create new Redux slice in `src/store/slices/`
2. Add API endpoints in `src/store/api/`
3. Create screen components in `src/screens/`
4. Update navigation in `src/navigation/`
5. Add database tables in `DatabaseService.js`

### Testing

```bash
# Run tests
npm test

# Run with coverage
npm run test:coverage
```

### Building for Production

```bash
# Build for iOS
expo build:ios

# Build for Android
expo build:android
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

For support and questions:
- Create an issue in the repository
- Contact the development team
- Check the documentation wiki

## Roadmap

- [ ] Machine learning models for better indoor positioning
- [ ] Integration with IoT sensors
- [ ] Advanced analytics and reporting
- [ ] Multi-building support
- [ ] Voice commands and accessibility features
- [ ] Integration with existing enterprise systems
