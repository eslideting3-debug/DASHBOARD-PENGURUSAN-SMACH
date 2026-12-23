import { useEffect, useState } from 'react';
import { BukuPengurusanModal } from './components/BukuPengurusanModal';
import { CanvaReferenceModal } from './components/CanvaReferenceModal';
import { CentralDataHubView } from './components/CentralDataHubView';
import { GlobalSearchModal } from './components/GlobalSearchModal';
import { HemSection } from './components/HemSection';
import { KokurikulumSection } from './components/KokurikulumSection';
import { KurikulumSection } from './components/KurikulumSection';
import { OverviewSection } from './components/OverviewSection';
import { PautanPentingSection } from './components/PautanPentingSection';
import { PentadbiranSection } from './components/PentadbiranSection';
import { PILLAR_NAV, Sidebar } from './components/Sidebar';
import { StaffDetailModal } from './components/StaffDetailModal';
import { TopBar } from './components/TopBar';
import { MainPillar, StaffMember } from './data/types';
import {
  CANVA_REF_UPDATED_EVENT,
  loadCanvaRefConfig,
  triggerCanvaSync,
} from './utils/canvaReferenceStore';
import {
  COMMITTEE_SYNC_EVENT,
  loadCommitteeSyncConfig,
  loadCommitteeSyncState,
  syncCommitteesFromLinkedFile,
} from './utils/committeeFileSync';
import {
  TAKWIM_SYNC_EVENT,
  loadTakwimSyncConfig,
  loadTakwimSyncState,
  syncTakwimFromLinkedFile,
} from './utils/takwimFileSync';
import {
  HUB_UPDATED_EVENT,
  loadCentralHubConfig,
  pushSliceToCentralHub,
  syncFromCentralDataHub,
} from './utils/centralDataHub';

const DEFAULT_SUB_TAB: Record<MainPillar, string> = {
  utama: 'ringkasan',
  'data-hub': 'analitik',
  pentadbiran: 'jawatankuasa',
  kurikulum: 'penjaminan-mutu',
  hem: 'jawatankuasa',
  kokurikulum: 'jawatankuasa',
  pautan: 'semua',
};

const SUB_TAB_LABELS: Record<string, string> = {
  ringkasan: 'Paparan Utama',
  analitik: 'Analitik & Rekod Berpusat',
  canva: 'Rujukan Canva 2027 (Live Sync)',
  hantar: 'Hantar Rekod ke Data Hub',
  konfigurasi: 'Konfigurasi & Skrip Apps Script',
  exco: 'EXCO, Perutusan & Makluman',
  identiti: 'Identiti, Visi & Lagu',
  direktori: 'Direktori Guru & AKP',
  takwim: 'Takwim 2027',
  lokasi: 'Lokasi & Peta Sekolah',
  fokus: 'Fokus 2027',
  jawatankuasa: 'Jawatankuasa',
  profesionalisme: 'Profesionalisme Guru',
  bertugas: 'Guru Bertugas Mingguan',
  pelan: 'Pelan Susunan Kelas',
  emis: 'Jawatankuasa Fizikal Sekolah · Maklumat EMIS',
  'takwim-sistem': 'Takwim Pengisian Sistem (SPPB · SK@S · e-Operasi · HRMIS · PBPPP · SPLKPM · SGMy)',
  'penjaminan-mutu': 'Dashboard Penjaminan Mutu PBS (Instrumen KPM V3)',
  pentaksiran: 'Unit Pentaksiran & Peperiksaan · Dashboard Infografik',
  'infografik-peperiksaan': 'Unit Pentaksiran & Peperiksaan · Dashboard Infografik (T1–T5)',
  'carian-murid': 'Unit Pentaksiran & Peperiksaan · Carian Murid Individu',
  'profil-murid-rendah': 'Unit Pentaksiran & Peperiksaan · Profil Murid Berprestasi Rendah 2026',
  'track-record-t4': 'Unit Pentaksiran & Peperiksaan · Track Record Tingkatan 4',
  'pbs-pbd': 'Jawatankuasa PBS / PBD · SEGAK & Psikometrik',
  'pbs-segak': 'Jawatankuasa PBS / PBD · SEGAK (MOEIS)',
  'pbs-psikometrik': 'Jawatankuasa PBS / PBD · Psikometrik (MOEIS)',
  'analisis-peperiksaan': 'Unit Pentaksiran & Peperiksaan · Analisis Peperiksaan',
  panitia: 'Panitia 4 Bidang',
  'pcg-panitia': 'Panitia · PCG Panitia (Bil. 1–30)',
  'fail-panitia': 'Jawatankuasa Pengurusan Panitia · Fail Panitia',
  'jadual-waktu': 'Unit Jadual Waktu · Dashboard Jadual Induk',
  'jadual-induk': 'Unit Jadual Waktu · Dashboard Jadual Induk',
  'jadual-winjaws': 'Unit Jadual Waktu · Portal Winjaws 5',
  'guru-kelas': 'Guru Kelas 2027',
  rumah: 'Sistem Rumah 2027',
  warden: 'Jadual Warden 2027',
  enrolmen: 'Enrolmen Murid',
  unit: 'Unit Kokurikulum (41 Unit)',
  perjumpaan: 'Perjumpaan Rabu',
  semua: 'Semua Portal & Aplikasi',
  teras: 'Aplikasi Teras (idMe · HRMIS · SPADS)',
  kpm: 'Sistem KPM & Kerajaan',
  smach: 'Aplikasi SMACH & Menu SPADS',
};

