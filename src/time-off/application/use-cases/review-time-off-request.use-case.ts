import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { TimeOffRequestRepository } from '../ports/time-off-request.repository';
import { TimeOffRequestStatus } from '../../domain/time-off-request-status.enum';

@Injectable()
export class ReviewTimeOffRequestUseCase {
  constructor(private readonly requestRepository: TimeOffRequestRepository) {}

  async approve(requestId: string): Promise<{ requestId: string; status: TimeOffRequestStatus }> {
    return this.updateStatus(requestId, TimeOffRequestStatus.Approved);
  }

  async reject(requestId: string): Promise<{ requestId: string; status: TimeOffRequestStatus }> {
    return this.updateStatus(requestId, TimeOffRequestStatus.Rejected);
  }

  private async updateStatus(
    requestId: string,
    status: TimeOffRequestStatus,
  ): Promise<{ requestId: string; status: TimeOffRequestStatus }> {
    const request = await this.requestRepository.findById(requestId);
    if (!request) {
      throw new NotFoundException('Time-off request not found');
    }

    if (request.status !== TimeOffRequestStatus.Pending) {
      throw new BadRequestException('Only pending requests can be reviewed');
    }

    await this.requestRepository.updateStatus(requestId, status);
    return { requestId, status };
  }
}
