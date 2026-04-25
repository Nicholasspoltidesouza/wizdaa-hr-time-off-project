import { BadRequestException } from '@nestjs/common';
import { MockHcmGateway } from './mock-hcm.gateway';

describe('MockHcmGateway', () => {
  let gateway: MockHcmGateway;

  beforeEach(() => {
    gateway = new MockHcmGateway();
  });

  it('returns all mock balances', async () => {
    const balances = await gateway.fetchAllBalances();

    expect(balances.length).toBeGreaterThan(0);
  });

  it('reserves days when balance is sufficient', async () => {
    await gateway.validateAndReserve({
      employeeId: 'emp-1',
      locationId: 'loc-1',
      daysRequested: 2,
    });

    const balance = await gateway.fetchBalance('emp-1', 'loc-1');
    expect(balance.availableDays).toBe(8);
  });

  it('throws for invalid employee/location', async () => {
    await expect(gateway.fetchBalance('invalid', 'loc-1')).rejects.toBeInstanceOf(
      BadRequestException,
    );
  });

  it('throws when reserving more than available', async () => {
    await expect(
      gateway.validateAndReserve({
        employeeId: 'emp-1',
        locationId: 'loc-1',
        daysRequested: 100,
      }),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('adjusts balance for external HCM change', async () => {
    const adjusted = await gateway.adjustBalance('emp-1', 'loc-1', 5);
    expect(adjusted.availableDays).toBe(15);
  });

  it('seeds a new balance entry', async () => {
    const seeded = await gateway.seedBalance('emp-3', 'loc-2', 20);
    expect(seeded.availableDays).toBe(20);

    const fetched = await gateway.fetchBalance('emp-3', 'loc-2');
    expect(fetched.availableDays).toBe(20);
  });

  it('resets balances to default values', async () => {
    await gateway.adjustBalance('emp-1', 'loc-1', -3);
    gateway.resetBalances();

    const balance = await gateway.fetchBalance('emp-1', 'loc-1');
    expect(balance.availableDays).toBe(10);
  });
});
