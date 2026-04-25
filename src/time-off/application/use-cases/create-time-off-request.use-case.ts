import { Injectable, BadRequestException } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { TimeOffRequestRepository } from '../ports/time-off-request.repository';
import { BalanceRepository } from '../ports/balance.repository';
import { HcmGateway } from '../ports/hcm.gateway';
import { TimeOffRequest } from '../../domain/time-off-request.entity';
import { TimeOffRequestStatus } from '../../domain/time-off-request-status.enum';
import { TimeOffBalance } from '../../domain/time-off-balance.entity';

export type CreateTimeOffRequestInput = {
  employeeId: string;
  locationId: string;
  daysRequested: number;
};

@Injectable()
export class CreateTimeOffRequestUseCase {
  constructor(
    private readonly requestRepository: TimeOffRequestRepository,
    private readonly balanceRepository: BalanceRepository,
    private readonly hcmGateway: HcmGateway,
  ) {}

  async execute(input: CreateTimeOffRequestInput): Promise<TimeOffRequest> {
    if (input.daysRequested <= 0) {
      throw new BadRequestException('daysRequested must be greater than zero');
    }

    const localBalance = await this.balanceRepository.findByEmployeeAndLocation(
      input.employeeId,
      input.locationId,
    );

    if (localBalance && localBalance.availableDays < input.daysRequested) {
      throw new BadRequestException(
        'Insufficient local balance for this request',
      );
    }

    await this.hcmGateway.validateAndReserve(input);

    const request = new TimeOffRequest(
      randomUUID(),
      input.employeeId,
      input.locationId,
      input.daysRequested,
      TimeOffRequestStatus.Pending,
      new Date().toISOString(),
    );

    await this.requestRepository.save(request);

    const baseBalance = localBalance?.availableDays ?? 0;
    const updatedBalance = new TimeOffBalance(
      input.employeeId,
      input.locationId,
      Math.max(baseBalance - input.daysRequested, 0),
      new Date().toISOString(),
    );
    await this.balanceRepository.upsert(updatedBalance);

    return request;
  }
}
