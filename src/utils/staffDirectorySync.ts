import { resetEditableSlice } from './editableDataStore';

const STAFF_BASELINE_APPLIED_KEY = 'smach_staff_baseline_applied_v1';
const STAFF_BASELINE_VERSION = 'canva_guru_2027_DAHcc3WUeM4_v1';

export const STAFF_MANAGED_SLICE_KEYS = new Set<string>([
  'staff_guru',
  'school_exco',
  'school_principal',
  'school_statistik_staf',
]);

/**
 * Ensures returning browsers with cached 2026 localStorage overrides flush once
 * to load the authoritative Canva 2027 teacher directory, EXCO, principal,
 * and grade statistics baseline immediately on startup.
 */
export function ensureStaffDirectoryBaselineSynced(): void {
  if (typeof window === 'undefined') return;
  try {
    const applied = localStorage.getItem(STAFF_BASELINE_APPLIED_KEY);
    if (applied === STAFF_BASELINE_VERSION) return;

    for (const key of STAFF_MANAGED_SLICE_KEYS) {
      resetEditableSlice(key);
    }
    localStorage.setItem(STAFF_BASELINE_APPLIED_KEY, STAFF_BASELINE_VERSION);
  } catch {
    // Ignore storage access restrictions
  }
}
