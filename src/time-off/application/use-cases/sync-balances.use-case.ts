import { Injectable } from '@nestjs/common';
import { BalanceRepository } from '../ports/balance.repository';
import { HcmGateway } from '../ports/hcm.gateway';

@Injectable()
export class SyncBalancesUseCase {
  constructor(
    private readonly balanceRepository: BalanceRepository,
    private readonly hcmGateway: HcmGateway,
  ) {}

  async syncBatch(): Promise<number> {
    const balances = await this.hcmGateway.fetchAllBalances();
    for (const balance of balances) {
      await this.balanceRepository.upsert(balance);
    }
    return balances.length;
  }

  async syncRealtime(employeeId: string, locationId: string): Promise<void> {
    const balance = await this.hcmGateway.fetchBalance(employeeId, locationId);
    await this.balanceRepository.upsert(balance);
  }
}
