import * as SQLite from 'expo-sqlite';
import { Platform } from 'react-native';
import { Subject, Task, StudySession, Goal, ScheduleSlot, Reminder, Priority, TaskStatus, DayOfWeek } from '../types';

class InMemoryStore {
  private data: Map<string, Map<number, any>> = new Map();
  private idCounters: Map<string, number> = new Map();

  getTable<T>(table: string): Map<number, T> {
    if (!this.data.has(table)) {
      this.data.set(table, new Map());
    }
    return this.data.get(table) as Map<number, T>;
  }

  getAll<T>(table: string, where?: { column: string; value: any }[]): T[] {
    const entries = Array.from(this.getTable<any>(table).values());
    if (!where || where.length === 0) return entries as T[];
    return entries.filter(item =>
      where.every(w => item[w.column] === w.value)
    ) as T[];
  }

  getOne<T>(table: string, id: number): T | null {
    return this.getTable<any>(table).get(id) as T || null;
  }

  insert(table: string, data: Record<string, any>): number {
    const store = this.getTable<any>(table);
    if (!this.idCounters.has(table)) {
      this.idCounters.set(table, store.size + 1);
    }
    const id = this.idCounters.get(table)!;
    this.idCounters.set(table, id + 1);
    store.set(id, { ...data, id });
    return id;
  }

  update(table: string, id: number, data: Record<string, any>): void {
    const store = this.getTable<any>(table);
    const existing = store.get(id);
    if (existing) {
      store.set(id, { ...existing, ...data });
    }
  }

  delete(table: string, id: number): void {
    this.getTable<any>(table).delete(id);
  }

  getNextId(table: string): number {
    const id = this.idCounters.get(table) || 1;
    this.idCounters.set(table, id + 1);
    return id;
  }

  clear() {
    this.data.clear();
    this.idCounters.clear();
  }
}

class DatabaseService {
  private db: SQLite.SQLiteDatabase | null = null;
  private static instance: DatabaseService | null = null;
  private isInitialized = false;
  private queryTimeoutMs = 5000;
  private preparedStatements = new Map<string, any>();
  private webStore: InMemoryStore | null = null;
  private isWeb = Platform.OS === 'web';
  
  private async executeQuery<T>(query: string, params: any[] = []): Promise<T[]> {
    if (this.isWeb) return [] as T[];
    if (!this.db) throw new Error('Database not initialized');
    return this.db.getAllAsync<T>(query, params);
  }

  private constructor() {}

  public static getInstance(): DatabaseService {
    if (!DatabaseService.instance) {
      DatabaseService.instance = new DatabaseService();
    }
    return DatabaseService.instance;
  }

  async init() {
    if (this.isInitialized) return;

    if (this.isWeb) {
      console.log('🌐 Web platform detected, using in-memory store');
      this.webStore = new InMemoryStore();
      this.isInitialized = true;
      return;
    }

    try {
      this.db = await SQLite.openDatabaseAsync('studymaster.db');
      await this.db.execAsync('PRAGMA foreign_keys = ON;');
      await this.createTables();
      await this.runMigrations();
      await this.generateRecurringInstances();

      this.isInitialized = true;
      console.log('✅ Database initialized');
    } catch (error) {
      console.error('❌ Database initialization failed:', error);
      throw error;
    }
  }

