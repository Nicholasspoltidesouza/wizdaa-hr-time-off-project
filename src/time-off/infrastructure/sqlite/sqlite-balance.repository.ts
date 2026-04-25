import { Injectable } from '@nestjs/common';
import { BalanceRepository } from '../../application/ports/balance.repository';
import { TimeOffBalance } from '../../domain/time-off-balance.entity';
import { SqliteService } from './sqlite.service';

type BalanceRow = {
  employee_id: string;
  location_id: string;
  available_days: number;
  updated_at: string;
};

@Injectable()
export class SqliteBalanceRepository extends BalanceRepository {
  constructor(private readonly sqliteService: SqliteService) {
    super();
  }

  async findByEmployeeAndLocation(
    employeeId: string,
    locationId: string,
  ): Promise<TimeOffBalance | null> {
    const row = this.sqliteService.client
      .prepare(
        `
        SELECT employee_id, location_id, available_days, updated_at
        FROM balances
        WHERE employee_id = ? AND location_id = ?
      `,
      )
      .get(employeeId, locationId) as BalanceRow | undefined;

    if (!row) {
      return null;
    }

    return new TimeOffBalance(
      row.employee_id,
      row.location_id,
      row.available_days,
      row.updated_at,
    );
  }

  async upsert(balance: TimeOffBalance): Promise<void> {
    this.sqliteService.client
      .prepare(
        `
        INSERT INTO balances (employee_id, location_id, available_days, updated_at)
        VALUES (?, ?, ?, ?)
        ON CONFLICT(employee_id, location_id) DO UPDATE SET
          available_days = excluded.available_days,
          updated_at = excluded.updated_at
      `,
      )
      .run(
        balance.employeeId,
        balance.locationId,
        balance.availableDays,
        balance.updatedAt,
      );
  }
}
