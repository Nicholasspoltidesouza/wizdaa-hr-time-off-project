import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import type { Database as BetterSqliteDatabase } from 'better-sqlite3';
import { mkdirSync } from 'fs';
import { dirname } from 'path';

const BetterSqlite = require('better-sqlite3');

@Injectable()
export class SqliteService implements OnModuleInit, OnModuleDestroy {
  private database!: BetterSqliteDatabase;

  onModuleInit(): void {
    const dbPath = process.env.DATABASE_PATH ?? 'data/timeoff.db';
    mkdirSync(dirname(dbPath), { recursive: true });
    this.database = new BetterSqlite(dbPath);
    this.initializeSchema();
  }

  get client(): BetterSqliteDatabase {
    return this.database;
  }

  onModuleDestroy(): void {
    if (this.database) {
      this.database.close();
    }
  }

  private initializeSchema(): void {
    this.database.exec(`
      CREATE TABLE IF NOT EXISTS balances (
        employee_id TEXT NOT NULL,
        location_id TEXT NOT NULL,
        available_days REAL NOT NULL,
        updated_at TEXT NOT NULL,
        PRIMARY KEY (employee_id, location_id)
      );

      CREATE TABLE IF NOT EXISTS time_off_requests (
        id TEXT PRIMARY KEY,
        employee_id TEXT NOT NULL,
        location_id TEXT NOT NULL,
        days_requested REAL NOT NULL,
        status TEXT NOT NULL,
        created_at TEXT NOT NULL
      );
    `);
  }
}
