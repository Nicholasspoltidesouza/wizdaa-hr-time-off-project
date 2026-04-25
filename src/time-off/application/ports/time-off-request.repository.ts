import { TimeOffRequest } from '../../domain/time-off-request.entity';
import { TimeOffRequestStatus } from '../../domain/time-off-request-status.enum';

export abstract class TimeOffRequestRepository {
  abstract save(request: TimeOffRequest): Promise<void>;
  abstract findById(id: string): Promise<TimeOffRequest | null>;
  abstract updateStatus(id: string, status: TimeOffRequestStatus): Promise<void>;
}
