export type WorkloadStatus = 'Balanced' | 'At risk' | 'Overloaded';

export function workloadStatus(plannedHours: number, spentHours: number): WorkloadStatus {
  const ratio = plannedHours === 0 ? 0 : spentHours / plannedHours;

  if (ratio >= 1.05) {
    return 'Overloaded';
  }

  if (ratio >= 0.82) {
    return 'At risk';
  }

  return 'Balanced';
}
