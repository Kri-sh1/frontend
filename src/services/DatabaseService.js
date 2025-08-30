import SQLite from 'react-native-sqlite-storage';

SQLite.DEBUG(true);
SQLite.enablePromise(true);

class DatabaseService {
  constructor() {
    this.database = null;
  }

  async initDatabase() {
    try {
      this.database = await SQLite.openDatabase({
        name: 'FieldTracker.db',
        location: 'default',
      });
      
      await this.createTables();
      console.log('Database initialized successfully');
    } catch (error) {
      console.error('Database initialization failed:', error);
    }
  }

  async createTables() {
    const createLocationTable = `
      CREATE TABLE IF NOT EXISTS locations (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        latitude REAL NOT NULL,
        longitude REAL NOT NULL,
        accuracy REAL,
        timestamp INTEGER NOT NULL,
        user_id TEXT,
        synced INTEGER DEFAULT 0
      );
    `;

    const createTasksTable = `
      CREATE TABLE IF NOT EXISTS tasks (
        id TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        description TEXT,
        status TEXT DEFAULT 'pending',
        priority TEXT DEFAULT 'medium',
        assigned_to TEXT,
        due_date TEXT,
        location_lat REAL,
        location_lng REAL,
        created_at INTEGER NOT NULL,
        updated_at INTEGER NOT NULL,
        synced INTEGER DEFAULT 0
      );
    `;

    const createGeofencesTable = `
      CREATE TABLE IF NOT EXISTS geofences (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        latitude REAL NOT NULL,
        longitude REAL NOT NULL,
        radius REAL NOT NULL,
        is_active INTEGER DEFAULT 1,
        created_at INTEGER NOT NULL,
        synced INTEGER DEFAULT 0
      );
    `;

    const createEmergencyTable = `
      CREATE TABLE IF NOT EXISTS emergencies (
        id TEXT PRIMARY KEY,
        type TEXT NOT NULL,
        description TEXT,
        latitude REAL NOT NULL,
        longitude REAL NOT NULL,
        user_id TEXT,
        status TEXT DEFAULT 'active',
        timestamp INTEGER NOT NULL,
        synced INTEGER DEFAULT 0
      );
    `;

    const createScheduleTable = `
      CREATE TABLE IF NOT EXISTS schedules (
        id TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        description TEXT,
        date TEXT NOT NULL,
        start_time TEXT NOT NULL,
        end_time TEXT NOT NULL,
        location TEXT,
        user_id TEXT,
        created_at INTEGER NOT NULL,
        synced INTEGER DEFAULT 0
      );
    `;

    const createWifiSignalsTable = `
      CREATE TABLE IF NOT EXISTS wifi_signals (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        ssid TEXT NOT NULL,
        bssid TEXT NOT NULL,
        rssi INTEGER NOT NULL,
        frequency INTEGER,
        latitude REAL,
        longitude REAL,
        timestamp INTEGER NOT NULL,
        synced INTEGER DEFAULT 0
      );
    `;

    try {
      await this.database.executeSql(createLocationTable);
      await this.database.executeSql(createTasksTable);
      await this.database.executeSql(createGeofencesTable);
      await this.database.executeSql(createEmergencyTable);
      await this.database.executeSql(createScheduleTable);
      await this.database.executeSql(createWifiSignalsTable);
      console.log('All tables created successfully');
    } catch (error) {
      console.error('Error creating tables:', error);
    }
  }

  // Location methods
  async saveLocation(locationData) {
    const query = `
      INSERT INTO locations (latitude, longitude, accuracy, timestamp, user_id)
      VALUES (?, ?, ?, ?, ?)
    `;
    try {
      await this.database.executeSql(query, [
        locationData.latitude,
        locationData.longitude,
        locationData.accuracy,
        locationData.timestamp,
        locationData.userId || 'current_user'
      ]);
    } catch (error) {
      console.error('Error saving location:', error);
    }
  }