export default function App() {
  const [activePillar, setActivePillar] = useState<MainPillar>('utama');
  const [subTabs, setSubTabs] = useState<Record<MainPillar, string>>(DEFAULT_SUB_TAB);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [bookOpen, setBookOpen] = useState(false);
  const [canvaOpen, setCanvaOpen] = useState(false);
  const [selectedStaff, setSelectedStaff] = useState<StaffMember | null>(null);
  const [mapsQuotaExceeded, setMapsQuotaExceeded] = useState(false);

  useEffect(() => {
    const onQuotaExceeded = () => setMapsQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', onQuotaExceeded);
    return () => window.removeEventListener('gmp-quota-exceeded', onQuotaExceeded);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Continuous auto-sync for SMACH Central Data Hub + Canva Reference + Linked Committee & Takwim Source Files
  useEffect(() => {
    let hubIntervalId: number | null = null;
    let canvaIntervalId: number | null = null;
    let committeeIntervalId: number | null = null;
    let takwimIntervalId: number | null = null;
    let lastFocusSyncAt = Date.now();

    const scheduleHubSync = () => {
      if (hubIntervalId !== null) {
        window.clearInterval(hubIntervalId);
        hubIntervalId = null;
      }
      const cfg = loadCentralHubConfig();
      if (cfg.autoSyncEnabled && cfg.syncIntervalMinutes > 0) {
        hubIntervalId = window.setInterval(
          () => {
            void syncFromCentralDataHub();
          },
          cfg.syncIntervalMinutes * 60 * 1000
        );
      }
    };

    const scheduleCanvaSync = () => {
      if (canvaIntervalId !== null) {
        window.clearInterval(canvaIntervalId);
        canvaIntervalId = null;
      }
      const cfg = loadCanvaRefConfig();
      if (cfg.autoSyncEnabled && cfg.syncIntervalMinutes > 0) {
        canvaIntervalId = window.setInterval(
          () => {
            triggerCanvaSync('auto');
          },
          cfg.syncIntervalMinutes * 60 * 1000
        );
      }
    };

    const scheduleCommitteeSync = () => {
      if (committeeIntervalId !== null) {
        window.clearInterval(committeeIntervalId);
        committeeIntervalId = null;
      }
      const cfg = loadCommitteeSyncConfig();
      if (cfg.autoSyncEnabled && cfg.syncIntervalMinutes > 0) {
        committeeIntervalId = window.setInterval(
          () => {
            void syncCommitteesFromLinkedFile();
          },
          cfg.syncIntervalMinutes * 60 * 1000
        );
      }
    };

    const scheduleTakwimSync = () => {
      if (takwimIntervalId !== null) {
        window.clearInterval(takwimIntervalId);
        takwimIntervalId = null;
      }
      const cfg = loadTakwimSyncConfig();
      if (cfg.autoSyncEnabled && cfg.syncIntervalMinutes > 0) {
        takwimIntervalId = window.setInterval(
          () => {
            void syncTakwimFromLinkedFile();
          },
          cfg.syncIntervalMinutes * 60 * 1000
        );
      }
    };

    const runReturnSync = (reason: 'focus' | 'online') => {
      const now = Date.now();
      if (reason === 'focus' && now - lastFocusSyncAt < 30_000) return;
      lastFocusSyncAt = now;

      const hubCfg = loadCentralHubConfig();
      if (hubCfg.autoSyncEnabled) {
        void syncFromCentralDataHub();
      }
      const canvaCfg = loadCanvaRefConfig();
      if (canvaCfg.autoSyncEnabled) {
        triggerCanvaSync(reason);
      }
      const committeeCfg = loadCommitteeSyncConfig();
      if (committeeCfg.autoSyncEnabled) {
        void syncCommitteesFromLinkedFile();
      }
      const takwimCfg = loadTakwimSyncConfig();
      if (takwimCfg.autoSyncEnabled) {
        void syncTakwimFromLinkedFile();
      }
    };

    const initialHubCfg = loadCentralHubConfig();
    if (initialHubCfg.autoSyncEnabled) {
      void syncFromCentralDataHub();
    }
    const initialCanvaCfg = loadCanvaRefConfig();
    if (initialCanvaCfg.autoSyncEnabled) {
      triggerCanvaSync('startup');
    }
    const initialCommitteeCfg = loadCommitteeSyncConfig();
    const initialCommitteeState = loadCommitteeSyncState();
    if (initialCommitteeCfg.autoSyncEnabled) {
      // Force apply on first run after linking the new file so stale browser caches refresh immediately
      void syncCommitteesFromLinkedFile({ forceApply: !initialCommitteeState.contentHash });
    }
    const initialTakwimCfg = loadTakwimSyncConfig();
    const initialTakwimState = loadTakwimSyncState();
    if (initialTakwimCfg.autoSyncEnabled) {
      void syncTakwimFromLinkedFile({ forceApply: !initialTakwimState.contentHash });
    }
    scheduleHubSync();
    scheduleCanvaSync();
    scheduleCommitteeSync();
    scheduleTakwimSync();

    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        runReturnSync('focus');
      }
    };
    const onWindowFocus = () => runReturnSync('focus');
    const onOnline = () => runReturnSync('online');

    const onPushRequest = (e: Event) => {
      const detail = (e as CustomEvent<{ key?: string; value?: unknown }>).detail;
      if (detail?.key) {
        void pushSliceToCentralHub(detail.key, detail.value);
      }
    };

    window.addEventListener(HUB_UPDATED_EVENT, scheduleHubSync);
    window.addEventListener(CANVA_REF_UPDATED_EVENT, scheduleCanvaSync);
    window.addEventListener(COMMITTEE_SYNC_EVENT, scheduleCommitteeSync);
    window.addEventListener(TAKWIM_SYNC_EVENT, scheduleTakwimSync);
    document.addEventListener('visibilitychange', onVisibilityChange);
    window.addEventListener('focus', onWindowFocus);
    window.addEventListener('online', onOnline);
    window.addEventListener('smach-editable-slice-push-request', onPushRequest);
    return () => {
      if (hubIntervalId !== null) window.clearInterval(hubIntervalId);
      if (canvaIntervalId !== null) window.clearInterval(canvaIntervalId);
      if (committeeIntervalId !== null) window.clearInterval(committeeIntervalId);
      if (takwimIntervalId !== null) window.clearInterval(takwimIntervalId);
      window.removeEventListener(HUB_UPDATED_EVENT, scheduleHubSync);
      window.removeEventListener(CANVA_REF_UPDATED_EVENT, scheduleCanvaSync);
      window.removeEventListener(COMMITTEE_SYNC_EVENT, scheduleCommitteeSync);
      window.removeEventListener(TAKWIM_SYNC_EVENT, scheduleTakwimSync);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('focus', onWindowFocus);
      window.removeEventListener('online', onOnline);
      window.removeEventListener('smach-editable-slice-push-request', onPushRequest);
    };
  }, []);

  const handleNavigate = (pillar: MainPillar, subTab?: string) => {
    setActivePillar(pillar);
    if (subTab) {
      setSubTabs((prev) => ({ ...prev, [pillar]: subTab }));
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleChangeSubTab = (pillar: MainPillar, tab: string) => {
    setSubTabs((prev) => ({ ...prev, [pillar]: tab }));
  };

  const currentNav = PILLAR_NAV.find((p) => p.id === activePillar) ?? PILLAR_NAV[0];
  const activeSubTab = subTabs[activePillar];
  const activeSubTabTitle = SUB_TAB_LABELS[activeSubTab] ?? activeSubTab;

  return (
    <div className="flex min-h-screen flex-col bg-[#F8FAFC] text-slate-900">
      {mapsQuotaExceeded && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}

      <div className="flex min-h-0 flex-1">
        <Sidebar
          activePillar={activePillar}
          onSelectPillar={(p) => handleNavigate(p, p === 'utama' ? 'ringkasan' : undefined)}
          mobileOpen={mobileMenuOpen}
          onCloseMobile={() => setMobileMenuOpen(false)}
          onOpenBook={() => setBookOpen(true)}
          onOpenCanva={() => setCanvaOpen(true)}
        />

        <div className="flex min-w-0 flex-1 flex-col">
          <TopBar
            pillarTitle={
              currentNav.number ? `${currentNav.number}. ${currentNav.label}` : currentNav.label
            }
            subTabTitle={activeSubTabTitle}
            onOpenMobileMenu={() => setMobileMenuOpen(true)}
            onOpenSearch={() => setSearchOpen(true)}
            onOpenBook={() => setBookOpen(true)}
          />

        <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-6 sm:px-6 lg:px-8">
          {activePillar === 'utama' && (
            <OverviewSection
              activeSubTab={activeSubTab}
              onChangeSubTab={(tab) => handleChangeSubTab('utama', tab)}
              onNavigatePillar={handleNavigate}
              onSelectStaff={setSelectedStaff}
            />
          )}

          {activePillar === 'data-hub' && (
            <CentralDataHubView
              activeSubTab={activeSubTab}
              onChangeSubTab={(tab) => handleChangeSubTab('data-hub', tab)}
            />
          )}

          {activePillar === 'pentadbiran' && (
            <PentadbiranSection
              activeSubTab={activeSubTab}
              onChangeSubTab={(tab) => handleChangeSubTab('pentadbiran', tab)}
              onSelectStaff={setSelectedStaff}
            />
          )}

          {activePillar === 'kurikulum' && (
            <KurikulumSection
              activeSubTab={activeSubTab}
              onChangeSubTab={(tab) => handleChangeSubTab('kurikulum', tab)}
              onSelectStaff={setSelectedStaff}
            />
          )}

          {activePillar === 'hem' && (
            <HemSection
              activeSubTab={activeSubTab}
              onChangeSubTab={(tab) => handleChangeSubTab('hem', tab)}
              onSelectStaff={setSelectedStaff}
            />
          )}

          {activePillar === 'kokurikulum' && (
            <KokurikulumSection
              activeSubTab={activeSubTab}
              onChangeSubTab={(tab) => handleChangeSubTab('kokurikulum', tab)}
              onSelectStaff={setSelectedStaff}
            />
          )}

          {activePillar === 'pautan' && (
            <PautanPentingSection
              activeSubTab={activeSubTab}
              onChangeSubTab={(tab) => handleChangeSubTab('pautan', tab)}
            />
          )}
          </main>
        </div>
      </div>

      <StaffDetailModal staff={selectedStaff} onClose={() => setSelectedStaff(null)} />
      <GlobalSearchModal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        onSelectStaff={setSelectedStaff}
        onNavigate={handleNavigate}
      />
      <BukuPengurusanModal
        open={bookOpen}
        onClose={() => setBookOpen(false)}
        onOpenCanva={() => setCanvaOpen(true)}
      />
      <CanvaReferenceModal open={canvaOpen} onClose={() => setCanvaOpen(false)} />
    </div>
  );
}