  private async createTables() {
    if (!this.db) throw new Error('Database not initialized');

    const queries = [
      // Subjects table
      `CREATE TABLE IF NOT EXISTS subjects (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        color TEXT NOT NULL DEFAULT '#6366F1',
        target_hours INTEGER NOT NULL DEFAULT 10,
        study_guide TEXT,
        created_at TEXT DEFAULT (datetime('now')),
        updated_at TEXT
      )`,

      // Tasks table
      `CREATE TABLE IF NOT EXISTS tasks (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        description TEXT,
        subject_id INTEGER,
        duration INTEGER NOT NULL,
        priority TEXT CHECK(priority IN ('low', 'medium', 'high')) NOT NULL DEFAULT 'medium',
        status TEXT CHECK(status IN ('pending', 'in-progress', 'completed')) NOT NULL DEFAULT 'pending',
        date TEXT NOT NULL,
        time TEXT,
        notes TEXT,
        reminder TEXT,
        user_id INTEGER,
        created_at TEXT DEFAULT (datetime('now')),
        updated_at TEXT,
        completed_at TEXT,
        is_recurring INTEGER NOT NULL DEFAULT 0,
        recurrence_pattern TEXT CHECK(recurrence_pattern IN ('daily', 'weekly', 'biweekly', 'monthly')),
        recurrence_end_date TEXT,
        recurrence_parent_id INTEGER,
        FOREIGN KEY (subject_id) REFERENCES subjects(id) ON DELETE SET NULL
      )`,

      // Study sessions table
      `CREATE TABLE IF NOT EXISTS sessions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        subject_id INTEGER NOT NULL,
        duration INTEGER NOT NULL,
        date TEXT NOT NULL,
        notes TEXT,
        created_at TEXT DEFAULT (datetime('now')),
        FOREIGN KEY (subject_id) REFERENCES subjects(id) ON DELETE CASCADE
      )`,

      // Goals table
      `CREATE TABLE IF NOT EXISTS goals (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        description TEXT,
        subject_id INTEGER,
        target_hours INTEGER NOT NULL DEFAULT 10,
        current_hours INTEGER NOT NULL DEFAULT 0,
        status TEXT CHECK(status IN ('active', 'completed', 'paused')) NOT NULL DEFAULT 'active',
        deadline TEXT,
        user_id INTEGER,
        created_at TEXT DEFAULT (datetime('now')),
        updated_at TEXT,
        FOREIGN KEY (subject_id) REFERENCES subjects(id) ON DELETE SET NULL
      )`,

      // Schedule slots table
      `CREATE TABLE IF NOT EXISTS schedule_slots (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        day_of_week INTEGER NOT NULL CHECK(day_of_week BETWEEN 0 AND 6),
        start_time TEXT NOT NULL,
        end_time TEXT NOT NULL,
        subject_id INTEGER NOT NULL,
        is_active INTEGER NOT NULL DEFAULT 1,
        created_at TEXT DEFAULT (datetime('now')),
        FOREIGN KEY (subject_id) REFERENCES subjects(id) ON DELETE CASCADE
      )`,

      // Reminders table
      `CREATE TABLE IF NOT EXISTS reminders (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        subject_id INTEGER,
        time TEXT NOT NULL,
        days_of_week TEXT NOT NULL,
        is_active INTEGER NOT NULL DEFAULT 1,
        created_at TEXT DEFAULT (datetime('now')),
        FOREIGN KEY (subject_id) REFERENCES subjects(id) ON DELETE SET NULL
      )`,

      // Sync queue for offline changes
      `CREATE TABLE IF NOT EXISTS sync_queue (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        table_name TEXT NOT NULL,
        record_id INTEGER NOT NULL,
        operation TEXT CHECK(operation IN ('INSERT', 'UPDATE', 'DELETE')) NOT NULL,
        data TEXT NOT NULL,
        created_at TEXT DEFAULT (datetime('now')),
        synced INTEGER NOT NULL DEFAULT 0
      )`,

       // User table (for local auth)
       `CREATE TABLE IF NOT EXISTS users (
         id INTEGER PRIMARY KEY AUTOINCREMENT,
         email TEXT UNIQUE NOT NULL,
         password TEXT NOT NULL,
         name TEXT NOT NULL,
         avatar TEXT,
         created_at TEXT DEFAULT (datetime('now'))
       )`,

       // Database version table
       `CREATE TABLE IF NOT EXISTS db_version (version INTEGER NOT NULL)`
    ];

    for (const query of queries) {
      await this.db.execAsync(query);
    }

    // Create indexes for better performance
    const indexes = [
      'CREATE INDEX IF NOT EXISTS idx_tasks_status ON tasks(status)',
      'CREATE INDEX IF NOT EXISTS idx_tasks_date ON tasks(date)',
      'CREATE INDEX IF NOT EXISTS idx_sessions_date ON sessions(date)',
      'CREATE INDEX IF NOT EXISTS idx_schedule_day ON schedule_slots(day_of_week)',
    ];

    for (const index of indexes) {
      await this.db.execAsync(index);
    }
  }

  // Generic CRUD helpers
  private async getAll<T>(table: string, where?: { column: string; value: any }[]): Promise<T[]> {
    if (this.isWeb) {
      return this.webStore!.getAll<T>(table, where);
    }
    if (!this.db) throw new Error('Database not initialized');

    let query = `SELECT * FROM ${table}`;
    const params: any[] = [];

    if (where && where.length > 0) {
      const conditions = where.map(w => {
        params.push(w.value);
        return `${w.column} = ?`;
      });
      query += ` WHERE ${conditions.join(' AND ')}`;
    }

    try {
      const result = await this.db.getAllAsync<T>(query, params);
      return result;
    } catch (error) {
      console.error(`Error fetching from ${table}:`, error);
      throw error;
    }
  }

  private async getOne<T>(table: string, id: number): Promise<T | null> {
    if (this.isWeb) {
      return this.webStore!.getOne<T>(table, id);
    }
    if (!this.db) throw new Error('Database not initialized');

    try {
      const result = await this.db.getFirstAsync<T>(
        `SELECT * FROM ${table} WHERE id = ?`,
        [id]
      );
      return result || null;
    } catch (error) {
      console.error(`Error fetching ${table} with id ${id}:`, error);
      throw error;
    }
  }

  private async insert(table: string, data: Record<string, any>): Promise<number> {
    if (this.isWeb) {
      return this.webStore!.insert(table, data);
    }
    if (!this.db) throw new Error('Database not initialized');

    const columns = Object.keys(data);
    const values = Object.values(data);
    const placeholders = values.map(() => '?').join(', ');

    try {
      const result = await this.db.runAsync(
        `INSERT INTO ${table} (${columns.join(', ')}) VALUES (${placeholders})`,
        values
      );
      return result.lastInsertRowId;
    } catch (error) {
      console.error(`Error inserting into ${table}:`, error);
      throw error;
    }
  }

