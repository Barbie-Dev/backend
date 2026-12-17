interface SubmittedEvidence {
  id: string;
  chainDeliveryId: bigint;
  hash: string;
  contentType: string;
  uploadedBy: string;
  createdAt: Date;
}

export interface SubmittedEvidenceReader {
  listSubmittedEvidence(userId: string, offset: number, limit: number): Promise<SubmittedEvidence[]>;
}

export function createListSubmittedEvidenceUseCase(reader: SubmittedEvidenceReader) {
  return async (userId: string, { offset, limit }: { offset: number; limit: number }) => {
    const rows = await reader.listSubmittedEvidence(userId, offset, limit + 1);
    return {
      items: rows.slice(0, limit).map(({ chainDeliveryId, createdAt, ...evidence }) => ({
        ...evidence,
        chainDeliveryId: chainDeliveryId.toString(),
        createdAt: createdAt.toISOString(),
      })),
      nextOffset: rows.length > limit ? offset + limit : null,
    };
  };
}
