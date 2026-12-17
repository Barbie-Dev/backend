import type { PrismaClient } from '@prisma/client';
import type { SubmittedEvidenceReader } from '../application/list-submitted-evidence.js';
import type { WeeklyClearanceReader } from '../application/get-weekly-clearance.js';

export function createPrismaDisputeQueryReader(
  prisma: PrismaClient,
): WeeklyClearanceReader & SubmittedEvidenceReader {
  return {
    async listSubmittedEvidence(userId, offset, limit) {
      const rows = await prisma.evidence.findMany({
        where: { uploadedByUserId: userId },
        orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
        skip: offset,
        take: limit,
        select: {
          id: true,
          hash: true,
          contentType: true,
          uploadedBy: true,
          createdAt: true,
          dispute: { select: { chainDeliveryId: true } },
        },
      });
      return rows.map(({ dispute, ...evidence }) => ({
        ...evidence,
        chainDeliveryId: dispute.chainDeliveryId,
      }));
    },

    getWeeklyClearance() {
      // Prisma stores these timestamps as UTC in PostgreSQL timestamp columns.
      return prisma.$queryRaw`
        WITH activity AS (
          SELECT date_trunc('week', raised_at) AS week_start, TRUE AS opened
          FROM disputes
          UNION ALL
          SELECT date_trunc('week', resolved_at) AS week_start, FALSE AS opened
          FROM disputes
          WHERE status <> 'OPEN' AND resolved_at IS NOT NULL
        )
        SELECT to_char(week_start, 'YYYY-MM-DD') AS "weekStart",
               count(*) FILTER (WHERE opened) AS opened,
               count(*) FILTER (WHERE NOT opened) AS resolved
        FROM activity
        GROUP BY week_start
        ORDER BY week_start
      `;
    },
  };
}