  private async update(table: string, id: number, data: Record<string, any>): Promise<void> {
    if (this.isWeb) {
      this.webStore!.update(table, id, data);
      return;
    }
    if (!this.db) throw new Error('Database not initialized');

    const columns = Object.keys(data);
    const values = Object.values(data);
    const setClause = columns.map(col => `${col} = ?`).join(', ');

    try {
      await this.db.runAsync(
        `UPDATE ${table} SET ${setClause} WHERE id = ?`,
        [...values, id]
      );
    } catch (error) {
      console.error(`Error updating ${table} with id ${id}:`, error);
      throw error;
    }
  }

  private async delete(table: string, id: number): Promise<void> {
    if (this.isWeb) {
      this.webStore!.delete(table, id);
      return;
    }
    if (!this.db) throw new Error('Database not initialized');

    try {
      await this.db.runAsync(
        `DELETE FROM ${table} WHERE id = ?`,
        [id]
      );
    } catch (error) {
      console.error(`Error deleting from ${table} with id ${id}:`, error);
      throw error;
    }
  }

  // Subject methods
  async getSubjects(): Promise<Subject[]> {
    if (this.isWeb) return this.webStore!.getAll<Subject>('subjects');
    if (!this.db) throw new Error('Database not initialized');
    const rows = await this.db.getAllAsync<any>('SELECT * FROM subjects');
    return rows.map(row => ({
      id: row.id,
      name: row.name,
      color: row.color,
      targetHours: row.target_hours,
      studyGuide: row.study_guide,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    }));
  }

  async getSubjectById(id: number): Promise<Subject | null> {
    return this.getOne<Subject>('subjects', id);
  }

  async createSubject(data: Partial<Subject>): Promise<number> {
    return this.insert('subjects', {
      name: data.name,
      color: data.color || '#6366F1',
      target_hours: data.targetHours || 10,
      study_guide: data.studyGuide,
    });
  }

  async updateSubject(id: number, data: Partial<Subject>): Promise<void> {
    const updateData: Record<string, any> = {};
    if (data.name !== undefined) updateData.name = data.name;
    if (data.color !== undefined) updateData.color = data.color;
    if (data.targetHours !== undefined) updateData.target_hours = data.targetHours;
    if (data.studyGuide !== undefined) updateData.study_guide = data.studyGuide;
    updateData.updated_at = new Date().toISOString();

    await this.update('subjects', id, updateData);
  }

  async deleteSubject(id: number): Promise<void> {
    await this.delete('subjects', id);
  }

  // Task methods
  async getTasks(where?: { column: string; value: any }[]): Promise<Task[]> {
    if (this.isWeb) return this.webStore!.getAll<Task>('tasks', where);
    if (!this.db) throw new Error('Database not initialized');

    let query = `
      SELECT
        t.*,
        s.name as subject_name,
        s.color as subject_color
      FROM tasks t
      LEFT JOIN subjects s ON t.subject_id = s.id
    `;
    const params: any[] = [];

    if (where && where.length > 0) {
      const conditions = where.map(w => `t.${w.column} = ?`).join(' AND ');
      query += ` WHERE ${conditions}`;
      params.push(...where.map(w => w.value));
    }

    query += ' ORDER BY t.created_at DESC';

    const rows = await this.db.getAllAsync<any>(query, params);
    return rows.map(this.mapTaskFromDb);
  }

  async getTaskById(id: number): Promise<Task | null> {
    if (!this.db) throw new Error('Database not initialized');

    const row = await this.db.getAllAsync<any>(`
      SELECT
        t.*,
        s.name as subject_name,
        s.color as subject_color
      FROM tasks t
      LEFT JOIN subjects s ON t.subject_id = s.id
      WHERE t.id = ?
    `, [id]);

    return row[0] ? this.mapTaskFromDb(row[0]) : null;
  }

  async createTask(data: Partial<Task>): Promise<number> {
    const taskData: Record<string, any> = {
      title: data.title,
      description: data.description,
      subject_id: data.subjectId,
      duration: data.duration,
      priority: data.priority || 'medium',
      status: data.status || 'pending',
      date: data.date,
      time: data.time,
      notes: data.notes,
      reminder: data.reminder,
      user_id: data.userId,
      is_recurring: data.isRecurring ? 1 : 0,
      recurrence_pattern: data.recurrencePattern,
      recurrence_end_date: data.recurrenceEndDate,
      recurrence_parent_id: (data as any).recurrenceParentId,
    };

    const id = await this.insert('tasks', taskData);

    // Queue for sync if user is logged in
    await this.queueSync('tasks', id, 'INSERT', taskData);

    return id;
  }

