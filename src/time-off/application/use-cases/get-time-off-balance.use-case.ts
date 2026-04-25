import { Injectable, NotFoundException } from '@nestjs/common';
import { BalanceRepository } from '../ports/balance.repository';
import { TimeOffBalance } from '../../domain/time-off-balance.entity';

@Injectable()
export class GetTimeOffBalanceUseCase {
  constructor(private readonly balanceRepository: BalanceRepository) {}

  async execute(
    employeeId: string,
    locationId: string,
  ): Promise<TimeOffBalance> {
    const balance = await this.balanceRepository.findByEmployeeAndLocation(
      employeeId,
      locationId,
    );
    if (!balance) {
      throw new NotFoundException('Balance not found');
    }
    return balance;
  }
}
