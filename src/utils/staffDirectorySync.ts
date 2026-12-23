import { resetEditableSlice } from './editableDataStore';

const STAFF_BASELINE_APPLIED_KEY = 'smach_staff_baseline_applied_v1';
const STAFF_BASELINE_VERSION = 'buku_pengurusan_2027_061dfcd7_v1';

export const STAFF_MANAGED_SLICE_KEYS = new Set<string>([
  'school_identity',
  'school_exco',
  'school_principal',
  'school_statistik_staf',
  'staff_guru',
  'staff_akp',
  'guru_kelas',
  'sistem_rumah',
  'ketua_warden',
  'waktu_tugas_warden',
  'warden_groups',
  'warden_monthly_schedules',
  'catatan_tugas_gbm',
  'jadual_guru_bertugas',
  'fokus_pentadbiran',
  'fokus_kurikulum',
  'fokus_hem',
  'fokus_kokurikulum',
  'enrolmen_metadata',
]);

/**
 * Ensures returning browsers with cached 2026 localStorage overrides flush once
 * to load the authoritative Buku Pengurusan SMACH 2027 baseline immediately on startup.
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
