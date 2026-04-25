import { BadRequestException } from '@nestjs/common';
import { CreateTimeOffRequestUseCase } from './create-time-off-request.use-case';
import { TimeOffRequestRepository } from '../ports/time-off-request.repository';
import { BalanceRepository } from '../ports/balance.repository';
import { HcmGateway } from '../ports/hcm.gateway';
import { TimeOffBalance } from '../../domain/time-off-balance.entity';

describe('CreateTimeOffRequestUseCase', () => {
  const requestRepository: jest.Mocked<TimeOffRequestRepository> = {
    save: jest.fn(),
    findById: jest.fn(),
    updateStatus: jest.fn(),
  };

  const balanceRepository: jest.Mocked<BalanceRepository> = {
    findByEmployeeAndLocation: jest.fn(),
    upsert: jest.fn(),
  };

  const hcmGateway: jest.Mocked<HcmGateway> = {
    validateAndReserve: jest.fn(),
    fetchBalance: jest.fn(),
    fetchAllBalances: jest.fn(),
  };

  const useCase = new CreateTimeOffRequestUseCase(
    requestRepository,
    balanceRepository,
    hcmGateway,
  );

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('creates request when balance is sufficient', async () => {
    balanceRepository.findByEmployeeAndLocation.mockResolvedValue(
      new TimeOffBalance('emp-1', 'loc-1', 10, new Date().toISOString()),
    );
    hcmGateway.validateAndReserve.mockResolvedValue();

    const result = await useCase.execute({
      employeeId: 'emp-1',
      locationId: 'loc-1',
      daysRequested: 2,
    });

    expect(result.employeeId).toBe('emp-1');
    expect(hcmGateway.validateAndReserve).toHaveBeenCalledTimes(1);
    expect(requestRepository.save).toHaveBeenCalledTimes(1);
    expect(balanceRepository.upsert).toHaveBeenCalledTimes(1);
  });

  it('throws when local balance is insufficient', async () => {
    balanceRepository.findByEmployeeAndLocation.mockResolvedValue(
      new TimeOffBalance('emp-1', 'loc-1', 1, new Date().toISOString()),
    );

    await expect(
      useCase.execute({
        employeeId: 'emp-1',
        locationId: 'loc-1',
        daysRequested: 2,
      }),
    ).rejects.toBeInstanceOf(BadRequestException);
  });
});
