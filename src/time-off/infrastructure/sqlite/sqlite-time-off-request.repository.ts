import { Injectable } from '@nestjs/common';
import { TimeOffRequestRepository } from '../../application/ports/time-off-request.repository';
import { TimeOffRequest } from '../../domain/time-off-request.entity';
import { TimeOffRequestStatus } from '../../domain/time-off-request-status.enum';
import { SqliteService } from './sqlite.service';

type TimeOffRequestRow = {
  id: string;
  employee_id: string;
  location_id: string;
  days_requested: number;
  status: TimeOffRequestStatus;
  created_at: string;
};

@Injectable()
export class SqliteTimeOffRequestRepository extends TimeOffRequestRepository {
  constructor(private readonly sqliteService: SqliteService) {
    super();
  }

  async save(request: TimeOffRequest): Promise<void> {
    this.sqliteService.client
      .prepare(
        `
        INSERT INTO time_off_requests (id, employee_id, location_id, days_requested, status, created_at)
        VALUES (?, ?, ?, ?, ?, ?)
      `,
      )
      .run(
        request.id,
        request.employeeId,
        request.locationId,
        request.daysRequested,
        request.status,
        request.createdAt,
      );
  }

  async findById(id: string): Promise<TimeOffRequest | null> {
    const row = this.sqliteService.client
      .prepare(
        `
        SELECT id, employee_id, location_id, days_requested, status, created_at
        FROM time_off_requests
        WHERE id = ?
      `,
      )
      .get(id) as TimeOffRequestRow | undefined;

    if (!row) {
      return null;
    }

    return new TimeOffRequest(
      row.id,
      row.employee_id,
      row.location_id,
      row.days_requested,
      row.status,
      row.created_at,
    );
  }

  async updateStatus(id: string, status: TimeOffRequestStatus): Promise<void> {
    this.sqliteService.client
      .prepare(
        `
        UPDATE time_off_requests
        SET status = ?
        WHERE id = ?
      `,
      )
      .run(status, id);
  }
}