  async updateTask(id: number, data: Partial<Task>): Promise<void> {
    const updateData: Record<string, any> = {};
    if (data.title !== undefined) updateData.title = data.title;
    if (data.description !== undefined) updateData.description = data.description;
    if (data.subjectId !== undefined) updateData.subject_id = data.subjectId;
    if (data.duration !== undefined) updateData.duration = data.duration;
    if (data.priority !== undefined) updateData.priority = data.priority;
    if (data.status !== undefined) updateData.status = data.status;
    if (data.date !== undefined) updateData.date = data.date;
    if (data.time !== undefined) updateData.time = data.time;
    if (data.notes !== undefined) updateData.notes = data.notes;
    if (data.isRecurring !== undefined) updateData.is_recurring = data.isRecurring ? 1 : 0;
    if (data.recurrencePattern !== undefined) updateData.recurrence_pattern = data.recurrencePattern;
    if (data.recurrenceEndDate !== undefined) updateData.recurrence_end_date = data.recurrenceEndDate;
    updateData.updated_at = new Date().toISOString();

    if (data.status === 'completed' && !data.completedAt) {
      updateData.completed_at = new Date().toISOString();
    }

    await this.update('tasks', id, updateData);

    // Queue for sync
    await this.queueSync('tasks', id, 'UPDATE', updateData);
  }

  async deleteTask(id: number): Promise<void> {
    await this.delete('tasks', id);
    await this.queueSync('tasks', id, 'DELETE', { id });
  }

  async completeTask(id: number): Promise<void> {
    await this.updateTask(id, {
      status: 'completed',
      completedAt: new Date().toISOString()
    });
  }

  // Session methods
  async getSessions(where?: { column: string; value: any }[]): Promise<StudySession[]> {
    if (this.isWeb) return this.webStore!.getAll<StudySession>('sessions', where);
    if (!this.db) throw new Error('Database not initialized');

    let query = `
      SELECT
        ses.*,
        sub.name as subject_name,
        sub.color as subject_color
      FROM sessions ses
      LEFT JOIN subjects sub ON ses.subject_id = sub.id
    `;
    const params: any[] = [];

    if (where && where.length > 0) {
      const conditions = where.map(w => `ses.${w.column} = ?`).join(' AND ');
      query += ` WHERE ${conditions}`;
      params.push(...where.map(w => w.value));
    }

    query += ' ORDER BY ses.date DESC';

    const rows = await this.db.getAllAsync<any>(query, params);
    return rows.map(this.mapSessionFromDb);
  }

  async createSession(data: Partial<StudySession>): Promise<number> {
    const id = await this.insert('sessions', {
      subject_id: data.subjectId,
      duration: data.duration,
      date: data.date,
      notes: data.notes,
    });

    await this.queueSync('sessions', id, 'INSERT', {
      subject_id: data.subjectId,
      duration: data.duration,
      date: data.date,
      notes: data.notes,
    });

    return id;
  }

  async deleteSession(id: number): Promise<void> {
    await this.delete('sessions', id);
    await this.queueSync('sessions', id, 'DELETE', { id });
  }

  // Goal methods
  async getGoals(): Promise<Goal[]> {
    if (!this.db) throw new Error('Database not initialized');
    const rows = await this.db.getAllAsync<any>('SELECT * FROM goals');
    return rows.map(row => ({
      id: row.id,
      title: row.title,
      description: row.description,
      subjectId: row.subject_id,
      targetHours: row.target_hours,
      currentHours: row.current_hours,
      status: row.status,
      deadline: row.deadline,
      userId: row.user_id,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    }));
  }

  async createGoal(data: Partial<Goal>): Promise<number> {
    const goalData: Record<string, any> = {
      title: data.title,
      description: data.description,
      subject_id: data.subjectId,
      target_hours: data.targetHours || 10,
      current_hours: data.currentHours || 0,
      status: data.status || 'active',
      deadline: data.deadline,
      user_id: data.userId,
    };

    const id = await this.insert('goals', goalData);

    await this.queueSync('goals', id, 'INSERT', goalData);
    return id;
  }

  async updateGoal(id: number, data: Partial<Goal>): Promise<void> {
    const updateData: Record<string, any> = {};
    if (data.title !== undefined) updateData.title = data.title;
    if (data.description !== undefined) updateData.description = data.description;
    if (data.subjectId !== undefined) updateData.subject_id = data.subjectId;
    if (data.targetHours !== undefined) updateData.target_hours = data.targetHours;
    if (data.currentHours !== undefined) updateData.current_hours = data.currentHours;
    if (data.status !== undefined) updateData.status = data.status;
    if (data.deadline !== undefined) updateData.deadline = data.deadline;
    updateData.updated_at = new Date().toISOString();

    // Auto-complete if target reached
    if (updateData.current_hours >= updateData.target_hours && updateData.status === 'active') {
      updateData.status = 'completed';
    }

    await this.update('goals', id, updateData);
    await this.queueSync('goals', id, 'UPDATE', updateData);
  }

  async deleteGoal(id: number): Promise<void> {
    await this.delete('goals', id);
    await this.queueSync('goals', id, 'DELETE', { id });
  }

