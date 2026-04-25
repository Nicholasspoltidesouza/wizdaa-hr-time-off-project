import { SyncBalancesUseCase } from './sync-balances.use-case';
import { BalanceRepository } from '../ports/balance.repository';
import { HcmGateway } from '../ports/hcm.gateway';
import { TimeOffBalance } from '../../domain/time-off-balance.entity';

describe('SyncBalancesUseCase', () => {
  const balanceRepository: jest.Mocked<BalanceRepository> = {
    findByEmployeeAndLocation: jest.fn(),
    upsert: jest.fn(),
  };

  const hcmGateway: jest.Mocked<HcmGateway> = {
    validateAndReserve: jest.fn(),
    fetchBalance: jest.fn(),
    fetchAllBalances: jest.fn(),
  };

  const useCase = new SyncBalancesUseCase(balanceRepository, hcmGateway);

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('syncs all balances from batch', async () => {
    hcmGateway.fetchAllBalances.mockResolvedValue([
      new TimeOffBalance('emp-1', 'loc-1', 10, '2026-01-01T00:00:00.000Z'),
      new TimeOffBalance('emp-2', 'loc-1', 8, '2026-01-01T00:00:00.000Z'),
    ]);

    const syncedCount = await useCase.syncBatch();

    expect(syncedCount).toBe(2);
    expect(balanceRepository.upsert).toHaveBeenCalledTimes(2);
  });

  it('syncs one balance in realtime', async () => {
    hcmGateway.fetchBalance.mockResolvedValue(
      new TimeOffBalance('emp-1', 'loc-1', 7, '2026-01-01T00:00:00.000Z'),
    );

    await useCase.syncRealtime('emp-1', 'loc-1');

    expect(hcmGateway.fetchBalance).toHaveBeenCalledWith('emp-1', 'loc-1');
    expect(balanceRepository.upsert).toHaveBeenCalledTimes(1);
  });
});
