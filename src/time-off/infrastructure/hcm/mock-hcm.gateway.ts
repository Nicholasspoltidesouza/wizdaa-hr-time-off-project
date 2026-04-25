import { BadRequestException, Injectable } from '@nestjs/common';
import {
  HcmCreateRequestInput,
  HcmGateway,
} from '../../application/ports/hcm.gateway';
import { TimeOffBalance } from '../../domain/time-off-balance.entity';

@Injectable()
export class MockHcmGateway extends HcmGateway {
  private readonly balances = new Map<string, number>();

  constructor() {
    super();
    this.resetBalances();
  }

  async validateAndReserve(input: HcmCreateRequestInput): Promise<void> {
    const key = this.toKey(input.employeeId, input.locationId);
    const current = this.balances.get(key);

    if (current === undefined) {
      throw new BadRequestException('Invalid employee/location combination');
    }
    if (input.daysRequested > current) {
      throw new BadRequestException('Insufficient balance on HCM');
    }

    this.balances.set(key, current - input.daysRequested);
  }

  async fetchBalance(
    employeeId: string,
    locationId: string,
  ): Promise<TimeOffBalance> {
    const key = this.toKey(employeeId, locationId);
    const current = this.balances.get(key);
    if (current === undefined) {
      throw new BadRequestException('Invalid employee/location combination');
    }
    return new TimeOffBalance(
      employeeId,
      locationId,
      current,
      new Date().toISOString(),
    );
  }

  async fetchAllBalances(): Promise<TimeOffBalance[]> {
    const timestamp = new Date().toISOString();
    return [...this.balances.entries()].map(([key, availableDays]) => {
      const [employeeId, locationId] = key.split(':');
      return new TimeOffBalance(
        employeeId,
        locationId,
        availableDays,
        timestamp,
      );
    });
  }

  async adjustBalance(
    employeeId: string,
    locationId: string,
    deltaDays: number,
  ): Promise<TimeOffBalance> {
    const key = this.toKey(employeeId, locationId);
    const current = this.balances.get(key);
    if (current === undefined) {
      throw new BadRequestException('Invalid employee/location combination');
    }

    const nextBalance = Math.max(current + deltaDays, 0);
    this.balances.set(key, nextBalance);
    return new TimeOffBalance(
      employeeId,
      locationId,
      nextBalance,
      new Date().toISOString(),
    );
  }

  async seedBalance(
    employeeId: string,
    locationId: string,
    availableDays: number,
  ): Promise<TimeOffBalance> {
    if (availableDays < 0) {
      throw new BadRequestException('availableDays must be greater than or equal to zero');
    }

    const key = this.toKey(employeeId, locationId);
    this.balances.set(key, availableDays);

    return new TimeOffBalance(
      employeeId,
      locationId,
      availableDays,
      new Date().toISOString(),
    );
  }

  resetBalances(): void {
    this.balances.clear();
    this.balances.set('emp-1:loc-1', 10);
    this.balances.set('emp-2:loc-1', 15);
    this.balances.set('emp-1:loc-2', 8);
  }

  private toKey(employeeId: string, locationId: string): string {
    return `${employeeId}:${locationId}`;
  }
}
