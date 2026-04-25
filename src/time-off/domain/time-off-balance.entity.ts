export class TimeOffBalance {
  constructor(
    public readonly employeeId: string,
    public readonly locationId: string,
    public readonly availableDays: number,
    public readonly updatedAt: string,
  ) {}
}
