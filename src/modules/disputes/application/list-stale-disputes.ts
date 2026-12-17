export interface StaleDisputeReader {
  listStaleDisputes(cutoff: Date): Promise<Array<{ chainDeliveryId: bigint; raisedAt: Date }>>;
}

export function createListStaleDisputesUseCase(reader: StaleDisputeReader) {
  return async (cutoff: Date) => {
    const rows = await reader.listStaleDisputes(cutoff);
    return rows.map(({ chainDeliveryId, raisedAt }) => ({
      chainDeliveryId: chainDeliveryId.toString(),
      raisedAt: raisedAt.toISOString(),
    }));
  };
}
