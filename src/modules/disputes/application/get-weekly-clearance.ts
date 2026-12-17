export interface WeeklyClearanceReader {
  getWeeklyClearance(): Promise<Array<{ weekStart: string; opened: bigint; resolved: bigint }>>;
}

export function createGetWeeklyClearanceUseCase(reader: WeeklyClearanceReader) {
  return async () => {
    const rows = await reader.getWeeklyClearance();
    return rows.map((row) => {
      const opened = Number(row.opened);
      const resolved = Number(row.resolved);
      return { weekStart: row.weekStart, opened, resolved, netChange: opened - resolved };
    });
  };
}
