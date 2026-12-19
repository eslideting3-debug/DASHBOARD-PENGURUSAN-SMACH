import { ALL_STAFF, AKP_LIST, GURU_KELAS_LIST, GURU_LIST, SISTEM_RUMAH_LIST } from '../data/staffData';
import { PENTADBIRAN_COMMITTEES, JADUAL_GURU_BERTUGAS } from '../data/pentadbiranData';
import { KURIKULUM_COMMITTEES, PANITIA_BY_BIDANG } from '../data/kurikulumData';
import { HEM_COMMITTEES, WARDEN_GROUPS } from '../data/hemData';
import { KOKURIKULUM_COMMITTEES, CO_CURRICULAR_UNITS } from '../data/kokurikulumData';
import { JadualIndukDataByDay } from '../data/jadualIndukData';
import { Committee, StaffMember } from '../data/types';
import { loadEditableSlice } from './editableDataStore';

function getLiveAllStaff(): StaffMember[] {
  const gurus = loadEditableSlice('staff_guru', GURU_LIST);
  const akps = loadEditableSlice('staff_akp', AKP_LIST);
  return [...gurus, ...akps];
}

function normalizeName(raw: string): string {
  return raw
    .toUpperCase()
    .replace(/\(.*?\)/g, ' ') // remove parenthetical notes like (K), (P), (SU HEM)
    .replace(/—.*$/g, ' ') // remove trailing dash notes like — Tackle
    .replace(/[.,@']/g, ' ')
    .replace(/\b(TN|HJ|HJH|PN|EN|CIK|USTAZ|USTH|YM|DR|IR|DATUK|DATO)\b/g, ' ')
    .replace(/\b(BIN|BINTI|B|BT)\b/g, ' ')
    .replace(/ELMERRILLIA/g, 'ELMERRILIA')
    .replace(/MUHAMAAD/g, 'MUHAMAD')
    .replace(/MUHAMMAD/g, 'MUHAMAD')
    .replace(/MOAHAMAD/g, 'MOHAMAD')
    .replace(/MOHAMMAD/g, 'MOHAMAD')
    .replace(/MOHAMMED/g, 'MOHAMAD')
    .replace(/MOHD/g, 'MOHAMAD')
    .replace(/ADAMEIL/g, 'ADAMIEL')
    .replace(/NURFATIHAH/g, 'NORFATIHAH')
    .replace(/NUR FATIHAH/g, 'NORFATIHAH')
    .replace(/NOR FATIHAH/g, 'NORFATIHAH')
    .replace(/NOR FATIMAH/g, 'NOORFATIMAH')
    .replace(/ALIF\b/g, 'ALIFF')
    .replace(/HANAFFI/g, 'HANAFI')
    .replace(/HASSAN/g, 'HASAN')
    .replace(/ZINUDIN/g, 'ZAINUDIN')
    .replace(/ZALINAH/g, 'ZALINA')
    .replace(/IDDA/g, 'IDA')
    .replace(/SHAFI A/g, 'SHAFIA')
    .replace(/NORAZWAR/g, 'NOR AZWAR')
    .replace(/\s+/g, ' ')
    .trim();
}

const ROLE_ALIASES: { pattern: RegExp; staffId: number }[] = [
  { pattern: /^PENGETUA\b/i, staffId: 1 },
  { pattern: /\bPK\s*PENTADBIRAN\b|\bGPK\s*PENTADBIRAN\b|\bPENOLONG KANAN PENTADBIRAN\b/i, staffId: 2 },
  { pattern: /\bPK\s*HEM\b|\bGPK\s*HEM\b|\bPENOLONG KANAN HAL EHWAL MURID\b/i, staffId: 3 },
  { pattern: /\bPK\s*KOKURIKULUM\b|\bGPK\s*KOKURIKULUM\b|\bPENOLONG KANAN KOKURIKULUM\b/i, staffId: 4 },
  { pattern: /\bGKMP\s*SAINS/i, staffId: 5 },
  { pattern: /\bGKMP\s*KEMANUSIAAN/i, staffId: 6 },
  { pattern: /\bGKMP\s*BAHASA/i, staffId: 7 },
  { pattern: /\bGKMP\s*TEKNIK/i, staffId: 8 },
  { pattern: /\bKETUA PEMBANTU TADBIR KANAN\b|\bKPT KANAN\b/i, staffId: 61 },
];

export function findStaffByText(text: string): StaffMember | null {
  const trimmed = text.trim();
  if (!trimmed) return null;

  const allStaff = getLiveAllStaff();
  const staffIndex = allStaff.map((member) => {
    const norm = normalizeName(member.nama);
    const tokens = norm.split(' ').filter((t) => t.length >= 2);
    return { member, norm, tokens };
  });

  // Check role aliases first if there isn't already a direct full name inside
  for (const alias of ROLE_ALIASES) {
    if (alias.pattern.test(trimmed)) {
      const found = allStaff.find(
        (s) => s.id === alias.staffId && s.category === (alias.staffId === 61 ? 'akp' : 'guru')
      );
      if (found) return found;
    }
  }

  const normQuery = normalizeName(trimmed);
  if (!normQuery || normQuery.length < 4) return null;

  // Exact normalized match
  for (const entry of staffIndex) {
    if (entry.norm === normQuery) return entry.member;
  }

  // Substring containment match
  for (const entry of staffIndex) {
    if (normQuery.includes(entry.norm) || (normQuery.length >= 8 && entry.norm.includes(normQuery))) {
      return entry.member;
    }
  }

  // Token overlap match (at least 2 matching significant tokens, >= 65% of query tokens)
  const queryTokens = normQuery.split(' ').filter((t) => t.length >= 3);
  if (queryTokens.length >= 2) {
    let bestMatch: StaffMember | null = null;
    let bestScore = 0;
    for (const entry of staffIndex) {
      const matches = queryTokens.filter((qt) => entry.tokens.includes(qt)).length;
      if (matches >= 2) {
        const score = matches / Math.max(queryTokens.length, entry.tokens.length);
        if (score > bestScore && matches / queryTokens.length >= 0.65) {
          bestScore = score;
          bestMatch = entry.member;
        }
      }
    }
    if (bestMatch) return bestMatch;
  }

  // Special case for shortened references like "Pn. Wan Nasihah" or "Pn. Azira Fauzi"
  if (/AZIRA FAUZI/i.test(trimmed)) {
    return allStaff.find((s) => s.category === 'akp' && s.nama.includes('NUR AZIRA')) ?? null;
  }
  if (/WAN NASIHAH/i.test(trimmed)) {
    return allStaff.find((s) => s.category === 'guru' && s.nama.includes('WAN NASIHAH')) ?? null;
  }

  return null;
}

export interface StaffPortfolio {
  pentadbiran: { committee: string; role: string }[];
  kurikulum: { committee: string; role: string }[];
  hem: { committee: string; role: string }[];
  kokurikulum: { committee: string; role: string }[];
  guruKelas: string | null;
  panitia: { nama: string; jawatan: string }[];
  sistemRumah: { nama: string; warna: string; jawatan: string } | null;
  unitKokurikulum: { kategori: string; nama: string; peranan: string }[];
  wardenGroup: string | null;
  mingguBertugas: (number | string)[];
}

function collectCommitteeRoles(
  committees: Committee[],
  target: StaffMember
): { committee: string; role: string }[] {
  const results: { committee: string; role: string }[] = [];
  for (const c of committees) {
    for (const r of c.roles) {
      const matched = r.members.some((m) => {
        const found = findStaffByText(m);
        return found?.id === target.id && found?.category === target.category;
      });
      if (matched) {
        results.push({ committee: `${c.number}. ${c.title}`, role: r.role });
      }
    }
  }
  return results;
}

export function getStaffPortfolio(staff: StaffMember): StaffPortfolio {
  const isSame = (text: string) => {
    const found = findStaffByText(text);
    return found !== null && found.id === staff.id && found.category === staff.category;
  };

  const livePentadbiran = loadEditableSlice('committees_pentadbiran', PENTADBIRAN_COMMITTEES);
  const liveKurikulum = loadEditableSlice('committees_kurikulum', KURIKULUM_COMMITTEES);
  const liveHem = loadEditableSlice('committees_hem', HEM_COMMITTEES);
  const liveKoku = loadEditableSlice('committees_kokurikulum', KOKURIKULUM_COMMITTEES);
  const liveGuruKelas = loadEditableSlice('guru_kelas', GURU_KELAS_LIST);
  const livePanitia = loadEditableSlice('panitia_bidang', PANITIA_BY_BIDANG);
  const liveRumah = loadEditableSlice('sistem_rumah', SISTEM_RUMAH_LIST);
  const liveUnits = loadEditableSlice('unit_kokurikulum', CO_CURRICULAR_UNITS);
  const liveWardenGroups = loadEditableSlice('warden_groups', WARDEN_GROUPS);
  const liveGuruBertugas = loadEditableSlice('jadual_guru_bertugas', JADUAL_GURU_BERTUGAS);

  const pentadbiran = collectCommitteeRoles(livePentadbiran, staff);
  const kurikulum = collectCommitteeRoles(liveKurikulum, staff);
  const hem = collectCommitteeRoles(liveHem, staff);
  const kokurikulum = collectCommitteeRoles(liveKoku, staff);

  const gk = liveGuruKelas.find((item) => isSame(item.namaGuru));
  const guruKelas = gk ? `Tingkatan ${gk.tingkatan} (${gk.kelas})` : null;

  const panitia: { nama: string; jawatan: string }[] = [];
  for (const b of livePanitia) {
    for (const p of b.panitiaList) {
      if (isSame(p.ketua)) panitia.push({ nama: p.nama, jawatan: 'Ketua Panitia' });
      else if (p.setiausaha && isSame(p.setiausaha)) panitia.push({ nama: p.nama, jawatan: 'Setiausaha' });
      else if (p.ahli.some(isSame)) panitia.push({ nama: p.nama, jawatan: 'Ahli Panitia' });
    }
  }

  let sistemRumah: { nama: string; warna: string; jawatan: string } | null = null;
  for (const rumah of liveRumah) {
    const mentorNames = rumah.mentorKamar ? rumah.mentorKamar.map((m) => m.nama) : rumah.guru;
    const allMembers = [...mentorNames, ...rumah.akp];
    const matchedEntry = allMembers.find(isSame);
    if (matchedEntry) {
      let jawatan = staff.category === 'akp' ? 'Staf / AKP Rumah' : 'Guru Rumah';
      if (matchedEntry.includes('(K)')) jawatan = 'Ketua Guru Rumah';
      else if (matchedEntry.includes('(P)')) jawatan = 'Penolong Ketua Guru Rumah';
      sistemRumah = { nama: rumah.nama, warna: rumah.warna, jawatan };
      break;
    }
  }

  const unitKokurikulum: { kategori: string; nama: string; peranan: string }[] = [];
  for (const u of liveUnits) {
    const matchedEntry = u.guruPenasihat.find(isSame);
    if (matchedEntry) {
      unitKokurikulum.push({
        kategori: u.kategori,
        nama: u.nama,
        peranan: matchedEntry.includes('(K)') ? 'Ketua Guru Penasihat' : 'Guru Penasihat',
      });
    }
  }

  const wg = liveWardenGroups.find((g) => isSame(g.warden1) || isSame(g.warden2));
  const wardenGroup = wg ? `Kumpulan ${wg.kumpulan}` : null;

  const mingguBertugas = liveGuruBertugas.filter(
    (w) => !w.isHoliday && w.guruBertugas.some(isSame)
  ).map((w) => w.minggu);

  return {
    pentadbiran,
    kurikulum,
    hem,
    kokurikulum,
    guruKelas,
    panitia,
    sistemRumah,
    unitKokurikulum,
    wardenGroup,
    mingguBertugas,
  };
}

export function findTeacherTimetableBil(
  staffName: string,
  timetableData: JadualIndukDataByDay
): number | null {
  const normTarget = normalizeName(staffName);
  if (!normTarget || normTarget.length < 4) return null;

  const baseRows = timetableData.ahad ?? [];
  const indexed = baseRows.map((row) => {
    const norm = normalizeName(row.nama);
    const tokens = norm.split(' ').filter((t) => t.length >= 2);
    return { bil: row.bil, norm, tokens };
  });

  // Exact match
  for (const entry of indexed) {
    if (entry.norm === normTarget) return entry.bil;
  }

  // Containment match
  for (const entry of indexed) {
    if (normTarget.includes(entry.norm) || entry.norm.includes(normTarget)) {
      return entry.bil;
    }
  }

  // Token overlap match
  const targetTokens = normTarget.split(' ').filter((t) => t.length >= 3);
  if (targetTokens.length >= 2) {
    let bestBil: number | null = null;
    let bestScore = 0;
    for (const entry of indexed) {
      const matches = targetTokens.filter((qt) => entry.tokens.includes(qt)).length;
      if (matches >= 2) {
        const minLen = Math.min(targetTokens.length, entry.tokens.length);
        const score = matches / Math.max(targetTokens.length, entry.tokens.length);
        if (score > bestScore && matches / minLen >= 0.65) {
          bestScore = score;
          bestBil = entry.bil;
        }
      }
    }
    if (bestBil !== null) return bestBil;
  }

  return null;
}

export { ALL_STAFF };
