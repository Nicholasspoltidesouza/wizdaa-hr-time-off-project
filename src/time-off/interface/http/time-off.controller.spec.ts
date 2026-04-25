import { TimeOffController } from './time-off.controller';
import { CreateTimeOffRequestUseCase } from '../../application/use-cases/create-time-off-request.use-case';
import { GetTimeOffBalanceUseCase } from '../../application/use-cases/get-time-off-balance.use-case';
import { ReviewTimeOffRequestUseCase } from '../../application/use-cases/review-time-off-request.use-case';
import { SyncBalancesUseCase } from '../../application/use-cases/sync-balances.use-case';

describe('TimeOffController', () => {
  const createUseCase: jest.Mocked<CreateTimeOffRequestUseCase> = {
    execute: jest.fn(),
  } as unknown as jest.Mocked<CreateTimeOffRequestUseCase>;

  const getBalanceUseCase: jest.Mocked<GetTimeOffBalanceUseCase> = {
    execute: jest.fn(),
  } as unknown as jest.Mocked<GetTimeOffBalanceUseCase>;

  const reviewUseCase: jest.Mocked<ReviewTimeOffRequestUseCase> = {
    approve: jest.fn(),
    reject: jest.fn(),
  } as unknown as jest.Mocked<ReviewTimeOffRequestUseCase>;

  const syncUseCase: jest.Mocked<SyncBalancesUseCase> = {
    syncBatch: jest.fn(),
    syncRealtime: jest.fn(),
  } as unknown as jest.Mocked<SyncBalancesUseCase>;

  const controller = new TimeOffController(
    createUseCase,
    getBalanceUseCase,
    reviewUseCase,
    syncUseCase,
  );

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('creates a request', async () => {
    createUseCase.execute.mockResolvedValue({ id: 'req-1' } as never);
    const result = await controller.createRequest({
      employeeId: 'emp-1',
      locationId: 'loc-1',
      daysRequested: 1,
    });
    expect(result).toEqual({ id: 'req-1' });
  });

  it('approves and rejects request', async () => {
    reviewUseCase.approve.mockResolvedValue({ requestId: 'req-1', status: 'APPROVED' } as never);
    reviewUseCase.reject.mockResolvedValue({ requestId: 'req-1', status: 'REJECTED' } as never);

    expect(await controller.approveRequest('req-1')).toEqual({
      requestId: 'req-1',
      status: 'APPROVED',
    });
    expect(await controller.rejectRequest('req-1')).toEqual({
      requestId: 'req-1',
      status: 'REJECTED',
    });
  });

  it('gets balance and syncs endpoints', async () => {
    getBalanceUseCase.execute.mockResolvedValue({ availableDays: 10 } as never);
    syncUseCase.syncBatch.mockResolvedValue(3);
    syncUseCase.syncRealtime.mockResolvedValue();

    expect(await controller.getBalance('emp-1', 'loc-1')).toEqual({ availableDays: 10 });
    expect(await controller.syncBatch()).toEqual({ syncedItems: 3 });
    expect(await controller.syncRealtime('emp-1', 'loc-1')).toEqual({ synced: true });
  });
});