  // Schedule slot methods
  async getScheduleSlots(where?: { column: string; value: any }[]): Promise<ScheduleSlot[]> {
    if (this.isWeb) return this.webStore!.getAll<ScheduleSlot>('schedule_slots', where);
    if (!this.db) throw new Error('Database not initialized');

    let query = `
      SELECT
        sl.*,
        s.name as subject_name,
        s.color as subject_color
      FROM schedule_slots sl
      LEFT JOIN subjects s ON sl.subject_id = s.id
    `;
    const params: any[] = [];

    if (where && where.length > 0) {
      const conditions = where.map(w => `sl.${w.column} = ?`).join(' AND ');
      query += ` WHERE ${conditions}`;
      params.push(...where.map(w => w.value));
    }

    const rows = await this.db.getAllAsync<any>(query, params);
    return rows.map(row => ({
      id: row.id,
      dayOfWeek: row.day_of_week as DayOfWeek,
      startTime: row.start_time,
      endTime: row.end_time,
      subjectId: row.subject_id,
      subjectName: row.subject_name,
      subjectColor: row.subject_color,
      isActive: Boolean(row.is_active),
    }));
  }

  async createScheduleSlot(data: Partial<ScheduleSlot>): Promise<number> {
    const slotData: Record<string, any> = {
      day_of_week: data.dayOfWeek,
      start_time: data.startTime,
      end_time: data.endTime,
      subject_id: data.subjectId,
      is_active: data.isActive ? 1 : 0,
    };

    const id = await this.insert('schedule_slots', slotData);

    await this.queueSync('schedule_slots', id, 'INSERT', slotData);
    return id;
  }

  async updateScheduleSlot(id: number, data: Partial<ScheduleSlot>): Promise<void> {
    const updateData: Record<string, any> = {};
    if (data.dayOfWeek !== undefined) updateData.day_of_week = data.dayOfWeek;
    if (data.startTime !== undefined) updateData.start_time = data.startTime;
    if (data.endTime !== undefined) updateData.end_time = data.endTime;
    if (data.subjectId !== undefined) updateData.subject_id = data.subjectId;
    if (data.isActive !== undefined) updateData.is_active = data.isActive ? 1 : 0;

    await this.update('schedule_slots', id, updateData);
    await this.queueSync('schedule_slots', id, 'UPDATE', updateData);
  }

  async deleteScheduleSlot(id: number): Promise<void> {
    await this.delete('schedule_slots', id);
    await this.queueSync('schedule_slots', id, 'DELETE', { id });
  }

  // Reminder methods
  async getReminders(): Promise<Reminder[]> {
    if (this.isWeb) return this.webStore!.getAll<Reminder>('reminders');
    if (!this.db) throw new Error('Database not initialized');
    const rows = await this.db.getAllAsync<any>('SELECT * FROM reminders');
    return rows.map(row => ({
      id: row.id,
      title: row.title,
      subjectId: row.subject_id,
      time: row.time,
      daysOfWeek: JSON.parse(row.days_of_week || '[]') as number[],
      isActive: Boolean(row.is_active),
      createdAt: row.created_at,
    }));
  }

  async createReminder(data: Partial<Reminder>): Promise<number> {
    const reminderData: Record<string, any> = {
      title: data.title,
      subject_id: data.subjectId || null,
      time: data.time,
      days_of_week: JSON.stringify(data.daysOfWeek || []),
      is_active: data.isActive ? 1 : 0,
    };

    const id = await this.insert('reminders', reminderData);

    await this.queueSync('reminders', id, 'INSERT', reminderData);
    return id;
  }

  async updateReminder(id: number, data: Partial<Reminder>): Promise<void> {
    const updateData: Record<string, any> = {};
    if (data.title !== undefined) updateData.title = data.title;
    if (data.subjectId !== undefined) updateData.subject_id = data.subjectId;
    if (data.time !== undefined) updateData.time = data.time;
    if (data.daysOfWeek !== undefined) updateData.days_of_week = JSON.stringify(data.daysOfWeek);
    if (data.isActive !== undefined) updateData.is_active = data.isActive ? 1 : 0;

    await this.update('reminders', id, updateData);
    await this.queueSync('reminders', id, 'UPDATE', updateData);
  }

  async deleteReminder(id: number): Promise<void> {
    await this.delete('reminders', id);
    await this.queueSync('reminders', id, 'DELETE', { id });
  }

  // Stats & Dashboard queries
  async getTodayStats(): Promise<{ totalMinutes: number }> {
    if (this.isWeb) return { totalMinutes: 0 };
    if (!this.db) throw new Error('Database not initialized');

    const today = new Date().toISOString().split('T')[0];
    const result = await this.db.getFirstAsync<{ total: number }>(
      `SELECT COALESCE(SUM(duration), 0) as total FROM sessions WHERE date = ?`,
      [today]
    );

    return { totalMinutes: result[0]?.total || 0 };
  }

