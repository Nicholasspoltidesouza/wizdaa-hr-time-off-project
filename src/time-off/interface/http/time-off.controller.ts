import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { CreateTimeOffRequestUseCase } from '../../application/use-cases/create-time-off-request.use-case';
import { GetTimeOffBalanceUseCase } from '../../application/use-cases/get-time-off-balance.use-case';
import { ReviewTimeOffRequestUseCase } from '../../application/use-cases/review-time-off-request.use-case';
import { SyncBalancesUseCase } from '../../application/use-cases/sync-balances.use-case';
import { CreateTimeOffRequestDto } from './dto/create-time-off-request.dto';

@ApiTags('time-off')
@Controller('time-off')
export class TimeOffController {
  constructor(
    private readonly createTimeOffRequestUseCase: CreateTimeOffRequestUseCase,
    private readonly getTimeOffBalanceUseCase: GetTimeOffBalanceUseCase,
    private readonly reviewTimeOffRequestUseCase: ReviewTimeOffRequestUseCase,
    private readonly syncBalancesUseCase: SyncBalancesUseCase,
  ) {}

  @Post('requests')
  @ApiOperation({ summary: 'Create a new time-off request' })
  createRequest(@Body() dto: CreateTimeOffRequestDto) {
    return this.createTimeOffRequestUseCase.execute(dto);
  }

  @Post('requests/:requestId/approve')
  @ApiOperation({ summary: 'Approve a pending time-off request' })
  approveRequest(@Param('requestId') requestId: string) {
    return this.reviewTimeOffRequestUseCase.approve(requestId);
  }

  @Post('requests/:requestId/reject')
  @ApiOperation({ summary: 'Reject a pending time-off request' })
  rejectRequest(@Param('requestId') requestId: string) {
    return this.reviewTimeOffRequestUseCase.reject(requestId);
  }

  @Get('balances/:employeeId/:locationId')
  @ApiOperation({
    summary: 'Get local cached balance by employee and location',
  })
  getBalance(
    @Param('employeeId') employeeId: string,
    @Param('locationId') locationId: string,
  ) {
    return this.getTimeOffBalanceUseCase.execute(employeeId, locationId);
  }

  @Post('sync/batch')
  @ApiOperation({ summary: 'Sync all balances from HCM batch endpoint' })
  async syncBatch() {
    const syncedItems = await this.syncBalancesUseCase.syncBatch();
    return { syncedItems };
  }

  @Post('sync/realtime/:employeeId/:locationId')
  @ApiOperation({
    summary: 'Sync one employee/location balance from HCM realtime API',
  })
  async syncRealtime(
    @Param('employeeId') employeeId: string,
    @Param('locationId') locationId: string,
  ) {
    await this.syncBalancesUseCase.syncRealtime(employeeId, locationId);
    return { synced: true };
  }
}
