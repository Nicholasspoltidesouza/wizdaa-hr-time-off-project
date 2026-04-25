import { Module } from '@nestjs/common';
import { TimeOffController } from './interface/http/time-off.controller';
import { CreateTimeOffRequestUseCase } from './application/use-cases/create-time-off-request.use-case';
import { GetTimeOffBalanceUseCase } from './application/use-cases/get-time-off-balance.use-case';
import { ReviewTimeOffRequestUseCase } from './application/use-cases/review-time-off-request.use-case';
import { SyncBalancesUseCase } from './application/use-cases/sync-balances.use-case';
import { BalanceRepository } from './application/ports/balance.repository';
import { TimeOffRequestRepository } from './application/ports/time-off-request.repository';
import { HcmGateway } from './application/ports/hcm.gateway';
import { SqliteBalanceRepository } from './infrastructure/sqlite/sqlite-balance.repository';
import { SqliteTimeOffRequestRepository } from './infrastructure/sqlite/sqlite-time-off-request.repository';
import { MockHcmGateway } from './infrastructure/hcm/mock-hcm.gateway';
import { SqliteService } from './infrastructure/sqlite/sqlite.service';
import { HcmMockController } from './interface/http/hcm-mock.controller';

@Module({
  controllers: [TimeOffController, HcmMockController],
  providers: [
    SqliteService,
    MockHcmGateway,
    CreateTimeOffRequestUseCase,
    GetTimeOffBalanceUseCase,
    ReviewTimeOffRequestUseCase,
    SyncBalancesUseCase,
    {
      provide: BalanceRepository,
      useClass: SqliteBalanceRepository,
    },
    {
      provide: TimeOffRequestRepository,
      useClass: SqliteTimeOffRequestRepository,
    },
    {
      provide: HcmGateway,
      useExisting: MockHcmGateway,
    },
  ],
})
export class TimeOffModule {}