  async getWeekStats(): Promise<{ totalMinutes: number; sessionCount: number }> {
    if (this.isWeb) return { totalMinutes: 0, sessionCount: 0 };
    if (!this.db) throw new Error('Database not initialized');

    const weekStart = new Date();
    weekStart.setDate(weekStart.getDate() - weekStart.getDay());
    const weekStartStr = weekStart.toISOString().split('T')[0];

    const [totalResult, countResult] = await Promise.all([
      this.db.getFirstAsync<{ total: number }>(
        `SELECT COALESCE(SUM(duration), 0) as total FROM sessions WHERE date >= ?`,
        [weekStartStr]
      ),
      this.db.getFirstAsync<{ count: number }>(
        `SELECT COUNT(*) as count FROM sessions WHERE date >= ?`,
        [weekStartStr]
      ),
    ]);

    return {
      totalMinutes: (totalResult as any)?.total || 0,
      sessionCount: (countResult as any)[0]?.count || 0,
    };
  }

  async getWeeklyBreakdown(): Promise<Array<{ date: string; dayLabel: string; minutes: number }>> {
    if (this.isWeb) return [];
    if (!this.db) throw new Error('Database not initialized');

    const now = new Date();
    now.setHours(0, 0, 0, 0);
    const start = new Date(now);
    start.setDate(now.getDate() - 6); // 7 days including today

    const rows = await this.db.getAllAsync<{ date: string; total: number }>(
      `SELECT date, COALESCE(SUM(duration), 0) as total FROM sessions WHERE date >= ? AND date <= ? GROUP BY date`,
      [start.toISOString().split('T')[0], now.toISOString().split('T')[0]]
    );

    const byDate = new Map(rows.map(r => [r.date, r.total]));
    const DAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const result: Array<{ date: string; dayLabel: string; minutes: number }> = [];

    for (let i = 0; i < 7; i++) {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      const dateStr = d.toISOString().split('T')[0];
      result.push({
        date: dateStr,
        dayLabel: DAY_LABELS[d.getDay()],
        minutes: byDate.get(dateStr) || 0,
      });
    }

    return result;
  }

  async getSubjectProgress(): Promise<Array<{
    subjectId: number;
    subjectName: string;
    color: string;
    minutesThisWeek: number;
    targetMinutes: number;
    percent: number;
  }>> {
    if (this.isWeb) return [];
    if (!this.db) throw new Error('Database not initialized');

    const weekStart2 = new Date();
    weekStart2.setDate(weekStart2.getDate() - weekStart2.getDay());
    const weekStartStr2 = weekStart2.toISOString().split('T')[0];

    // Get all subjects with their sessions this week
    const result = await this.db.getAllAsync(`
      SELECT
        s.id as subjectId,
        s.name as subjectName,
        s.color,
        s.target_hours,
        COALESCE(SUM(ses.duration), 0) as minutesThisWeek
      FROM subjects s
      LEFT JOIN sessions ses ON s.id = ses.subject_id AND ses.date >= ?
      GROUP BY s.id
    `, [weekStartStr2]);

    return result.map(row => ({
      subjectId: row.subjectId,
      subjectName: row.subjectName,
      color: row.color,
      minutesThisWeek: row.minutesThisWeek,
      targetMinutes: row.target_hours * 60,
      percent: row.target_hours > 0
        ? Math.min(100, Math.round((row.minutesThisWeek / (row.target_hours * 60)) * 100))
        : 0,
    }));
  }

  async getTodaySchedule(): Promise<Array<{
    id: number;
    subjectId: number;
    subjectName: string;
    subjectColor: string;
    startTime: string;
    endTime: string;
  }>> {
    if (this.isWeb) return [];
    if (!this.db) throw new Error('Database not initialized');

    const todayDow = new Date().getDay();
    const result = await this.db.getAllAsync(`
      SELECT
        sl.id,
        sl.subject_id as subjectId,
        s.name as subjectName,
        s.color as subjectColor,
        sl.start_time as startTime,
        sl.end_time as endTime
      FROM schedule_slots sl
      JOIN subjects s ON sl.subject_id = s.id
      WHERE sl.day_of_week = ? AND sl.is_active = 1
      ORDER BY sl.start_time
    `, [todayDow]);

    return result;
  }

  // Sync queue methods
  private async queueSync(table: string, recordId: number, operation: 'INSERT' | 'UPDATE' | 'DELETE', data: Record<string, any>): Promise<void> {
    if (this.isWeb) return;
    if (!this.db) throw new Error('Database not initialized');

    await this.db.runAsync(
      `INSERT INTO sync_queue (table_name, record_id, operation, data) VALUES (?, ?, ?, ?)`,
      [table, recordId, operation, JSON.stringify(data)]
    );
  }

  async getPendingSyncs(): Promise<Array<{ id: number; tableName: string; recordId: number; operation: string; data: string }>> {
    return this.getAll('sync_queue', [
      { column: 'synced', value: 0 }
    ]);
  }

