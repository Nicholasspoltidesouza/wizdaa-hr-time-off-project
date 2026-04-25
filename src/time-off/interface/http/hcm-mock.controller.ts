import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import {
  IsNumber,
  IsPositive,
  IsString,
  MinLength,
  IsArray,
  ValidateNested,
  Min,
} from 'class-validator';
import { Type } from 'class-transformer';
import { MockHcmGateway } from '../../infrastructure/hcm/mock-hcm.gateway';

class ValidateReserveDto {
  @IsString()
  @MinLength(1)
  employeeId!: string;

  @IsString()
  @MinLength(1)
  locationId!: string;

  @IsNumber()
  @IsPositive()
  daysRequested!: number;
}

class AdjustBalanceDto {
  @IsString()
  @MinLength(1)
  employeeId!: string;

  @IsString()
  @MinLength(1)
  locationId!: string;

  @IsNumber()
  deltaDays!: number;
}

class SeedBalanceItemDto {
  @IsString()
  @MinLength(1)
  employeeId!: string;

  @IsString()
  @MinLength(1)
  locationId!: string;

  @IsNumber()
  @Min(0)
  availableDays!: number;
}

class SeedBalancesDto {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => SeedBalanceItemDto)
  items!: SeedBalanceItemDto[];
}

@ApiTags('hcm-mock')
@Controller('hcm-mock')
export class HcmMockController {
  constructor(private readonly mockHcmGateway: MockHcmGateway) {}

  @Get('balances')
  @ApiOperation({ summary: 'Mock batch endpoint from HCM' })
  getAllBalances() {
    return this.mockHcmGateway.fetchAllBalances();
  }

  @Get('balances/:employeeId/:locationId')
  @ApiOperation({ summary: 'Mock realtime balance endpoint from HCM' })
  getOneBalance(
    @Param('employeeId') employeeId: string,
    @Param('locationId') locationId: string,
  ) {
    return this.mockHcmGateway.fetchBalance(employeeId, locationId);
  }

  @Post('requests/validate-reserve')
  @ApiOperation({ summary: 'Mock validation/reservation endpoint from HCM' })
  validateReserve(@Body() body: ValidateReserveDto) {
    return this.mockHcmGateway.validateAndReserve(body);
  }

  @Post('balances/adjust')
  @ApiOperation({
    summary: 'Mock external HCM adjustment (e.g. anniversary bonus or manual correction)',
  })
  adjustBalance(@Body() body: AdjustBalanceDto) {
    return this.mockHcmGateway.adjustBalance(
      body.employeeId,
      body.locationId,
      body.deltaDays,
    );
  }

  @Post('balances/seed')
  @ApiOperation({ summary: 'Mock bulk seed endpoint to initialize HCM balances' })
  async seedBalances(@Body() body: SeedBalancesDto) {
    const results = [];
    for (const item of body.items) {
      const seeded = await this.mockHcmGateway.seedBalance(
        item.employeeId,
        item.locationId,
        item.availableDays,
      );
      results.push(seeded);
    }
    return { items: results };
  }

  @Post('balances/reset')
  @ApiOperation({ summary: 'Reset mock HCM balances to default dataset' })
  resetBalances() {
    this.mockHcmGateway.resetBalances();
    return { reset: true };
  }
}
