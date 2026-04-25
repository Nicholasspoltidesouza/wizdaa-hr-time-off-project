import { TimeOffRequestStatus } from './time-off-request-status.enum';

export class TimeOffRequest {
  constructor(
    public readonly id: string,
    public readonly employeeId: string,
    public readonly locationId: string,
    public readonly daysRequested: number,
    public readonly status: TimeOffRequestStatus,
    public readonly createdAt: string,
  ) {}
}
