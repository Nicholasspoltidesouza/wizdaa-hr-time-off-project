import { TimeOffBalance } from '../../domain/time-off-balance.entity';

export abstract class BalanceRepository {
  abstract findByEmployeeAndLocation(
    employeeId: string,
    locationId: string,
  ): Promise<TimeOffBalance | null>;

  abstract upsert(balance: TimeOffBalance): Promise<void>;
}
