import { BadRequestException, NotFoundException } from '@nestjs/common';
import { ReviewTimeOffRequestUseCase } from './review-time-off-request.use-case';
import { TimeOffRequestRepository } from '../ports/time-off-request.repository';
import { TimeOffRequest } from '../../domain/time-off-request.entity';
import { TimeOffRequestStatus } from '../../domain/time-off-request-status.enum';

describe('ReviewTimeOffRequestUseCase', () => {
  const requestRepository: jest.Mocked<TimeOffRequestRepository> = {
    save: jest.fn(),
    findById: jest.fn(),
    updateStatus: jest.fn(),
  };

  const useCase = new ReviewTimeOffRequestUseCase(requestRepository);

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('approves a pending request', async () => {
    requestRepository.findById.mockResolvedValue(
      new TimeOffRequest(
        'req-1',
        'emp-1',
        'loc-1',
        2,
        TimeOffRequestStatus.Pending,
        new Date().toISOString(),
      ),
    );

    const result = await useCase.approve('req-1');

    expect(result.status).toBe(TimeOffRequestStatus.Approved);
    expect(requestRepository.updateStatus).toHaveBeenCalledWith(
      'req-1',
      TimeOffRequestStatus.Approved,
    );
  });

  it('throws when request does not exist', async () => {
    requestRepository.findById.mockResolvedValue(null);

    await expect(useCase.reject('missing-id')).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });

  it('throws when request is not pending', async () => {
    requestRepository.findById.mockResolvedValue(
      new TimeOffRequest(
        'req-1',
        'emp-1',
        'loc-1',
        2,
        TimeOffRequestStatus.Approved,
        new Date().toISOString(),
      ),
    );

    await expect(useCase.reject('req-1')).rejects.toBeInstanceOf(
      BadRequestException,
    );
  });
});
