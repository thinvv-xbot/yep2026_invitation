import type { CompanionPassItem, InvitationRecord } from '../types/invitation';

/**
 * Builds the list of individual companion passes attached to an employee's
 * confirmed registration. Returns an empty array when the employee is not
 * attending or has no accompanying guests.
 */
export function getCompanionPasses(
  invitation: InvitationRecord | null
): CompanionPassItem[] {
  if (!invitation || invitation.attendance !== 'yes') return [];
  const total = Math.max(invitation.guestCount, invitation.guestNames.length);
  if (total <= 0) return [];

  return Array.from({ length: total }, (_, idx) => {
    const rawName = invitation.guestNames[idx]?.trim();
    return {
      index: idx,
      name: rawName || `Người thân #${idx + 1}`,
      passCode: invitation.passId
        ? `${invitation.passId}-G${idx + 1}`
        : `GUEST · 0${idx + 1}`,
    };
  });
}
