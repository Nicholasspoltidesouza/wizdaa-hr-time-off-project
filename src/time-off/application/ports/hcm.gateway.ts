import { TimeOffBalance } from '../../domain/time-off-balance.entity';

export type HcmCreateRequestInput = {
  employeeId: string;
  locationId: string;
  daysRequested: number;
};

export abstract class HcmGateway {
  abstract validateAndReserve(input: HcmCreateRequestInput): Promise<void>;

  abstract fetchBalance(
    employeeId: string,
    locationId: string,
  ): Promise<TimeOffBalance>;

  abstract fetchAllBalances(): Promise<TimeOffBalance[]>;
}
