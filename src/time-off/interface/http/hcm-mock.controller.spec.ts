import { HcmMockController } from './hcm-mock.controller';
import { MockHcmGateway } from '../../infrastructure/hcm/mock-hcm.gateway';

describe('HcmMockController', () => {
  const gateway: jest.Mocked<MockHcmGateway> = {
    fetchAllBalances: jest.fn(),
    fetchBalance: jest.fn(),
    validateAndReserve: jest.fn(),
  } as unknown as jest.Mocked<MockHcmGateway>;

  const controller = new HcmMockController(gateway);

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('returns all balances', async () => {
    gateway.fetchAllBalances.mockResolvedValue([] as never);
    const result = await controller.getAllBalances();
    expect(result).toEqual([]);
  });

  it('returns one balance', async () => {
    gateway.fetchBalance.mockResolvedValue({ availableDays: 9 } as never);
    const result = await controller.getOneBalance('emp-1', 'loc-1');
    expect(result).toEqual({ availableDays: 9 });
  });

  it('validates and reserves request', async () => {
    gateway.validateAndReserve.mockResolvedValue();
    await expect(
      controller.validateReserve({
        employeeId: 'emp-1',
        locationId: 'loc-1',
        daysRequested: 1,
      }),
    ).resolves.toBeUndefined();
  });

  it('adjusts balance', async () => {
    gateway.adjustBalance = jest.fn().mockResolvedValue({ availableDays: 12 } as never);
    const result = await controller.adjustBalance({
      employeeId: 'emp-1',
      locationId: 'loc-1',
      deltaDays: 2,
    });
    expect(result).toEqual({ availableDays: 12 });
  });

  it('seeds balances in bulk', async () => {
    gateway.seedBalance = jest.fn().mockResolvedValue({ availableDays: 10 } as never);

    const result = await controller.seedBalances({
      items: [{ employeeId: 'emp-1', locationId: 'loc-1', availableDays: 10 }],
    });

    expect(result).toEqual({ items: [{ availableDays: 10 }] });
  });

  it('resets balances', () => {
    gateway.resetBalances = jest.fn();
    expect(controller.resetBalances()).toEqual({ reset: true });
  });
});
