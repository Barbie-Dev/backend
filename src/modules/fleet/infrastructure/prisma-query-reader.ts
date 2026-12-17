import type { PrismaClient } from '@prisma/client';
import type { DriverInvitationReader } from '../application/list-driver-invitations.js';

export function createPrismaFleetQueryReader(prisma: PrismaClient): DriverInvitationReader {
  return {
    async listDriverInvitations(driverAddress) {
      const rows = await prisma.fleetDriver.findMany({
        where: { driverAddress, status: 'PENDING', acceptedAt: null, removedAt: null },
        orderBy: [{ invitedAt: 'desc' }, { fleet: { chainFleetId: 'asc' } }],
        select: {
          id: true,
          invitedAt: true,
          fleet: { select: { chainFleetId: true, ownerAddress: true } },
        },
      });
      return rows.map(({ fleet, ...membership }) => ({ ...membership, ...fleet }));
    },
  };
}