  async markSyncComplete(syncId: number): Promise<void> {
    await this.update('sync_queue', syncId, { synced: 1 });
  }

  async clearSynced(): Promise<void> {
    if (this.isWeb) return;
    if (!this.db) throw new Error('Database not initialized');
    await this.db.runAsync('DELETE FROM sync_queue WHERE synced = 1');
  }

  async clearAll(): Promise<void> {
    if (this.isWeb) { this.webStore!.clear(); return; }
    if (!this.db) throw new Error('Database not initialized');
    const tables = ['tasks', 'subjects', 'sessions', 'goals', 'schedule_slots', 'reminders', 'sync_queue', 'users'];
    for (const table of tables) {
      await this.db.runAsync(`DELETE FROM ${table}`);
    }
  }

  // Transaction support
  async beginTransaction(): Promise<void> {
    if (this.isWeb) return;
    if (!this.db) throw new Error('Database not initialized');
    await this.db.execAsync('BEGIN TRANSACTION');
  }

  async commitTransaction(): Promise<void> {
    if (this.isWeb) return;
    if (!this.db) throw new Error('Database not initialized');
    await this.db.execAsync('COMMIT');
  }

  async rollbackTransaction(): Promise<void> {
    if (this.isWeb) return;
    if (!this.db) throw new Error('Database not initialized');
    await this.db.execAsync('ROLLBACK');
  }

  // Execute with transaction (auto-commit or rollback)
  async withTransaction<T>(operation: () => Promise<T>): Promise<T> {
    await this.beginTransaction();
    try {
      const result = await operation();
      await this.commitTransaction();
      return result;
    } catch (error) {
      await this.rollbackTransaction();
      throw error;
    }
  }

  // Query with timeout support
  private async withTimeout<T>(operation: Promise<T>, timeoutMs: number = this.queryTimeoutMs): Promise<T> {
    let timeoutId: ReturnType<typeof setTimeout>;

    const timeoutPromise = new Promise<T>((_, reject) => {
      timeoutId = setTimeout(() => {
        reject(new Error(`Query timeout after ${timeoutMs}ms`));
      }, timeoutMs);
    });

    try {
      const result = await Promise.race([operation, timeoutPromise]);
      clearTimeout(timeoutId!);
      return result;
    } catch (error) {
      clearTimeout(timeoutId!);
      throw error;
    }
  }

  // Prepared statements support
  async prepareStatement(sql: string): Promise<any> {
    if (this.isWeb) return null;
    if (!this.db) throw new Error('Database not initialized');
    
    if (this.preparedStatements.has(sql)) {
      return this.preparedStatements.get(sql)!;
    }
    
    const stmt = await this.db.prepareAsync(sql);
    this.preparedStatements.set(sql, stmt);
    return stmt;
  }

  // Execute prepared statement with timeout
  async executePrepared(stmt: any, params: any[] = []): Promise<any> {
    return stmt.executeAsync(params);
  }

  // Get all with prepared statement
  async getAllPrepared<T>(stmt: any, params: any[] = []): Promise<T[]> {
    return stmt.executeAsync(params) as Promise<T[]>;
  }

  // Cleanup prepared statements
  async finalizePreparedStatements(): Promise<void> {
    for (const stmt of this.preparedStatements.values()) {
      await stmt.finalizeAsync();
    }
    this.preparedStatements.clear();
  }

  // Pagination support for large datasets
  async getPaginated<T>(
    table: string,
    page: number = 1,
    pageSize: number = 20,
    where?: { column: string; value: any }[],
    orderBy?: { column: string; direction: 'ASC' | 'DESC' }
  ): Promise<{ data: T[]; total: number; page: number; pageSize: number; totalPages: number }> {
    if (!this.db) throw new Error('Database not initialized');

    // Build WHERE clause
    let whereClause = '';
    const params: any[] = [];
    if (where && where.length > 0) {
      const conditions = where.map(w => `${w.column} = ?`).join(' AND ');
      whereClause = `WHERE ${conditions}`;
      params.push(...where.map(w => w.value));
    }

    // Get total count
    const countResult = await this.db.getAllAsync<{ count: number }>(
      `SELECT COUNT(*) as count FROM ${table} ${whereClause}`,
      params
    );
    const total = countResult[0]?.count || 0;

    // Build ORDER BY clause
    let orderClause = '';
    if (orderBy) {
      orderClause = `ORDER BY ${orderBy.column} ${orderBy.direction}`;
    } else {
      orderClause = 'ORDER BY id DESC';
    }

    // Calculate offset
    const offset = (page - 1) * pageSize;

    // Get paginated data
    const data = await this.db.getAllAsync<T>(
      `SELECT * FROM ${table} ${whereClause} ${orderClause} LIMIT ? OFFSET ?`,
      [...params, pageSize, offset]
    );

    return {
      data,
      total,
      page,
      pageSize,
      totalPages: Math.ceil(total / pageSize),
    };
  }

