interface DriverInvitation {
  id: string;
  chainFleetId: bigint;
  ownerAddress: string;
  invitedAt: Date;
}

export interface DriverInvitationReader {
  listDriverInvitations(driverAddress: string): Promise<DriverInvitation[]>;
}

export function createListDriverInvitationsUseCase(reader: DriverInvitationReader) {
  return async (driverAddress: string) => {
    const rows = await reader.listDriverInvitations(driverAddress);
    return rows.map(({ chainFleetId, invitedAt, ...invitation }) => ({
      ...invitation,
      chainFleetId: chainFleetId.toString(),
      invitedAt: invitedAt.toISOString(),
    }));
  };
}
