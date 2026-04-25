import { existsSync, mkdtempSync, rmSync } from 'fs';
import { join } from 'path';
import { tmpdir } from 'os';
import { SqliteService } from './sqlite.service';
import { SqliteBalanceRepository } from './sqlite-balance.repository';
import { TimeOffBalance } from '../../domain/time-off-balance.entity';

describe('SqliteBalanceRepository', () => {
  let sqliteService: SqliteService;
  let repository: SqliteBalanceRepository;
  let tempDir: string;
  const originalDatabasePath = process.env.DATABASE_PATH;

  beforeEach(() => {
    tempDir = mkdtempSync(join(tmpdir(), 'timeoff-balance-'));
    process.env.DATABASE_PATH = join(tempDir, 'timeoff.db');
    sqliteService = new SqliteService();
    sqliteService.onModuleInit();
    repository = new SqliteBalanceRepository(sqliteService);
  });

  afterEach(() => {
    sqliteService.onModuleDestroy();
    process.env.DATABASE_PATH = originalDatabasePath;
    if (existsSync(tempDir)) {
      rmSync(tempDir, { recursive: true, force: true });
    }
  });

  it('upserts and reads balance', async () => {
    const balance = new TimeOffBalance('emp-1', 'loc-1', 12, '2026-01-01T00:00:00.000Z');

    await repository.upsert(balance);
    const stored = await repository.findByEmployeeAndLocation('emp-1', 'loc-1');

    expect(stored?.availableDays).toBe(12);
  });

  it('returns null when balance does not exist', async () => {
    const stored = await repository.findByEmployeeAndLocation('emp-x', 'loc-y');
    expect(stored).toBeNull();
  });
});