  // Query profiling (development only)
  async profileQuery<T>(query: string, params: any[] = []): Promise<{ result: T[]; duration: number }> {
    if (!this.db) throw new Error('Database not initialized');

    const start = Date.now();
    const result = await this.db.getAllAsync<T>(query, params);
    const duration = Date.now() - start;

    if (__DEV__) {
      console.log(`[DB Profile] Query took ${duration}ms:`, query.substring(0, 100));
      if (duration > 100) {
        console.warn(`[DB Profile] Slow query detected (${duration}ms)`);
      }
    }

    return { result, duration };
  }

  // Generate recurring task instances from completed recurring tasks
  async generateRecurringInstances(): Promise<void> {
    if (!this.db) throw new Error('Database not initialized');

    const today = new Date().toISOString().split('T')[0];

    // Get all recurring tasks that are completed and have valid recurrence settings
    const recurringTasks = await this.db.getAllAsync<any>(`
      SELECT * FROM tasks
      WHERE is_recurring = 1
        AND status = 'completed'
        AND (recurrence_end_date IS NULL OR recurrence_end_date >= ?)
        AND recurrence_pattern IS NOT NULL
        AND (completed_at IS NULL OR completed_at < ?)
    `, [today, new Date().toISOString()]);

    for (const task of recurringTasks) {
      // Calculate next occurrence date
      const lastDate = new Date(task.date + 'T00:00:00');
      let nextDate = new Date(lastDate);

      switch (task.recurrence_pattern) {
        case 'daily':
          nextDate.setDate(nextDate.getDate() + 1);
          break;
        case 'weekly':
          nextDate.setDate(nextDate.getDate() + 7);
          break;
        case 'biweekly':
          nextDate.setDate(nextDate.getDate() + 14);
          break;
        case 'monthly':
          nextDate.setMonth(nextDate.getMonth() + 1);
          break;
        default:
          continue;
      }

      const nextDateStr = nextDate.toISOString().split('T')[0];

      // Check if next occurrence is within range
      if (task.recurrence_end_date && nextDateStr > task.recurrence_end_date) {
        continue;
      }

      // Check if instance already exists for this date
      const existing = await this.db.getAllAsync<any>(
        'SELECT id FROM tasks WHERE recurrence_parent_id = ? AND date = ?',
        [task.id, nextDateStr]
      );

      if (existing.length > 0) {
        continue;
      }

      // Create new task instance
      await this.db.runAsync(`
        INSERT INTO tasks (
          title, description, subject_id, duration, priority, status,
          date, time, notes, reminder, user_id, is_recurring,
          recurrence_pattern, recurrence_end_date, recurrence_parent_id,
          created_at
        ) VALUES (?, ?, ?, ?, ?, 'pending', ?, ?, ?, ?, ?, 0, NULL, NULL, ?, datetime('now'))
      `, [
        task.title,
        task.description,
        task.subject_id,
        task.duration,
        task.priority,
        nextDateStr,
        task.time,
        task.notes,
        task.reminder,
        task.user_id,
        task.id
      ]);

      // Update original task's completed_at to prevent re-generation
      await this.db.runAsync(
        'UPDATE tasks SET completed_at = ? WHERE id = ?',
        [new Date().toISOString(), task.id]
      );
    }
  }

  // Migration system
  private async runMigrations(): Promise<void> {
    if (!this.db) throw new Error('Database not initialized');

    const result = await this.db.getAllAsync<{ version: number }>('SELECT version FROM db_version ORDER BY version DESC LIMIT 1');
    const currentVersion = result[0]?.version || 0;

    const migrations = [
      // Version 1: Initial tables (already created in createTables)
    ];

    for (let i = currentVersion; i < migrations.length; i++) {
      await migrations[i]();
      await this.db.runAsync('INSERT OR REPLACE INTO db_version (version) VALUES (?)', [i + 1]);
    }

    if (currentVersion === 0) {
      await this.db.runAsync('INSERT INTO db_version (version) VALUES (1)');
    }
  }

  // Helper: Map DB row to Task type
  private mapTaskFromDb(row: any): Task {
    return {
      id: row.id,
      title: row.title,
      description: row.description,
      subjectId: row.subject_id,
      subjectName: row.subject_name,
      subjectColor: row.subject_color,
      duration: row.duration,
      priority: row.priority as Priority,
      status: row.status as TaskStatus,
      date: row.date,
      time: row.time,
      notes: row.notes,
      reminder: row.reminder,
      userId: row.user_id,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
      completedAt: row.completed_at,
      isRecurring: Boolean(row.is_recurring),
      recurrencePattern: row.recurrence_pattern || null,
      recurrenceEndDate: row.recurrence_end_date || null,
    };
  }

  // Helper: Map DB row to Session type
  private mapSessionFromDb(row: any): StudySession {
    return {
      id: row.id,
      subjectId: row.subject_id,
      subjectName: row.subject_name,
      subjectColor: row.subject_color,
      duration: row.duration,
      date: row.date,
      notes: row.notes,
      createdAt: row.created_at,
    };
  }
}

export const dbService = DatabaseService.getInstance();
