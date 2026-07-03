import { ApplicationStatus } from '../types/types';

export { ApplicationStatus };

const TRANSITIONS: Record<ApplicationStatus, ApplicationStatus[]> = {
  [ApplicationStatus.FOUND]: [
    ApplicationStatus.APPLIED,
    ApplicationStatus.REJECTED,
  ],
  [ApplicationStatus.APPLIED]: [
    ApplicationStatus.VIEWED,
    ApplicationStatus.INTERVIEW,
    ApplicationStatus.REJECTED,
  ],
  [ApplicationStatus.VIEWED]: [
    ApplicationStatus.INTERVIEW,
    ApplicationStatus.REJECTED,
  ],
  [ApplicationStatus.INTERVIEW]: [
    ApplicationStatus.OFFER,
    ApplicationStatus.REJECTED,
  ],
  [ApplicationStatus.OFFER]: [
    ApplicationStatus.REJECTED,
  ],
  [ApplicationStatus.REJECTED]: [],
};

export function getValidTransitions(currentStatus: ApplicationStatus): ApplicationStatus[] {
  return TRANSITIONS[currentStatus] ?? [];
}

export function isValidTransition(from: ApplicationStatus, to: ApplicationStatus): boolean {
  const validTransitions = TRANSITIONS[from];
  return validTransitions?.includes(to) ?? false;
}

export const STATUS_ORDER: ApplicationStatus[] = [
  ApplicationStatus.FOUND,
  ApplicationStatus.APPLIED,
  ApplicationStatus.VIEWED,
  ApplicationStatus.INTERVIEW,
  ApplicationStatus.OFFER,
  ApplicationStatus.REJECTED,
];

export function getNextStatus(currentStatus: ApplicationStatus): ApplicationStatus | null {
  const idx = STATUS_ORDER.indexOf(currentStatus);
  if (idx === -1 || idx === STATUS_ORDER.length - 1) return null;
  return STATUS_ORDER[idx + 1];
}
