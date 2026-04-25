import { existsSync, mkdtempSync, rmSync } from 'fs';
import { join } from 'path';
import { tmpdir } from 'os';
import { SqliteService } from './sqlite.service';
import { SqliteTimeOffRequestRepository } from './sqlite-time-off-request.repository';
import { TimeOffRequest } from '../../domain/time-off-request.entity';
import { TimeOffRequestStatus } from '../../domain/time-off-request-status.enum';

describe('SqliteTimeOffRequestRepository', () => {
  let sqliteService: SqliteService;
  let repository: SqliteTimeOffRequestRepository;
  let tempDir: string;
  const originalDatabasePath = process.env.DATABASE_PATH;

  beforeEach(() => {
    tempDir = mkdtempSync(join(tmpdir(), 'timeoff-request-'));
    process.env.DATABASE_PATH = join(tempDir, 'timeoff.db');
    sqliteService = new SqliteService();
    sqliteService.onModuleInit();
    repository = new SqliteTimeOffRequestRepository(sqliteService);
  });

  afterEach(() => {
    sqliteService.onModuleDestroy();
    process.env.DATABASE_PATH = originalDatabasePath;
    if (existsSync(tempDir)) {
      rmSync(tempDir, { recursive: true, force: true });
    }
  });

  it('saves request and loads by id', async () => {
    const request = new TimeOffRequest(
      'req-1',
      'emp-1',
      'loc-1',
      2,
      TimeOffRequestStatus.Pending,
      '2026-01-01T00:00:00.000Z',
    );

    await repository.save(request);
    const stored = await repository.findById('req-1');

    expect(stored?.employeeId).toBe('emp-1');
    expect(stored?.status).toBe(TimeOffRequestStatus.Pending);
  });

  it('updates status', async () => {
    const request = new TimeOffRequest(
      'req-2',
      'emp-2',
      'loc-1',
      1,
      TimeOffRequestStatus.Pending,
      '2026-01-01T00:00:00.000Z',
    );
    await repository.save(request);

    await repository.updateStatus('req-2', TimeOffRequestStatus.Approved);
    const stored = await repository.findById('req-2');

    expect(stored?.status).toBe(TimeOffRequestStatus.Approved);
  });

  it('returns null when id does not exist', async () => {
    const stored = await repository.findById('missing');
    expect(stored).toBeNull();
  });
});