  async getLocations(limit = 100) {
    const query = `SELECT * FROM locations ORDER BY timestamp DESC LIMIT ?`;
    try {
      const [results] = await this.database.executeSql(query, [limit]);
      return Array.from({ length: results.rows.length }, (_, i) => results.rows.item(i));
    } catch (error) {
      console.error('Error getting locations:', error);
      return [];
    }
  }

  // Task methods
  async saveTask(task) {
    const query = `
      INSERT OR REPLACE INTO tasks 
      (id, title, description, status, priority, assigned_to, due_date, location_lat, location_lng, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;
    try {
      await this.database.executeSql(query, [
        task.id,
        task.title,
        task.description,
        task.status,
        task.priority,
        task.assignedTo,
        task.dueDate,
        task.location?.latitude,
        task.location?.longitude,
        task.createdAt || Date.now(),
        Date.now()
      ]);
    } catch (error) {
      console.error('Error saving task:', error);
    }
  }

  async getTasks() {
    const query = `SELECT * FROM tasks ORDER BY created_at DESC`;
    try {
      const [results] = await this.database.executeSql(query);
      return Array.from({ length: results.rows.length }, (_, i) => results.rows.item(i));
    } catch (error) {
      console.error('Error getting tasks:', error);
      return [];
    }
  }

  // Geofence methods
  async saveGeofence(geofence) {
    const query = `
      INSERT OR REPLACE INTO geofences 
      (id, name, latitude, longitude, radius, is_active, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `;
    try {
      await this.database.executeSql(query, [
        geofence.id,
        geofence.name,
        geofence.latitude,
        geofence.longitude,
        geofence.radius,
        geofence.isActive ? 1 : 0,
        geofence.createdAt || Date.now()
      ]);
    } catch (error) {
      console.error('Error saving geofence:', error);
    }
  }

  async getGeofences() {
    const query = `SELECT * FROM geofences WHERE is_active = 1`;
    try {
      const [results] = await this.database.executeSql(query);
      return Array.from({ length: results.rows.length }, (_, i) => results.rows.item(i));
    } catch (error) {
      console.error('Error getting geofences:', error);
      return [];
    }
  }

  // WiFi signals methods
  async saveWifiSignal(signalData) {
    const query = `
      INSERT INTO wifi_signals (ssid, bssid, rssi, frequency, latitude, longitude, timestamp)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `;
    try {
      await this.database.executeSql(query, [
        signalData.ssid,
        signalData.bssid,
        signalData.rssi,
        signalData.frequency,
        signalData.latitude,
        signalData.longitude,
        signalData.timestamp
      ]);
    } catch (error) {
      console.error('Error saving WiFi signal:', error);
    }
  }

  async getWifiSignals(limit = 50) {
    const query = `SELECT * FROM wifi_signals ORDER BY timestamp DESC LIMIT ?`;
    try {
      const [results] = await this.database.executeSql(query, [limit]);
      return Array.from({ length: results.rows.length }, (_, i) => results.rows.item(i));
    } catch (error) {
      console.error('Error getting WiFi signals:', error);
      return [];
    }
  }

  // Sync methods
  async getUnsyncedData(table) {
    const query = `SELECT * FROM ${table} WHERE synced = 0`;
    try {
      const [results] = await this.database.executeSql(query);
      return Array.from({ length: results.rows.length }, (_, i) => results.rows.item(i));
    } catch (error) {
      console.error(`Error getting unsynced data from ${table}:`, error);
      return [];
    }
  }

  async markAsSynced(table, id) {
    const query = `UPDATE ${table} SET synced = 1 WHERE id = ?`;
    try {
      await this.database.executeSql(query, [id]);
    } catch (error) {
      console.error(`Error marking ${table} record as synced:`, error);
    }
  }

  async clearOldData(table, daysOld = 30) {
    const cutoffTime = Date.now() - (daysOld * 24 * 60 * 60 * 1000);
    const query = `DELETE FROM ${table} WHERE timestamp < ? AND synced = 1`;
    try {
      await this.database.executeSql(query, [cutoffTime]);
    } catch (error) {
      console.error(`Error clearing old data from ${table}:`, error);
    }
  }
}

export default new DatabaseService();
