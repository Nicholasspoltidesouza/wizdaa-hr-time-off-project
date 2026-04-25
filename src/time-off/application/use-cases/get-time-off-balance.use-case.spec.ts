import { NotFoundException } from '@nestjs/common';
import { GetTimeOffBalanceUseCase } from './get-time-off-balance.use-case';
import { BalanceRepository } from '../ports/balance.repository';
import { TimeOffBalance } from '../../domain/time-off-balance.entity';

describe('GetTimeOffBalanceUseCase', () => {
  const balanceRepository: jest.Mocked<BalanceRepository> = {
    findByEmployeeAndLocation: jest.fn(),
    upsert: jest.fn(),
  };

  const useCase = new GetTimeOffBalanceUseCase(balanceRepository);

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('returns balance when it exists', async () => {
    const expected = new TimeOffBalance('emp-1', 'loc-1', 10, '2026-01-01T00:00:00.000Z');
    balanceRepository.findByEmployeeAndLocation.mockResolvedValue(expected);

    const result = await useCase.execute('emp-1', 'loc-1');

    expect(result).toBe(expected);
  });

  it('throws when balance does not exist', async () => {
    balanceRepository.findByEmployeeAndLocation.mockResolvedValue(null);

    await expect(useCase.execute('emp-1', 'loc-1')).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });
});
