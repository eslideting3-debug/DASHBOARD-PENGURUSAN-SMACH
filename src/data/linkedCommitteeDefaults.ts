// Baseline data extracted & verified from Buku Pengurusan SMACH 2027 (PDF Rasmi, 86 halaman)
import type { CoCurricularUnit, Committee, KokurikulumMeeting } from "./types";

export const LINKED_COMMITTEE_BASELINE_HASH = "buku_2027_pdf_061dfcd7_v1";

export const LINKED_PENTADBIRAN_COMMITTEES: Committee[] = [
  {
    "id": "exco",
    "number": "1",
    "title": "Majlis Pengurusan Tertinggi Sekolah (EXCO)",
    "pillar": "pentadbiran",
    "roles": [
      {
        "role": "Pengerusi",
        "members": [
          "Pengetua (En. Muhamaad Asrul Afendi Abdullah)"
        ]
      },
      {
        "role": "Timb. Pengerusi",
        "members": [
          "Guru Penolong Kanan Pentadbiran (En. Ahmad Sahli Mohd Hasan)"
        ]
      },
      {
        "role": "Naib Pengerusi I",
        "members": [
          "Guru Penolong Kanan HEM (Pn. Bibi Masnizam Yusoff)"
        ]
      },
      {
        "role": "Naib Pengerusi II",
        "members": [
          "Guru Penolong Kanan Kokurikulum (Tn. Hj. Ahmad Shahru Mohd Nor)"
        ]
      },
      {
        "role": "Setiausaha",
        "members": [
          "GKMP Bahasa"
        ]
      },
      {
        "role": "Pen. Setiausaha",
        "members": [
          "GKMP Kemanusiaan"
        ]
      },
      {
        "role": "Bendahari",
        "members": [
          "GKMP Teknik & Vokasional"
        ]
      },
      {
        "role": "Ahli Jawatankuasa",
        "members": [
          "GKMP Sains & Matematik"
        ]
      }
    ],
    "bidangTugas": [
      "Menjadi badan tertinggi sekolah yang memainkan peranan sebagai tempat rujukan.",
      "Merancang pembangunan fizikal sekolah termasuk bangunan, asrama, dewan, bilik rehat, surau serta kawasan sekolah.",
      "Merancang kecemerlangan akademik dan pembangunan sahsiah.",
      "Melaksanakan tindakan segera ke atas sesuatu masalah semasa yang timbul meliputi akademik, kokurikulum, sahsiah dan lain-lain.",
      "Menyelaras segala program yang dirancang.",
      "Merancang takwim sekolah.",
      "Memastikan pelaksanaan segala program yang dirancang mengikut jadual.",
      "Bertindak sebagai jawatankuasa penilai pencapaian akademik dalam semua peperiksaan dan penilaian."
    ]
  },
  {
    "id": "majlis-pentadbiran",
    "number": "2",
    "title": "Majlis Pengurusan dan Pentadbiran Sekolah",
    "pillar": "pentadbiran",
    "roles": [
      {
        "role": "Pengerusi",
        "members": [
          "Pengetua"
        ]
      },
      {
        "role": "Timb. Pengerusi",
        "members": [
          "Guru Penolong Kanan Pentadbiran"
        ]
      },
      {
        "role": "Naib Pengerusi I",
        "members": [
          "Guru Penolong Kanan HEM"
        ]
      },
      {
        "role": "Naib Pengerusi II",
        "members": [
          "Guru Penolong Kanan Kokurikulum"
        ]
      },
      {
        "role": "Setiausaha",
        "members": [
          "Pn. Noor Azira Abdullah"
        ]
      },
      {
        "role": "Pen. Setiausaha",
        "members": [
          "En. Mohd Zuki Mat Zin"
        ]
      },
      {
        "role": "Ahli Jawatankuasa",
        "members": [
          "GKMP Sains & Matematik",
          "GKMP Bahasa",
          "GKMP Teknik & Vokasional",
          "GKMP Kemanusiaan",
          "En. Azizan Hussain (Penyelaras T1)",
          "Pn. Noor Suzieana Abdul Halim (KPT/Kewangan/Prestasi & Tatatertib/Pengurusan Sumber Manusia)",
          "Tn. Hj. Azman Ishak (Guru ICT)",
          "Pn. Ani Hayati Abu Bakar (Guru Sk@s/nostalgia)",
          "Pn. Fadhilah Mohd Ariff (Pengurusan Maklumat Sekolah)",
          "En. Mohd Nor Afizi Mohamad (SU Konvokesyen)",
          "Pn. Siti Hajar (SU LDP)",
          "Tn. Hj. Nur Hidayat Shafia (SU Kelab SMACH)",
          "Cik Nurul Najwa Abdullah Sani (SU Buku Pengurusan Sekolah)",
          "Pn. Robiatul Adawiah Ripin (Guru Pusat Sumber)",
          "Pn. Nor Azean Aziz (SU STEM)",
          "En. Muhammad Fazli Mat Zin (SU Dokumentasi/Siar Raya)",
          "En. Mohd Ismadi Ismail (SU DLP)",
          "Pn. Fatin Amira Awang (SU PKLSMB)",
          "Cik Nurulhasanah Abdul Rahman (PISA)",
          "En. Mohd Zuki Mat Zain (SU Kajian Tindakan & Inovasi)",
          "Pn. Nur Afifah (Guru Aset)",
          "Pn. Siti Nurashiken Muhammad (Dokumentasi/Siar Raya)",
          "Pn. Nor Roziati Mohammad (SU Bilik-Bilik Khas)",
          "En. Md. Radzi Abdullah (SU PIBG)",
          "En. Syamzulani Mat Jusoh (SU Masjid Ibadurrahman)",
          "En. Saimizi Othman (SU Pengurusan Bencana Sekolah)",
          "Pn. Wan Nasihah Wan Ahmad (Kurikulum/ Kecemerlangan Sekolah)"
        ]
      }
    ],
    "bidangTugas": [
      "Bertanggungjawab untuk memastikan semua visi dan misi sekolah tercapai.",
      "Menjalankan tugas berasaskan peruntukan, undang-undang, peraturan pelajaran, Arahan Perbendaharaan, Perintah Am dan Surat Perkeliling Am/Khusus yang berkaitan.",
      "Bertindak berasaskan peraturan-peraturan yang diluluskan oleh jawatankuasa dengan tidak melampaui kuasa-kuasa yang diperuntukkan.",
      "Memastikan semua perancangan sekolah dilaksanakan.",
      "Bermesyuarat sekurang-kurangnya 4 kali setahun"
    ]
  },
  {
    "id": "perancang-sekolah",
    "number": "3",
    "title": "Jawatankuasa Perancang Sekolah",
    "pillar": "pentadbiran",
    "roles": [
      {
        "role": "Pengerusi",
        "members": [
          "Pengetua"
        ]
      },
      {
        "role": "Timb. Pengerusi",
        "members": [
          "Guru Penolong Kanan Pentadbiran"
        ]
      },
      {
        "role": "Naib Pengerusi I",
        "members": [
          "Guru Penolong Kanan HEM"
        ]
      },
      {
        "role": "Naib Pengerusi II",
        "members": [
          "Guru Penolong Kanan Kokurikulum"
        ]
      },
      {
        "role": "Setiausaha",
        "members": [
          "GKMP Bahasa"
        ]
      },
      {
        "role": "Pen. Setiausaha",
        "members": [
          "GKMP Sains & Matematik"
        ]
      },
      {
        "role": "Ahli Jawatankuasa",
        "members": [
          "Semua GKMP",
          "En. Azizan Hussain (Penyelaras T1)",
          "Pn. Shafika Ameera Salleh (SU Kurikulum)",
          "Pn. Nor Sahaini Mustafa (SU HEM)",
          "Pn. Siti Nurashiken Muhammad (SU Kokurikulum)",
          "En. Ahmad Ashadi bin Abdullah (SU Kecemerlangan SPM)",
          "Pn. Wan Nasihah Wan Ahmad (SU PBS)",
          "Pn. Khadijah Che Mat @ Che Mohamed (SU Pencerapan Guru)",
          "Pn. Norazwar Zahari (SU ISPPK - KBAT)",
          "En. Saimizi Othman (SU Sukan)",
          "Pn. Siti Nurashiken Muhammad (SU TVPSS)",
          "Pn. Ani Hayati Abu Bakar (SU SK@S)",
          "Pn. Fadhilah Mohd Ariff (Guru Data/ Guru BKP)",
          "Tn. Hj. Azman Ishak (Guru ICT)",
          "Pn. Robiatul Adawiah Ripin (Guru PSS)",
          "Pn. Nor Azean Aziz (SU STEM)",
          "En. Muhammad Fazli Mat Zin (Guru PST/Dokumentasi)",
          "En. Mohd Ismadi Ismail (Guru Pengawas/DLP)",
          "Pn. Fatin Amira Awang (SU Pendaftaran & Orientasi/ PAJSK/ Guru PKLSMB/Kecemerlangan T1)",
          "Pn. Nur Afifah Suhaimi (Pegawai Aset/Kecemerlangan T4)",
          "Pn. Siti Hajar (SU LDP/Kecemerlangan T3)",
          "En. Mohd Faisal Abdullah (Guru Jadual Waktu)",
          "Cik Nurulhasanah Abdul Rahman (SUP/ SU SPM)",
          "Pn. Rohairani Hasan (SUP Dalaman T1-T4/)",
          "Pn. Maslizaini Mohamad Zainudin (SU Disiplin)",
          "Pn. Wan Salawani Wan Sabri (Guru Pengawas Asrama/SU Warden)",
          "Pn. Siti Sarah Mohamed Ariffin (Kecemerlangan T2)",
          "Pn. Asiah Mohammad (SU HIP)",
          "Pn. Raja Nurul Syazwani Raja Ahmed (SU Sistem Rumah)",
          "Pn. Hjh. Norazila Saat (SU Kantin)",
          "En. Saimizi Othman (SU Pengurusan Bencana Sekolah/ Sukan)",
          "Pn. Noor Suzieana Abdul Halim (KPT)",
          "Semua Ketua Panitia"
        ]
      }
    ],
    "bidangTugas": [
      "Memberi taklimat Perancangan Strategik Sekolah kepada JK Kerja dan agihan tugas kepada guru-guru JK Pelaksana.",
      "Menyediakan laporan profil sekolah.",
      "Menentukan halatuju sekolah melalui pembentukan visi dan misi.",
      "Membuat analisis persekitaran organisasi menggunakan management tools yang sesuai dan menyaring hasil analisis.",
      "Mengenal pasti dan memilih isu-isu strategic, membentuk matlamat strategik, membina objektif dan KPI serta menetapkan sasaran.",
      "Membina strategi utama serta membuat penilaian ke atas strategi, membina pelan taktikal dan membina pelan operasi.",
      "Melaksanakan strategi mengikut keutamaan, melaksanakan pelan taktikal dan pelan operasi mengikut jadual yang telah ditetapkan.",
      "Memberi maklum balas kemajuan berasaskan kepada KPI dan sasaran.",
      "Membuat penilaian prestasi hasil pelaksanaan strategik dan melaksanakan penambahbaikan kepada proses dan output."
    ]
  },
  {
    "id": "pentadbiran-4-majlis-guru-cemerlang",
    "number": "4",
    "title": "Majlis Guru Cemerlang",
    "pillar": "pentadbiran",
    "roles": [
      {
        "role": "Pengerusi",
        "members": [
          "Pengetua"
        ]
      },
      {
        "role": "Timb. Pengerusi",
        "members": [
          "Guru Penolong Kanan Pentadbiran"
        ]
      },
      {
        "role": "Naib Pengerusi I",
        "members": [
          "Guru Penolong Kanan HEM"
        ]
      },
      {
        "role": "Naib Pengerusi II",
        "members": [
          "Guru Penolong Kanan Kokurikulum"
        ]
      },
      {
        "role": "Setiausaha",
        "members": [
          "En. Ahmad Ashadi Abdullah"
        ]
      },
      {
        "role": "Pen. Setiausaha",
        "members": [
          "Pn. Shafika Ameera Salleh"
        ]
      },
      {
        "role": "Ahli Jawatankuasa",
        "members": [
          "En. Mohd Faisal Abdullah",
          "En. Mohd Zuki Mat Zain"
        ]
      }
    ],
    "bidangTugas": [
      "Menyelaras program perkongsian ilmu, kepakaran dan amalan terbaik dalam kalangan guru bagi meningkatkan profesionalisme keguruan.",
      "Membimbing dan membantu guru meningkatkan kualiti pengajaran dan pembelajaran (PdP) melalui perkongsian pedagogi, inovasi dan PLC.",
      "Merancang dan melaksanakan aktiviti pembangunan profesionalisme guru serta melaksanakan tugas lain yang diarahkan oleh Pengetua."
    ]
  },
  {
    "id": "kewangan",
    "number": "5",
    "title": "Jawatankuasa Kewangan Sekolah",
    "pillar": "pentadbiran",
    "roles": [
      {
        "role": "Pengerusi",
        "members": [
          "Pengetua"
        ]
      },
      {
        "role": "Timb. Pengerusi",
        "members": [
          "Guru Penolong Kanan Pentadbiran"
        ]
      },
      {
        "role": "Naib Pengerusi I",
        "members": [
          "Guru Penolong Kanan HEM"
        ]
      },
      {
        "role": "Naib Pengerusi II",
        "members": [
          "Guru Penolong Kanan Kokurikulum"
        ]
      },
      {
        "role": "Setiausaha",
        "members": [
          "Pn. Noor Suzieana Abdul Halim (KPT)"
        ]
      },
      {
        "role": "Pen. Setiausaha",
        "members": [
          "Pn. Asma Laili Ahmad"
        ]
      },
      {
        "role": "Ahli Jawatankuasa",
        "members": [
          "Semua GKMP",
          "Pn. Shafika Ameera Salleh (SU Kurikulum)",
          "Pn. Nor Sahaini Mustafa (SU HEM)",
          "Pn. Siti Nurashiken Muhammad (SU Kokurikulum)",
          "Pn. Robiatul Adawiah bt Ripin (Guru PSS)",
          "En. Saimizi Othman (SU Sukan)",
          "Pn. Siti Zaharah Senik (Guru Kaunseling)",
          "Semua Ketua Panitia",
          "Pn. Nooraini Che Hassan (Pembantu Tadbir)",
          "Pn. Nur Azira Fauzi (Pembantu Tadbir)"
        ]
      },
      {
        "role": "Juruaudit dalam",
        "members": [
          "Pn. Nor Azean Aziz",
          "Pn. Fatin Amira Awang"
        ]
      }
    ],
    "bidangTugas": [
      "Melaksanakan pengurusan kewangan berdasarkan pekeliling/ surat pekeliling yang berkaitan dengan pengurusan kewangan dan perakaunan sekolah yang diedarkan dari semasa ke semasa.",
      "Mengeluarkan surat kuasa memungut yuran kepada Penolong Kanan, Penyelia Petang, Penyelaras Tingkatan, Guru Tingkatan dan Kerani.",
      "Memesan dan mendaftar buku resit untuk tujuan pungutan serta mengagihkan buku resit kepada guru tingkatan dan penyelaras tingkatan.",
      "Memastikan semua terimaan telah dimasukkan ke dalam bank.",
      "Memastikan semua pembelian/ pembayaran di buat ikut peraturan kewangan (pesanan tempahan, invois, bil, baucer dan cek).",
      "Menyediakan Buku Tunai Akaun Kerajaan/ SUWA/ Asrama dan Buku Tunai Panjar Wang Runcit.",
      "Menyemak dan menandatangani penyata kewangan dalam Buku Tunai Akaun. Kerajaan/ SUWA/ Asrama/Panjar Wang Runcit.",
      "Meneliti dan mengambil tindakan susulan terhadap Laporan Audit.",
      "Mengadakan mesyuarat tiap-tiap bulan atau sekurang-kurangnya dua bulan sekali."
    ]
  },
  {
    "id": "skas",
    "number": "6",
    "title": "Jawatankuasa Standard Kualiti Pendidikan Malaysia Kualiti@sekolah (SKPM Kualiti@sekolah) SK@S",
    "pillar": "pentadbiran",
    "roles": [
      {
        "role": "Pengerusi",
        "members": [
          "Pengetua"
        ]
      },
      {
        "role": "Timb. Pengerusi",
        "members": [
          "Guru Penolong Kanan Pentadbiran"
        ]
      },
      {
        "role": "Naib Pengerusi I",
        "members": [
          "Guru Penolong Kanan HEM"
        ]
      },
      {
        "role": "Naib Pengerusi II",
        "members": [
          "Guru Penolong Kanan Kokurikulum"
        ]
      },
      {
        "role": "Setiausaha",
        "members": [
          "Pn. Ani Hayati Abu Bakar"
        ]
      },
      {
        "role": "Pen. Setiausaha",
        "members": [
          "Pn. Khadijah Che Mat @ Che Mohamed (Pencerapan)"
        ]
      },
      {
        "role": "Ahli Jawatankuasa",
        "members": [
          "GKMP BAHASA (Penyelaras Standard 1)",
          "GKMP TEKNIK & VOKASIONAL (Penyelaras Standard 2)",
          "GKMP SAINS & MATEMATIK (Penyelaras Standard 3.1)",
          "GKMP KEMANUSIAAN (Penyelaras Standard 4)",
          "SU KURIKULUM (Penyelaras Standard 3.1)",
          "SU KOKURIKULUM (Penyelaras Standard 3.2)",
          "SU HEM (Penyelaras Standard 3.3)",
          "Pn. Maslizaini Mohd Zainudin (Dokumentasi)"
        ]
      }
    ],
    "bidangTugas": [
      "Merancang dan menilai program.",
      "Membuat postmortem program yang dijalankan.",
      "Membuat analisis, pengukuhan dan penambahbaikan program.",
      "Mengenal pasti halangan dan penyelesaian masalah.",
      "Membuat pemantauan.",
      "Membuat laporan bertulis.",
      "Menjalankan tugas yang diarahkan oleh Pengetua."
    ]
  },
  {
    "id": "data-sekolah",
    "number": "7",
    "title": "Jawatankuasa Pengurusan Maklumat (Data) Sekolah",
    "pillar": "pentadbiran",
    "roles": [
      {
        "role": "Pengerusi",
        "members": [
          "Pengetua"
        ]
      },
      {
        "role": "Timb. Pengerusi",
        "members": [
          "Guru Penolong Kanan Pentadbiran"
        ]
      },
      {
        "role": "Naib Pengerusi I",
        "members": [
          "Guru Penolong Kanan HEM"
        ]
      },
      {
        "role": "Naib Pengerusi II",
        "members": [
          "Guru Penolong Kanan Kokurikulum"
        ]
      },
      {
        "role": "Setiausaha",
        "members": [
          "Pn. Fadhilah Mohd Ariff (Guru Data)"
        ]
      },
      {
        "role": "Pen. Setiausaha",
        "members": [
          "Pn. Siti Sapur Mat Hassan (Pembantu Tadbir)"
        ]
      },
      {
        "role": "Ahli Jawatankuasa",
        "members": [
          "GPK PENTADBIRAN (Pentadbir HRMIS/ e-OPERASI)",
          "PN NUR AFIFAH SUHAIMI (Pegawai Aset)",
          "CIK NURULHASANAH ABDUL RAHMAN (SUP/ SU SPM/Pentadbir Info Murid)",
          "PN ROHAIRANI HASAN (SUP Dalaman)",
          "TN HJ NUR HIDAYAT SHAFIA (Pentadbir SEGAK/myERPKM)",
          "Pn. Maslizaini Mohamad Zainudin (SU Disiplin)",
          "Pn. Nor Azdilah Ramli (SU SPBT)",
          "PN SITI ZAHARAH SENIK (Guru UBK/ SePKM/ eProfile Murid)",
          "Pn. Fatin Amira Awang (SU PAJSK)",
          "PN ASIAH MOHAMAD (Guru Biasiswa & Bantuan Kewangan)",
          "Pn. Robiatul Adawiah bt Ripin (Guru PSS)",
          "TN HJ AZMAN ISHAK (Pentadbir mySPADS)",
          "CIK NUR AQILAH WILDANI SHAIDI (Pentadbir Didik Digital)",
          "PN NOR HIDAYAH IBRAHIM (Psikometrik)"
        ]
      }
    ],
    "bidangTugas": [
      "Mengumpul, memasukkan dan mengemas kini data.",
      "Memproses dan menghantar data.",
      "Menyemak dan menentukan kesahihan data.",
      "Membuat pemantauan dan menyediakan laporan.",
      "Menjalankan tugas yang diarahkan oleh Pengetua."
    ]
  },
  {
    "id": "pentadbiran-7-jawatankuasa-isppk",
    "number": "8",
    "title": "Jawatankuasa ISPPK",
    "pillar": "pentadbiran",
    "roles": [
      {
        "role": "Pengerusi",
        "members": [
          "Pengetua"
        ]
      },
      {
        "role": "Timb. Pengerusi",
        "members": [
          "Guru Penolong Kanan Pentadbiran"
        ]
      },
      {
        "role": "Naib Pengerusi I",
        "members": [
          "Guru Penolong Kanan HEM"
        ]
      },
      {
        "role": "Naib Pengerusi II",
        "members": [
          "Guru Penolong Kanan Kokurikulum"
        ]
      },
      {
        "role": "Penyelaras",
        "members": [
          "GKMP Teknik Vokasional"
        ]
      },
      {
        "role": "Setiausaha",
        "members": [
          "Pn. Norazwar Zahari"
        ]
      },
      {
        "role": "Pen. Setiausaha",
        "members": [
          "En. Muhammad Fazli Mat Zin"
        ]
      },
      {
        "role": "Ahli Jawatankuasa",
        "members": [
          "Semua GKMP",
          "SU Kurikulum",
          "SU HEM",
          "SU Kokurikulum",
          "En. Mohd Zuki Mat Zin (I-Think & Flipped Classroom)",
          "Semua Ketua Panitia"
        ]
      }
    ],
    "bidangTugas": [
      "Merancang dan menjalankan program peningkatan.",
      "Menilai dan merancang program penambahbaikan.",
      "Membuat pelaporan untuk tujuan pendokumentasian.",
      "Menetap dan menjalankan program khusus yang berjalan sepanjang tahun."
    ]
  },
  {
    "id": "pentadbiran-10-jawatankuasa-latihan-dalam-perkhidmatan-ldp",
    "number": "9",
    "title": "Jawatankuasa Latihan dalam Perkhidmatan (LDP)",
    "pillar": "pentadbiran",
    "roles": [
      {
        "role": "Pengerusi",
        "members": [
          "Pengetua"
        ]
      },
      {
        "role": "Timb. Pengerusi",
        "members": [
          "Guru Penolong Kanan Pentadbiran"
        ]
      },
      {
        "role": "Naib Pengerusi I",
        "members": [
          "Guru Penolong Kanan HEM"
        ]
      },
      {
        "role": "Naib Pengerusi II",
        "members": [
          "Guru Penolong Kanan Kokurikulum"
        ]
      },
      {
        "role": "Setiausaha",
        "members": [
          "Pn. Siti Hajar Shuhaimi"
        ]
      },
      {
        "role": "Ahli Jawatankuasa",
        "members": [
          "Cik Siti Norain Mohamad Azmi (SU PLC)",
          "Pn. Noor Suzieana Abdul Halim (KPT)"
        ]
      }
    ],
    "bidangTugas": [
      "Merancang dan melaksanakan program pembangunan staf.",
      "Memberi motivasi, bimbingan dan kaunseling.",
      "Meningkatkan kecekapan dalam mengurus sumber.",
      "Membuat penilaian program latihan dan menjalankan tindakan penambahbaikan.",
      "Menyediakan dokumentasi latihan dan pelaporan secara atas talian.",
      "Memberi latihan dan pendedahan kepada guru yang baharu dilantik, bertukar masuk, bertukar opsyen dan guru sandaran yang tanpa latihan (GSTL)."
    ]
  },
  {
    "id": "pentadbiran-11-jawatankuasa-tugas-tugas-khas",
    "number": "10",
    "title": "Jawatankuasa Tugas-Tugas Khas",
    "pillar": "pentadbiran",
    "roles": [
      {
        "role": "Pengerusi",
        "members": [
          "Pengetua"
        ]
      },
      {
        "role": "Timb. Pengerusi",
        "members": [
          "Guru Penolong Kanan Kokurikulum"
        ]
      },
      {
        "role": "Naib Pengerusi I",
        "members": [
          "Guru Penolong Kanan Pentadbiran"
        ]
      },
      {
        "role": "Naib Pengerusi II",
        "members": [
          "Guru Penolong Kanan HEM"
        ]
      },
      {
        "role": "Penyelaras",
        "members": [
          "GKMP Kemanusiaan"
        ]
      },
      {
        "role": "Majlis Konvokesyen · Setiausaha",
        "members": [
          "En. Mohd Nor Afizi Mohamed"
        ]
      },
      {
        "role": "Majlis Nostalgia · Setiausaha",
        "members": [
          "Pn. Ani Hayati Abu Bakar"
        ]
      },
      {
        "role": "Kecemerlangan Sekolah (MACe) · Setiausaha",
        "members": [
          "Pn. Shafika Ameera Salleh (SU Kurikulum)"
        ]
      },
      {
        "role": "Kecemerlangan Sekolah (MACe) · Pen. Setiausaha I",
        "members": [
          "Pn. Nor Sahaini Mustafa (SU HEM)"
        ]
      },
      {
        "role": "Kecemerlangan Sekolah (MACe) · Pen. Setiausaha II",
        "members": [
          "Pn. Siti Nurashiken Muhammad (SU Kokurikulum)"
        ]
      }
    ],
    "bidangTugas": [
      "Menyediakan senarai JK program.",
      "Merancang program selepas perbincangan dengan penguruan sekolah.",
      "Menyediakan kertas kerja untuk melicinkan perjalanan setiap JK.",
      "Mengurus mesyuarat untuk penyelarasan aktiviti.",
      "Mengumpul semua resit perbelanjaan untuk tuntutan berdasarkan peraturan kewangan semasa.",
      "Memastikan surat jemputan serta surat penghargaan dihantar oleh AJK terlibat.",
      "Memastikan semua perjalanan program ddokumenkan dan dihantar kepada JK dokumentasi untuk simpanan di Bilik Dokumentasi."
    ]
  },
  {
    "id": "buku-pengurusan",
    "number": "11",
    "title": "Jawatankuasa Buku Pengurusan Sekolah",
    "pillar": "pentadbiran",
    "roles": [
      {
        "role": "Pengerusi",
        "members": [
          "Pengetua"
        ]
      },
      {
        "role": "Timb. Pengerusi",
        "members": [
          "Guru Penolong Kanan Pentadbiran"
        ]
      },
      {
        "role": "Naib Pengerusi I",
        "members": [
          "Guru Penolong Kanan HEM"
        ]
      },
      {
        "role": "Naib Pengerusi II",
        "members": [
          "Guru Penolong Kanan Kokurikulum"
        ]
      },
      {
        "role": "Setiausaha",
        "members": [
          "Cik Nurul Najwa Abdullah Sani"
        ]
      },
      {
        "role": "Pen. Setiausaha",
        "members": [
          "Pn. Shafika Ameera Salleh"
        ]
      },
      {
        "role": "Ahli Jawatankuasa",
        "members": [
          "Semua GKMP",
          "En. Azizan Hussain (Penyelaras T1)",
          "Pn. Shafika Ameera Salleh (SU Kurikulum)",
          "Pn. Nor Sahaini Mustafa (SU HEM)",
          "Pn. Siti Nurashiken Muhammad (SU Kokurikulum)",
          "Pn. Noor Azira Abdullah (SU Pengurusan Pentadbiran)",
          "Pn. Noor Suzieana Abdul Halim (KPT)"
        ]
      }
    ],
    "bidangTugas": [
      "Merujuk dan menyemak buku pengurusan tahun sebelum untuk menetapkan jawatankuasa yang perlu dikekalkan atau ditambah.",
      "Menyediakan senarai kandungan buku pengurusan dan mendapat persetujuan Pengetua.",
      "Berbincang mengenai pembahagian tugas mengikut sektor (pentadbiran, kurikulum, HEM dan kokurikulum)",
      "Menyediakan layout.",
      "Menyediakan dummy dan menyerahkan kepada Pengetua untuk semakan dan pengesahan.",
      "Menghantar kepada syarikat pencetakan.",
      "Mengedarkan kepada semua guru dan staf."
    ]
  },
  {
    "id": "pentadbiran-14-jawatankuasa-pusat-sumber",
    "number": "12",
    "title": "Jawatankuasa Pusat Sumber Sekolah (PSS)",
    "pillar": "pentadbiran",
    "roles": [
      {
        "role": "Pengerusi",
        "members": [
          "Pengetua"
        ]
      },
      {
        "role": "Timb. Pengerusi",
        "members": [
          "Guru Penolong Kanan Pentadbiran"
        ]
      },
      {
        "role": "Naib Pengerusi I",
        "members": [
          "Guru Penolong Kanan HEM"
        ]
      },
      {
        "role": "Naib Pengerusi II",
        "members": [
          "Guru Penolong Kanan Kokurikulum"
        ]
      },
      {
        "role": "Setiausaha",
        "members": [
          "Pn. Robiatul Adawiah bt Ripin (GPM)"
        ]
      },
      {
        "role": "Pen. Setiausaha",
        "members": [
          "Cik Siti Norain Mohamad Azmi"
        ]
      },
      {
        "role": "Ahli Jawatankuasa",
        "members": [
          "Semua Ketua Panitia"
        ]
      },
      {
        "role": "Unit Foto dan Video",
        "members": [
          "En. Muhammad Fazli Mat Zin",
          "En. Mohd Faisal Abdullah",
          "En. Asmawi Muhamad",
          "Tn. Hj. Mhd Hulaimi Md Nawi"
        ]
      },
      {
        "role": "TVPSS",
        "members": [
          "Pn. Siti Nurashiken Muhammad"
        ]
      },
      {
        "role": "Unit Perkomputeran",
        "members": [
          "Tn. Hj. Azman Ishak",
          "Pn. Siti Rosyaza Mat Noor (Penolong Pegawai It)"
        ]
      },
      {
        "role": "NILAM",
        "members": [
          "Pn. Maslizaini Mohd Zainudin (BM)",
          "Pn. Siti Sarah Mohamed Ariffin (BI)"
        ]
      }
    ],
    "bidangTugas": [
      "Menyediakan satu polisi berdasarkan peruntukan tertentu untuk dilaksanakan oleh Penyelaras PSS",
      "Membincang dan menimbangkan untuk diluluskan: • Pelantikan Pengawas PSS • Anggaran Perbelanjaan PSS • Menyediakan jadual bertugas untuk Pengawas PSS • Pemberian penghargaan kepada Pengawas PSS • Tugas-tugas lain atas arahan pihak sekolah",
      "Mengadakan mesyuarat sekurang-kurangnya 4 kali setahun.",
      "Menyelaras penggunaan Pusat Sumber dan memastikan pengurusan maklumatnya kemaskini.",
      "Memastikan Pusat Sumber dimanfaatkan oleh murid."
    ]
  },
  {
    "id": "pentadbiran-15-jawatankuasa-pendigitalan-ict-hibrid",
    "number": "13",
    "title": "Jawatankuasa Pendigitalan / ICT/ Hibrid",
    "pillar": "pentadbiran",
    "roles": [
      {
        "role": "Pengerusi",
        "members": [
          "Pengetua"
        ]
      },
      {
        "role": "Timb. Pengerusi",
        "members": [
          "Guru Penolong Kanan Pentadbiran"
        ]
      },
      {
        "role": "Naib Pengerusi I",
        "members": [
          "Guru Penolong Kanan HEM"
        ]
      },
      {
        "role": "Naib Pengerusi II",
        "members": [
          "Guru Penolong Kanan Kokurikulum"
        ]
      },
      {
        "role": "Setiausaha",
        "members": [
          "Tn. Hj. Azman Ishak"
        ]
      },
      {
        "role": "Pen. Setiausaha",
        "members": [
          "Pn. Shafika Ameera binti Salleh"
        ]
      },
      {
        "role": "Juruteknik Komputer",
        "members": [
          "Pn. Siti Rosyaza Mat Noor (Penolong Pegawai It)"
        ]
      },
      {
        "role": "Ahli Jawatankuasa",
        "members": [
          "Semua GKMP",
          "Apple Teacher",
          "Microsoft Team Teacher"
        ]
      }
    ],
    "bidangTugas": [
      "Merancang program ICT sekolah.",
      "Melaksanakan program ICT sekolah.",
      "Mengenal pasti kerosakan dan keberkesanan sistem.",
      "Mengawal selia peralatan.",
      "Membuat pemantauan dan menyediakan laporan.",
      "Menjalankan tugas yang diarahkan oleh Pengetua."
    ]
  },
  {
    "id": "pentadbiran-16-jawatankuasa-stem-timms-pisa-pklsmb",
    "number": "14",
    "title": "Jawatankuasa STEM, TIMSS, PISA & PKLSMB",
    "pillar": "pentadbiran",
    "roles": [
      {
        "role": "Pengerusi",
        "members": [
          "Pengetua"
        ]
      },
      {
        "role": "Timb. Pengerusi",
        "members": [
          "Guru Penolong Kanan Pentadbiran"
        ]
      },
      {
        "role": "Naib Pengerusi I",
        "members": [
          "Guru Penolong Kanan HEM"
        ]
      },
      {
        "role": "Naib Pengerusi II",
        "members": [
          "Guru Penolong Kanan Kokurikulum"
        ]
      },
      {
        "role": "Penyelaras",
        "members": [
          "GKMP Sains & Matematik"
        ]
      },
      {
        "role": "Setiausaha",
        "members": [
          "Pn. Nor Azean Aziz (STEM)"
        ]
      },
      {
        "role": "Pen. Setiausaha",
        "members": [
          "En. Mohd Zuki Mat Zin"
        ]
      },
      {
        "role": "Ahli Jawatankuasa",
        "members": [
          "En. Mohd Ismadi Ismail (DLP)",
          "Pn. Fatin Amira Awang (PKLSMB)",
          "Cik Nurulhasanah Abdul Rahman (PISA)",
          "En. Muhammad Fazli Mat Zin (TIMSS)",
          "Ketua Panitia Reka Bentuk Teknologi",
          "Ketua Panitia Sains & Matematik (TIMSS/PISA)",
          "Ketua Panitia Bahasa (BM & BI)",
          "Penyelaras Tingkatan 1-5"
        ]
      }
    ],
    "bidangTugas": [
      "Merancang dan menjalankan program peningkatan.",
      "Menilai dan merancang program penambahbaikan.",
      "Membuat pelaporan untuk tujuan pendokumentasian.",
      "Menetap dan menjalankan program khusus yang berjalan sepanjang tahun."
    ]
  },
  {
    "id": "pentadbiran-17-jawatankuasa-kajian-tindakan-dan-inovasi",
    "number": "15",
    "title": "Jawatankuasa Kajian Tindakan dan Inovasi",
    "pillar": "pentadbiran",
    "roles": [
      {
        "role": "Pengerusi",
        "members": [
          "Pengetua"
        ]
      },
      {
        "role": "Timb. Pengerusi",
        "members": [
          "Guru Penolong Kanan Pentadbiran"
        ]
      },
      {
        "role": "Naib Pengerusi I",
        "members": [
          "Guru Penolong Kanan HEM"
        ]
      },
      {
        "role": "Naib Pengerusi II",
        "members": [
          "Guru Penolong Kanan Kokurikulum"
        ]
      },
      {
        "role": "Setiausaha",
        "members": [
          "En. Ahmad Ashadi Abdullah"
        ]
      },
      {
        "role": "Pen. Setiausaha",
        "members": [
          "Pn. Shafika Ameera Salleh"
        ]
      },
      {
        "role": "Ahli Jawatankuasa",
        "members": [
          "Semua GKMP",
          "En. Mohd Faisal Abdullah",
          "En. Mohd Zuki Mat Zain"
        ]
      }
    ],
    "bidangTugas": [
      "Merancang, menyelaras dan menguruskan program Inovasi peringkat sekolah termasuklah guru dan murid.",
      "Mengkaji aspek yang perlu diberi penekanan.",
      "Membuat pemantauan dan menyediakan laporan.",
      "Memilih kajian tindakan yang sesuai untuk dipertandingkan di peringkat daerah.",
      "Menjalankan tugas yang diarahkan oleh Pengetua."
    ]
  },
  {
    "id": "pentadbiran-18-jawatankuasa-dokumentasi-sekolah",
    "number": "16",
    "title": "Jawatankuasa Dokumentasi Sekolah",
    "pillar": "pentadbiran",
    "roles": [
      {
        "role": "Pengerusi",
        "members": [
          "Pengetua"
        ]
      },
      {
        "role": "Timb. Pengerusi",
        "members": [
          "Guru Penolong Kanan Pentadbiran"
        ]
      },
      {
        "role": "Naib Pengerusi I",
        "members": [
          "Guru Penolong Kanan HEM"
        ]
      },
      {
        "role": "Naib Pengerusi II",
        "members": [
          "Guru Penolong Kanan Kokurikulum"
        ]
      },
      {
        "role": "Setiausaha",
        "members": [
          "En. Muhammad Fazli Mat Zin"
        ]
      },
      {
        "role": "Pen. Setiausaha",
        "members": [
          "Pn. Raja Nurul Syazwani Raja Ahmed"
        ]
      },
      {
        "role": "Ahli Jawatankuasa",
        "members": [
          "Pn. Noor Azira Abdullah (Pengurusan dan Pentadbiran)",
          "Pn. Shafika Ameera Salleh (SU Kurikulum)",
          "Pn. Nor Sahaini Mustafa (SU HEM)",
          "Pn. Siti Nurashiken Muhammad (SU Kokurikulum)",
          "Pn. Siti Zaharah Senik (Guru Kaunseling)",
          "Pn. Siti Nurashiken Muhammad (Guru TVPSS)"
        ]
      }
    ],
    "bidangTugas": [
      "Merakam dan merekod segala aktiviti yang berlangsung sepanjang program sekolah.",
      "Membuat laporan atau dokumentasi setelah program berakhir."
    ]
  },
  {
    "id": "pentadbiran-19-jawatankuasa-siar-raya",
    "number": "17",
    "title": "Jawatankuasa Siar Raya (Pengawas Sumber Teknologi/ PST)",
    "pillar": "pentadbiran",
    "roles": [
      {
        "role": "Pengerusi",
        "members": [
          "Pengetua"
        ]
      },
      {
        "role": "Timb. Pengerusi",
        "members": [
          "Guru Penolong Kanan Pentadbiran"
        ]
      },
      {
        "role": "Naib Pengerusi I",
        "members": [
          "Guru Penolong Kanan HEM"
        ]
      },
      {
        "role": "Naib Pengerusi II",
        "members": [
          "Guru Penolong Kanan Kokurikulum"
        ]
      },
      {
        "role": "Setiausaha",
        "members": [
          "En. Muhammad Fazli Mat Zin"
        ]
      },
      {
        "role": "Pen. Setiausaha",
        "members": [
          "En. Mohd Fairos Ibrahim"
        ]
      },
      {
        "role": "Ahli Jawatankuasa",
        "members": [
          "EN MOHD FAISAL ABDULLAH (Siar Raya Kantin)",
          "EN MOHD NOR AFIZI MOHAMAD (Siar Raya Bilik Mesyuarat Al-Ghazali)",
          "En. Mohd Ismadi Ismail (Siar Raya Smachian Arena/MPP)",
          "En. Wan Mazumei Wan Mohd Zin (Siar Raya Dewan Ibnu Khaldun)",
          "Pn. Nooraini Che Hassan (Siar Raya Asrama)",
          "En. Syamzulaini Mat Jusoh (Siar Raya Masjid)"
        ]
      }
    ],
    "bidangTugas": [
      "Bertanggungjawab memastikan alat siar raya sekolah berfungsi dengan sempurna dan disimpan di tempat yang selamat.",
      "Menyediakan siar raya setiap kali perhimpunan dan majlis rasmi.",
      "Bertanggungjawab membuat inventori dan menyimpan stok alat-alat siar raya dan pembesar suara.",
      "Menguruskan segala permohonan untuk meminjam alatan siar raya oleh pihak awam dan pertubuhan-pertubuhan kokurikulum sekolah serta memastikan pemulangan dibuat mengikut tarikh dan dalam keadaan baik.",
      "Mengawal dan membaik pulih peralatan siar raya.",
      "Menjalankan tugas yang diarahkan oleh Pengetua."
    ]
  },
  {
    "id": "pembangunan-fizikal",
    "number": "18",
    "title": "Jawatankuasa Pembangunan Fizikal Sekolah",
    "pillar": "pentadbiran",
    "roles": [
      {
        "role": "Pengerusi",
        "members": [
          "Pengetua"
        ]
      },
      {
        "role": "Timb. Pengerusi",
        "members": [
          "Guru Penolong Kanan Pentadbiran"
        ]
      },
      {
        "role": "Naib Pengerusi I",
        "members": [
          "Guru Penolong Kanan HEM"
        ]
      },
      {
        "role": "Naib Pengerusi II",
        "members": [
          "Guru Penolong Kanan Kokurikulum"
        ]
      },
      {
        "role": "Setiausaha",
        "members": [
          "Tn. Hj. Nur Hidayat Shafia"
        ]
      },
      {
        "role": "Pen. Setiausaha",
        "members": [
          "Pn. Noor Suzieana Abdul Halim (KPT)"
        ]
      },
      {
        "role": "Ahli Jawatankuasa",
        "members": [
          "En. Mohd Zuki Mat Zin (Perabot)",
          "Pn. Fadhilah Mohd Ariff (Data EMIS Online)",
          "Pn. Nooraini Che Hassan (Asrama)",
          "Pn. Siti Rosyaza Mat Noor (Makmal Komputer & Bilik Server)",
          "En. Wan Mazumei Wan Mohd Zin (Pembangunan Fizikal)",
          "En. Adamiel Hassaini Zahari (Makmal)"
        ]
      }
    ],
    "bidangTugas": [
      "Merancang pembangunan fizikal sekolah.",
      "Menyediakan kemudahan fizikal sekolah yang berkualiti.",
      "Memastikan setiap kemudahan fizikal sekolah berada dalam keadaan baik dan boleh diguna pakai.",
      "Melaporkan setiap kerosakan dan kecacatan fizikal sekolah kepada pihak yang berkenaan untuk dibaikpulih.",
      "Memastikan kemudahan fizikal sekolah mencukupi mengikut bilangan murid"
    ]
  },
  {
    "id": "pentadbiran-21-jawatankuasa-pengurusan-sumber-manusia",
    "number": "19",
    "title": "Jawatankuasa Pengurusan Sumber Manusia",
    "pillar": "pentadbiran",
    "roles": [
      {
        "role": "Pengerusi",
        "members": [
          "Pengetua"
        ]
      },
      {
        "role": "Timb. Pengerusi",
        "members": [
          "Guru Penolong Kanan Pentadbiran"
        ]
      },
      {
        "role": "Naib Pengerusi I",
        "members": [
          "Guru Penolong Kanan HEM"
        ]
      },
      {
        "role": "Naib Pengerusi II",
        "members": [
          "Guru Penolong Kanan Kokurikulum"
        ]
      },
      {
        "role": "Setiausaha",
        "members": [
          "Ketua Pembantu Tadbir Kanan"
        ]
      },
      {
        "role": "Ahli Jawatankuasa",
        "members": [
          "Semua GKMP"
        ]
      }
    ],
    "bidangTugas": [
      "Merancang keperluan tenaga manusia dan pembangunan sekolah.",
      "Merancang, menyelaras dan melaksanakan program pembangunan pengurusan sumber manusia melalui latihan dan kursus awam dan swasta."
    ]
  },
  {
    "id": "pentadbiran-22-jawatankuasa-aset",
    "number": "20",
    "title": "Jawatankuasa Aset",
    "pillar": "pentadbiran",
    "roles": [
      {
        "role": "Pengerusi",
        "members": [
          "Pengetua"
        ]
      },
      {
        "role": "Timb. Pengerusi",
        "members": [
          "Guru Penolong Kanan Pentadbiran"
        ]
      },
      {
        "role": "Naib Pengerusi I",
        "members": [
          "Guru Penolong Kanan HEM"
        ]
      },
      {
        "role": "Naib Pengerusi II",
        "members": [
          "Guru Penolong Kanan Kokurikulum"
        ]
      },
      {
        "role": "Pegawai Aset/ Setiausaha",
        "members": [
          "Pn. Nur Afifah Suhaimi"
        ]
      },
      {
        "role": "Pen. Setiausaha I",
        "members": [
          "En. Md Nazarmi Jaafar"
        ]
      },
      {
        "role": "Pen. Setiausaha II",
        "members": [
          "Cik Wan Nurfatihah Wan Hanaffi"
        ]
      },
      {
        "role": "Pemeriksa Aset I",
        "members": [
          "En. Syamzulani Mat Jusoh@mohd Yusof"
        ]
      },
      {
        "role": "Pemeriksa Aset II",
        "members": [
          "En. Saimizi Othman"
        ]
      },
      {
        "role": "Pemeriksa Pelupusan I",
        "members": [
          "Tn. Hj. Ahmad Shahru Hj. Mohd Nor"
        ]
      },
      {
        "role": "Pemeriksa Pelupusan II",
        "members": [
          "En. Md. Radzi Abdullah"
        ]
      },
      {
        "role": "Pemeriksa Pelupusan III",
        "members": [
          "Pn. Siti Rosyaza Mat Noor (Penolong Pegawai It)"
        ]
      },
      {
        "role": "Pegawai Verifikasi Stor",
        "members": [
          "En. Aliff Rabbani bin Hafidzal"
        ]
      },
      {
        "role": "Ahli Jawatankuasa",
        "members": [
          "Semua Guru Kanan",
          "Pn. Noor Suzieana Abdul Halim (KPT)"
        ]
      },
      {
        "role": "Pembantu Pegawai Aset",
        "members": [
          "Pn. Nooraini Che Hassan (Asrama)"
        ]
      },
      {
        "role": "Pegawai Pemeriksa Pelupusan Stok",
        "members": [
          "Pn. Nooraini Che Hassan (Asrama)"
        ]
      },
      {
        "role": "Pegawai Pemeriksa Aset & Stor",
        "members": [
          "Pn. Nooraini Che Hassan (Asrama)",
          "Pn. Siti Sapur Mat Hasan"
        ]
      }
    ],
    "bidangTugas": [
      "Melaksanakan semua arahan yang dihantar oleh SBP, Kementerian, Jabatan Pendidikan dan PPD.",
      "Merekodkan semua penerimaan/ pembelian dalam Kad Harta Modal, Kad Inventori dan Buku Bekalan Pejabat.",
      "Mengurus semua harta benda sekolah yang hendak dihapuskira mengikut peraturan.",
      "Mengenal pasti keperluan perabot.",
      "Memastikan sistem inventori dilaksanakan.",
      "Memastikan semakan inventori dibuat pada pertengahan/ akhir tahun.",
      "Mengurus semua harta modal termasuk membaiki dan menyelenggara bila perlu.",
      "Memastikan semua harta benda sekolah disimpan dengan selamat.",
      "Menetapkan dan melaksanakan peraturan-peraturan menjaga keselamatan perabot dan harta benda sekolah serta jenis denda yang akan dikenakan kepada murid.",
      "Memastikan guru memberi kerjasama sepenuhnya menjaga keselamatan harta benda sekolah.",
      "Memastikan guru kanan mata pelajaran yang berkenaan menyusun jadual dan peraturan-peraturan penggunaan bilik-bilik tertentu misalnya Makmal Sains, Pusat Sumber dan sebagainya."
    ]
  },
  {
    "id": "pentadbiran-23-jawatankuasa-bilik-bilik-khas",
    "number": "21",
    "title": "Jawatankuasa Bilik-Bilik Khas",
    "pillar": "pentadbiran",
    "roles": [
      {
        "role": "Pengerusi",
        "members": [
          "Pengetua"
        ]
      },
      {
        "role": "Timb. Pengerusi",
        "members": [
          "Guru Penolong Kanan Pentadbiran"
        ]
      },
      {
        "role": "Naib Pengerusi I",
        "members": [
          "Guru Penolong Kanan HEM"
        ]
      },
      {
        "role": "Naib Pengerusi II",
        "members": [
          "Guru Penolong Kanan Kokurikulum"
        ]
      },
      {
        "role": "Setiausaha",
        "members": [
          "Pn. Nor Roziati Mohammad"
        ]
      },
      {
        "role": "Ahli Jawatankuasa",
        "members": [
          "Semua Guru Kanan"
        ]
      },
      {
        "role": "Bilik Guru & Persediaan Guru",
        "members": [
          "Pn. Khadijah Che Mat@che Mohamed",
          "Pn. Raja Nurul Syazwani Raja Ahmed"
        ]
      },
      {
        "role": "Bilik Fail",
        "members": [
          "Pn. Noor Azira Abdullah (K)"
        ]
      },
      {
        "role": "Dewan Besar Ibn Khaldun",
        "members": [
          "GKMP Bahasa",
          "Pn. Wan Salawani Wan Sabri (Keceriaan)",
          "En. Md. Radzi Abdullah (Papan Maklumat)",
          "Pn. Wan Nasihah Wan Ahmad (Kebersihan)",
          "Pn. Noor Suzieana Abdul Halim (KPT)",
          "En. Muhammad Fazli Mat Zin (Siaraya)",
          "Pn. Rosyaza Mat Noor (ICT)"
        ]
      },
      {
        "role": "Balai Pameran",
        "members": [
          "GKMP Kemanusiaan (K)",
          "Panitia Sejarah",
          "Panitia Pendidikan Seni dan Visual"
        ]
      },
      {
        "role": "Bilik Mesyuarat Al-Ghazali",
        "members": [
          "Pn. Siti Munirah Mansor"
        ]
      },
      {
        "role": "Dewan Lktk Al Khawarizmi",
        "members": [
          "GKMP Teknik Vokasional"
        ]
      },
      {
        "role": "Bengkel RBT/ Masakan",
        "members": [
          "En. Muhammad Fazli Mat Zin"
        ]
      },
      {
        "role": "Gymnasium",
        "members": [
          "En. Saimizi Othman"
        ]
      },
      {
        "role": "Dewan Dato’ Farid",
        "members": [
          "Tn. Hj. Nur Hidayat Shafia"
        ]
      },
      {
        "role": "Bilik PAK 21",
        "members": [
          "Pn. Siti Sarah Mohamed Ariffin"
        ]
      },
      {
        "role": "Makmal Sains",
        "members": [
          "GKMP Sains Matematik",
          "En. Mohd Zuki Mat Zin (Makmal Sains KSSM)",
          "Pn. Wan Nasihah Wan Ahmad (Makmal Biologi)",
          "Pn. Norazwar Zahari (Makmal Fizik)",
          "Pn. Hjh. Norazila Saat (Makmal Kimia)"
        ]
      },
      {
        "role": "Bilik Seminar Ibn Rushd",
        "members": [
          "Pn. Nor Roziati Mohammad"
        ]
      },
      {
        "role": "Bilik Kesihatan",
        "members": [
          "Pn. Nor Hidayah Ibrahim"
        ]
      },
      {
        "role": "Bilik SU Peperiksaan",
        "members": [
          "Cik Nurulhasanah Abdul Rahman",
          "Pn. Rohairani Hasan"
        ]
      },
      {
        "role": "Bilik BOSS",
        "members": [
          "Pn. Nor Azdilah Ramli"
        ]
      },
      {
        "role": "Bilik Bahasa",
        "members": [
          "Cik Nur Aqilah Wildani Shaidi"
        ]
      },
      {
        "role": "Bilik Muzik",
        "members": [
          "Cik Nurul Najwa Abdullah Sani"
        ]
      },
      {
        "role": "Makmal Komputer",
        "members": [
          "En. Azman Ishak",
          "Pn. Rosyaza Mat Noor (Penolong Pegawai It)"
        ]
      },
      {
        "role": "Bilik Makan Kantin",
        "members": [
          "Pn. Hjh. Norazila Saat"
        ]
      }
    ],
    "bidangTugas": [
      "Menyediakan carta organisasi.",
      "Menyedia dan mengurus buku rekod tempahan penggunaan bilik.",
      "Menetap dan mempamerkan peraturan penggunaan bilik.",
      "Menetapkan peraturan pinjaman dan pemulangan peralatan dari bilik berkenaan.",
      "Menyediakan buku rekod penggunaan bilik dan memastikan buku tersebut diisi oleh pengguna.",
      "Menyediakan buku rekod lawatan/ pemeriksaan bilik.",
      "Memastikan bilik sentiasa dalam keadaan selamat, bersih dan ceria."
    ]
  },
  {
    "id": "pentadbiran-25-jawatankuasa-pengurusan-bencana-sekolah",
    "number": "22",
    "title": "Jawatankuasa Pengurusan Bencana Sekolah",
    "pillar": "pentadbiran",
    "roles": [
      {
        "role": "Pengerusi",
        "members": [
          "Pengetua"
        ]
      },
      {
        "role": "Timb. Pengerusi",
        "members": [
          "Guru Penolong Kanan Pentadbiran"
        ]
      },
      {
        "role": "Naib Pengerusi I",
        "members": [
          "Guru Penolong Kanan HEM"
        ]
      },
      {
        "role": "Naib Pengerusi II",
        "members": [
          "Guru Penolong Kanan Kokurikulum"
        ]
      },
      {
        "role": "Setiausaha",
        "members": [
          "En. Mohd Fairos Ibrahim"
        ]
      },
      {
        "role": "Ahli Jawatankuasa",
        "members": [
          "Semua GKMP",
          "En. Md. Radzi Abdullah",
          "En. Mohd Nor Afizi Mohamad",
          "En. Syamzulani Mat Jusoh",
          "Tn. Hj. Mhd Hulaimi Md Nawi"
        ]
      }
    ],
    "bidangTugas": [
      "Membincangkan tindakan mengelak pengurusan bencana sekolah dan tindakan menyelamat.",
      "Menghubungi pihak agensi yang terlibat (PIBG sekolah, pihak polis, pengusaha kantin sekolah, syarikat kawalan keselamatan sekolah, dan syarikat pembersihan kawaan/bangunan sekolah.",
      "Menyediakan ‘link’ dengan Majlis Keselamatan Negara (MKN).",
      "Mengenalpasti murid yang berisiko atau terlibat dengan pengurusan bencana sekolah.",
      "Menyediakan alatan yang sesuai untuk mengelak dan menghadapi pengurusan bencana sekolah.",
      "Mengadakan mesyuarat dua kali setahun atau serta merta apabila berlaku pengurusan bencana sekolah."
    ]
  },
  {
    "id": "pentadbiran-26-jawatankuasa-kelab-smach",
    "number": "23",
    "title": "Jawatankuasa Kelab SMACH",
    "pillar": "pentadbiran",
    "roles": [
      {
        "role": "Penasihat",
        "members": [
          "En. Muhamaad Asrul Afendi Abdullah (Pengetua)"
        ]
      },
      {
        "role": "Pengerusi",
        "members": [
          "Tn. Hj. Nur Hidayat Shafia"
        ]
      },
      {
        "role": "Timb. Pengerusi",
        "members": [
          "Pn. Noor Suzieana Abdul Halim (KPT)"
        ]
      },
      {
        "role": "Naib Pengerusi I",
        "members": [
          "En. Muhammad Fazli bin Mat Zin"
        ]
      },
      {
        "role": "Naib Pengerusi II",
        "members": [
          "En. Md Nazarmi Jaafar"
        ]
      },
      {
        "role": "Setiausaha I",
        "members": [
          "Cik Nurul Najwa Abdullah Sani"
        ]
      },
      {
        "role": "Setiausaha II",
        "members": [
          "Cik Norfatimah M. Noor"
        ]
      },
      {
        "role": "Bendahari I",
        "members": [
          "Pn. Siti Munirah Mansor"
        ]
      },
      {
        "role": "Bendahari II",
        "members": [
          "Cik Wan Nurfatihah Wan Hanaffi"
        ]
      },
      {
        "role": "Ahli Jawatankuasa",
        "members": [
          "En. Asmawi Muhamad",
          "En. Syamzulani Mat Jusoh",
          "Pn. Khadijah Che Mat @ Che Mohamed",
          "Pn. Siti Zaharah Senik",
          "Pn. Maslizaini Mohd Zainudin",
          "Siti Nurashiken Muhammad",
          "Nor Atiqah Fatihah Abdullah",
          "Pn. Siti Sapur Mat Hassan",
          "Pn. Aslina Yusoff",
          "En. Mohd Aliff Rabbani Hafidzal",
          "Pn. Nooraini Che Hassan",
          "En. Adameil Hassaini Zahari"
        ]
      }
    ],
    "bidangTugas": [
      "Mengadakan mesyuarat membincangkan aktiviti dan menetapkan sumbangan guru.",
      "Merancang program untuk meningkatkan kebajikan guru dan kakitangan sekolah.",
      "Menganjurkan majlis perpisahan untuk guru berpindah/pencen dan meraikan guru/kakitangan baru.",
      "Menguruskan sumbangan saguhati untuk guru/waris terdekat yang kemalangan/meninggal dunia/perkahwinan/menyambut kelahiran bayi.",
      "Bekerjasama mengelolakan jamuan ‘potluck’ bulanan serta sambutan Hari Guru/kakitangan.",
      "Menjaga kebajikan semua guru dan kakitangan.",
      "Mengelolakan pertandingan/aktiviti sukan atau riadah untuk ahli.",
      "Membantu pihak sekolah menguruskan lawatan terancang atau program peningkatan profesionalisme guru.",
      "Mengelolakan Program Hari Keluarga dan Jamuan Akhir Tahun Kelab SMACH"
    ]
  },
  {
    "id": "pentadbiran-27-jawatankuasa-masjid-ibadurrahman",
    "number": "24",
    "title": "Jawatankuasa Masjid Ibadurrahman",
    "pillar": "pentadbiran",
    "roles": [
      {
        "role": "Pengerusi",
        "members": [
          "Pengetua"
        ]
      },
      {
        "role": "Timb. Pengerusi I",
        "members": [
          "Penolong Kanan Hal Ehwal Murid"
        ]
      },
      {
        "role": "Timb. Pengerusi II",
        "members": [
          "Penolong Kanan Pentadbiran"
        ]
      },
      {
        "role": "Timb. Pengerusi III",
        "members": [
          "Penolong Kanan Kokurikulum"
        ]
      },
      {
        "role": "Setiausaha",
        "members": [
          "En. Syamzulani Mat Jusoh"
        ]
      },
      {
        "role": "Pen. Setiausaha",
        "members": [
          "Pn. Siti Munirah Mansor"
        ]
      },
      {
        "role": "Bendahari",
        "members": [
          "En. Yusapiza Yaakob"
        ]
      },
      {
        "role": "AJK Pembangunan Belia, Wanita & Keluarga Solehah",
        "members": [
          "Pn. Siti Zaharah Senik"
        ]
      },
      {
        "role": "AJK Pelajaran, Dakwah & Multimedia",
        "members": [
          "En. Asmawi Muhamad",
          "Pn. Fadhilah Mohd Ariff"
        ]
      },
      {
        "role": "AJK Pembangunan, Kebersihan & Keceriaan",
        "members": [
          "En. Md Radzi Abdullah",
          "Pn. Siti Hajar Shuhaimi"
        ]
      },
      {
        "role": "AJK Ekonomi & Kebajikan",
        "members": [
          "Pn. Noor Azira Abdullah"
        ]
      },
      {
        "role": "Pemeriksa Kira-Kira 1",
        "members": [
          "En. Saimizi Othman"
        ]
      },
      {
        "role": "Pemeriksa Kira-Kira 2",
        "members": [
          "Tn. Hj. Azman Ishak"
        ]
      }
    ],
    "bidangTugas": [
      "Menjadikan masjid sebagai pusat ilmu pengetahuan yang mempunyai segala kemudahan pembelajaran dan pendidikan.",
      "Mengurus kewangan dan dana masjid dengan sistematik.",
      "Melaksanakan pelan pembangunan terancang masjid mengikut keperluan semasa.",
      "Mengadakan majlis membaca Yasin, tahlil, solat hajat program motivasi, kursus dan bimbingan bersama JKKK, PIBG, NGO, korporat dan badan-badan kerajaan.",
      "Mengadakan program kebersihan dan keceriaan masjid.",
      "Merangka strategi penerangan mengenai program dan aktiviti masjid sepanjang tahun."
    ]
  },
  {
    "id": "pentadbiran-28-jawatankuasa-pibg",
    "number": "25",
    "title": "Jawatankuasa PIBG",
    "pillar": "pentadbiran",
    "roles": [
      {
        "role": "Ex-Officio",
        "members": [
          "En. Muhamaad Asrul Afendi Abdullah (Pengetua)"
        ]
      },
      {
        "role": "Yang di-Pertua",
        "members": [
          "En. Sansubari Che Mud"
        ]
      },
      {
        "role": "Naib yang di-Pertua",
        "members": [
          "En. Syamsul Kamal bin Adnan"
        ]
      },
      {
        "role": "Pen. Kanan Pentadbiran",
        "members": [
          "En. Ahmad Sahli Mohd Hasan"
        ]
      },
      {
        "role": "Pen. Kanan HEM",
        "members": [
          "Pn. Bibi Masnizam Yusoff"
        ]
      },
      {
        "role": "Pen. Kanan Kokurikulum",
        "members": [
          "Tn. Hj. Ahmad Shahru Mohd Nor"
        ]
      },
      {
        "role": "Setiausaha",
        "members": [
          "En. Md Radzi Abdullah"
        ]
      },
      {
        "role": "Bendahari",
        "members": [
          "Pn. Nor Hidayah Ibrahim"
        ]
      },
      {
        "role": "AJK Ibu Bapa",
        "members": [
          "AJK Ibu Bapa"
        ]
      },
      {
        "role": "Ahli Jawatankuasa Guru",
        "members": [
          "GKMP Kemanusiaan",
          "GKMP Bahasa",
          "GKMP Teknik & Vokasional",
          "GKMP Sains & Matematik",
          "Penyelaras T1",
          "En. Mohd Faisal Abdullah (Juruaudit)",
          "Pn. Siti Zaharah Senik",
          "Pn. Noor Azira Abdullah"
        ]
      }
    ],
    "bidangTugas": [
      "Membantu pihak sekolah dalam: • hal ehwal kewangan • peningkatan prestasi akademik dan kokurikulum. • Peningkatan disiplin dan sahsiah murid serta keceriaan dan kebersihan sekolah.",
      "Mengeratkan hubungan antara pihak sekolah dan ibu bapa.",
      "Menghadiri upacara rasmi sekolah.",
      "Mengadakan mesyuarat AJK dan mesyuarat agung PIBG tahunan.",
      "Mengadakan aktiviti yang dapat mengeratkan hubungan antara guru dan ibu bapa serta murid."
    ]
  },
  {
    "id": "pentadbiran-29-jawatankuasa-pelibatan-ibu-bapa-komuniti-dan-swa",
    "number": "26",
    "title": "Jawatankuasa Pelibatan Ibu Bapa, Komuniti dan Swasta (PIBKS)",
    "pillar": "pentadbiran",
    "roles": [
      {
        "role": "Pengerusi",
        "members": [
          "Pengetua"
        ]
      },
      {
        "role": "Timb. Pengerusi",
        "members": [
          "Guru Penolong Kanan Pentadbiran"
        ]
      },
      {
        "role": "Naib Pengerusi I",
        "members": [
          "Guru Penolong Kanan HEM"
        ]
      },
      {
        "role": "Naib Pengerusi II",
        "members": [
          "Guru Penolong Kanan Kokurikulum"
        ]
      },
      {
        "role": "Penyelaras",
        "members": [
          "Pn. Nor Zaharani Idris"
        ]
      },
      {
        "role": "Setiausaha",
        "members": [
          "En. Mohd Nor Afizi Mohamad"
        ]
      },
      {
        "role": "Ahli Jawatankuasa",
        "members": [
          "En. Md Radzi Abdullah (Ibu Bapa)",
          "Pn. Nor Hidayah Ibrahim (Sekolah dalam Negeri)",
          "Cik Nurul Najwa Abdullah Sani (Sekolah Luar Negara)",
          "Pn. Siti Zaharah Senik (IPT/IPTS)",
          "Pn. Siti Sarah Mohamed Ariffin (IPT/IPTS)",
          "Pn. Nor Sahaini Mustafa (Jabatan Kerajaan/NGO)",
          "En. Saimizi Othman (Alumni)",
          "En. Syamzulani Mat Jusoh (Komuniti)",
          "Pn. Wan Nasihah Wan Ahmad (Komuniti)",
          "Pn. Asiah Muhamad (Swasta)"
        ]
      }
    ],
    "bidangTugas": [
      "Merancang program dan membuat kertas cadangan.",
      "Mengenal pasti dan berhubung dengan pihak yang berkaitan untuk tujuan program.",
      "Menyediakan kertas cadangan dan pelaporan untuk setia[p program.",
      "Menguruskan semua hal yang berkaitan dengan program dari mula hingga akhir.",
      "Memastikan berlaku penambahbaikan yang dilakukan di sekolah selepas program dijalankan."
    ]
  },
  {
    "id": "pentadbiran-30-jawatankuasa-perhimpunan-rasmi-khas",
    "number": "27",
    "title": "Jawatankuasa Perhimpunan Rasmi/ Khas",
    "pillar": "pentadbiran",
    "roles": [
      {
        "role": "Pengerusi",
        "members": [
          "Pengetua"
        ]
      },
      {
        "role": "Timb. Pengerusi",
        "members": [
          "Guru Penolong Kanan Pentadbiran"
        ]
      },
      {
        "role": "Naib Pengerusi I",
        "members": [
          "Guru Penolong Kanan HEM"
        ]
      },
      {
        "role": "Naib Pengerusi II",
        "members": [
          "Guru Penolong Kanan Kokurikulum"
        ]
      },
      {
        "role": "Setiausaha",
        "members": [
          "En. Syamzulani Mat Jusoh"
        ]
      },
      {
        "role": "Pen. Setiausaha",
        "members": [
          "Pn. Siti Zaharah Senik"
        ]
      },
      {
        "role": "Ahli Jawatankuasa",
        "members": [
          "EN MOHD ISMADI ISMAIL (Guru Penasihat BPP)",
          "PN ROBIATUL ADAWIAH RIPIN (Guru Penasihat PSS)",
          "PN SITI ZAHARAH SENIK (Guru Penasihat PRS)",
          "PN FADHILAH MOHD ARIFF (Guru Penasihat BADAR)",
          "En. Mohd Fairos Ibrahim (AJK Siar Raya)",
          "Guru Bertugas"
        ]
      }
    ],
    "bidangTugas": [
      "Memastikan semua guru dan murid menghadiri perhimpunan.",
      "Memastikan bendera-bendera, pembesar suara dan tempat duduk guru telah disediakan.",
      "Memastikan murid telah beratur dengan kemas.",
      "Laporan perhimpunan ditulis di dalam buku khas mengenai perhimpunan."
    ]
  },
  {
    "id": "pentadbiran-31-pasukan-tindakbalas-kecemasan-pelajar-sert",
    "number": "28",
    "title": "Pasukan Tindakbalas Kecemasan Pelajar (SERT)",
    "pillar": "pentadbiran",
    "roles": [
      {
        "role": "Pengerusi",
        "members": [
          "Pengetua"
        ]
      },
      {
        "role": "Timb. Pengerusi",
        "members": [
          "Guru Penolong Kanan HEM"
        ]
      },
      {
        "role": "Naib Pengerusi I",
        "members": [
          "Guru Penolong Kanan Pentadbiran"
        ]
      },
      {
        "role": "Naib Pengerusi II",
        "members": [
          "Guru Penolong Kanan Kokurikulum"
        ]
      },
      {
        "role": "Setiausaha",
        "members": [
          "Pn. Siti Zaharah Senik"
        ]
      },
      {
        "role": "Pen. Setiausaha",
        "members": [
          "En. Mohd Nor Afizi Mohamad"
        ]
      },
      {
        "role": "Ahli Jawatankuasa",
        "members": [
          "Cik Nurul Najwa Abdullah Sani",
          "Cik Wan Nurfatihah Wan Hanaffi",
          "En. Adameil Hassaini Zahari",
          "Semua Ketua Guru Penasihat Badan Unit Beruniform"
        ]
      }
    ],
    "bidangTugas": [
      "Menyelaras tindakan segera semasa kecemasan melibatkan pelajar.",
      "Menyediakan murid agar bersedia menghadapi kecemasan dalam semua aktiviti sekolah.",
      "Mengurus pemindahan pelajar ke kawasan selamat dengan teratur.",
      "Menghubungi pihak pentadbiran, ibu bapa dan agensi berkaitan.",
      "Melaksanakan latihan kecemasan bagi meningkatkan kesiapsiagaan pasukan."
    ]
  },
  {
    "id": "pentadbiran-32-jawatankuasa-media-sosial-sekolah",
    "number": "29",
    "title": "Jawatankuasa Media Sosial Sekolah",
    "pillar": "pentadbiran",
    "roles": [
      {
        "role": "Pengerusi",
        "members": [
          "Pengetua"
        ]
      },
      {
        "role": "Timb. Pengerusi",
        "members": [
          "Guru Penolong Kanan Pentadbiran"
        ]
      },
      {
        "role": "Naib Pengerusi I",
        "members": [
          "Guru Penolong Kanan HEM"
        ]
      },
      {
        "role": "Naib Pengerusi II",
        "members": [
          "Guru Penolong Kanan Kokurikulum"
        ]
      },
      {
        "role": "Penyelaras",
        "members": [
          "Pn. Nor Zaharani Idris"
        ]
      },
      {
        "role": "Setiausaha",
        "members": [
          "Pn. Siti Nurashiken Muhammad (SU Ko/ Tiktok)"
        ]
      },
      {
        "role": "Ahli Jawatankuasa",
        "members": [
          "Pn. Nor Atiqah Faqihah (FB)",
          "Pn. Shafika Ameera Salleh (SU Kurikulum)",
          "Pn. Nor Sahaini Mustafa (SU HEM)"
        ]
      }
    ],
    "bidangTugas": [
      "Mengurus dan menyelaras platform media sosial rasmi sekolah seperti Facebook, Instagram dan platform berkaitan.",
      "Mengumpul, menyediakan dan memuat naik bahan hebahan, maklumat program, aktiviti serta pencapaian sekolah secara berkala.",
      "Memastikan kandungan media sosial tepat, sesuai dan mematuhi etika serta garis panduan komunikasi rasmi Kementerian Pendidikan Malaysia (KPM)."
    ]
  },
  {
    "id": "pentadbiran-33-jawatankuasa-smachian-alumni",
    "number": "30",
    "title": "Jawatankuasa Smachian Alumni",
    "pillar": "pentadbiran",
    "roles": [
      {
        "role": "Yang Dipertua",
        "members": [
          "En. Wan Mohd Nazri Wan Mahmud"
        ]
      },
      {
        "role": "Timbalan YDP",
        "members": [
          "Pn. Zarina Daud"
        ]
      },
      {
        "role": "Setiausaha",
        "members": [
          "Ts. Dr. Ahmad Fahmi Yaakob"
        ]
      },
      {
        "role": "Timbalan Setiausaha",
        "members": [
          "Pn. Izzian Izzuddin"
        ]
      },
      {
        "role": "Bendahari",
        "members": [
          "En. Muhammad Sayuti Sulaiman"
        ]
      },
      {
        "role": "Timbalan Bendahari",
        "members": [
          "En. Hafizi Anuar"
        ]
      },
      {
        "role": "Pemeriksa Kira-Kira 1",
        "members": [
          "En. Muhammad Najib Ahmad Murad"
        ]
      },
      {
        "role": "Pemeriksa Kira-Kira 2",
        "members": [
          "En. Mohamad Hirman Harun"
        ]
      }
    ],
    "bidangTugas": [
      "Menjalin hubungan dan kerjasama yang erat antara pihak sekolah dengan bekas pelajar bagi mengekalkan jaringan alumni yang aktif.",
      "Merancang dan menyelaras program alumni yang dapat menyumbang kepada pembangunan, kecemerlangan dan kebajikan sekolah serta murid.",
      "Menggalakkan penglibatan alumni dalam aktiviti sekolah melalui sumbangan kepakaran, pengalaman, idea dan sokongan kewangan."
    ]
  }
];

export const LINKED_KURIKULUM_COMMITTEES: Committee[] = [
  {
    "id": "majlis-kurikulum",
    "number": "1",
    "title": "Majlis Pengurusan Kurikulum",
    "pillar": "kurikulum",
    "roles": [
      {
        "role": "Pengerusi",
        "members": [
          "Pengetua"
        ]
      },
      {
        "role": "Timb. Pengerusi",
        "members": [
          "Guru Penolong Kanan Pentadbiran"
        ]
      },
      {
        "role": "Naib Pengerusi I",
        "members": [
          "Guru Penolong Kanan HEM"
        ]
      },
      {
        "role": "Naib Pengerusi II",
        "members": [
          "Guru Penolong Kanan Kokurikulum"
        ]
      },
      {
        "role": "Setiausaha",
        "members": [
          "Pn. Shafika Ameera Salleh"
        ]
      },
      {
        "role": "Pen. Setiausaha",
        "members": [
          "Pn. Nor Atiqah Fatihah Abdullah"
        ]
      },
      {
        "role": "Ahli Jawatankuasa",
        "members": [
          "Semua GKMP",
          "En. Azizan Hussain (Penyelaras T1 / KP Bahasa Cina Komunikasi)",
          "Pn. Nor Sahaini Mustafa (KP Matematik)",
          "En. Mohd Faisal Abdullah (KP Matematik Tambahan / Guru Jadual Waktu)",
          "Cik Nurulhasanah Abdul Rahman (SUP / SU SPM)",
          "Pn. Rohairani Hasan (SUP Dalaman T1–T4)",
          "Pn. Shafika Ameera Salleh (KP Bahasa Inggeris)",
          "Pn. Norazwar Zahari (KP Fizik)",
          "En. Md. Radzi Abdullah (KP Bahasa Melayu)",
          "En. Ahmad Ashadi Abdullah (KP Sejarah)",
          "Tn. Hj. Asmawi Muhamad (KP Pendidikan Islam)",
          "Pn. Hjh. Norazila Saat (KP Kimia)",
          "Pn. Wan Nasihah Wan Ahmad (KP Biologi)",
          "Tn. Hj. Nur Hidayat Shafia (KP Pendidikan Jasmani)",
          "En. Mohd Zuki Mat Zin (KP Sains)",
          "Pn. Siti Nurashiken Muhammad (KP Geografi)",
          "Pn. Haslinda Hussin (KP Reka Bentuk & Teknologi)",
          "Tn. Hj. Azman Ishak (KP ASK)",
          "En. Muhammad Fazli Mat Zin (KP TnD)",
          "En. Syamzulani Mat Jusoh (KP Bahasa Arab Komunikasi)",
          "Cik Nur Aqilah Wildani Shaidi (KP Bahasa Perancis)",
          "Cik Nurul Najwa Abdullah Sani (KP Bahasa Korea)",
          "Pn. Wan Salawani Wan Sabri (KP Pendidikan Muzik)",
          "Pn. Raja Nurul Syazwani Raja Ahmed (KP Pendidikan Seni Visual)",
          "Pn. Asiah Mohammad (SU HIP)",
          "Pn. Robiatul Adawiah Ripin (Guru Pusat Sumber Sekolah)",
          "Pn. Siti Zaharah Senik (Guru Bimbingan & Kaunseling)",
          "SU Kecemerlangan (T1–T5)"
        ]
      }
    ],
    "bidangTugas": [
      "Memastikan objektif dan matlamat akademik sekolah tercapai.",
      "Mewujudkan suasana pengajaran dan pemudahcaraan.",
      "Mencadangkan, membina dan mengurus alat bantuan mengajar.",
      "Membuat penilaian tentang prestasi pembelajaran.",
      "Merancang strategi pengajaran/ pembelajaran.",
      "Menetapkan garis panduan penyeliaan Rancangan Kerja.",
      "Menentukan pembahagian masa bagi penyediaan Jadual Waktu.",
      "Mengadakan mesyuarat.",
      "Meningkatkan mutu pengajaran dan pemudahcaraan bagi meninggikan lagi prestasi murid.",
      "Merancang dan melaksanakan kelas pemulihan dan bimbingan.",
      "Mengesan dan memastikan supaya Sukatan dan Perancangan Pelajaran dilaksanakan dengan sempurna.",
      "Merancang kursus dan pendedahan kepada kakitangan akademik mengenai perkara baharu dalam pendidikan.",
      "Menyebar bahan-bahan bacaan dan maklumat mengenai pendidikan kepada guru.",
      "Mengkaji analisa keputusan peperiksaan awam dan peperiksaan dalaman dan merangka program jangka pendek dan panjang mengatasi kelemahan.",
      "Mengkaji dan menilai buku-buku teks dan buku tambahan yang digunakan oleh murid untuk menentukan kesesuaian dan membuat pembetulan jika terdapat kesalahan.",
      "Berusaha untuk membanyakkan bahan-bahan sumber pendidikan di sekolah.",
      "Memberi panduan kepada guru-guru mata pelajaran.",
      "Melaksanakan tugas-tugas lain yang diarahkan dari semasa ke semasa."
    ]
  },
  {
    "id": "pengurusan-panitia",
    "number": "2",
    "title": "Jawatankuasa Pengurusan Panitia",
    "pillar": "kurikulum",
    "roles": [
      {
        "role": "2.1 Bidang Bahasa",
        "members": [
          "GKMP Bahasa",
          "SU Bidang: Pn. Nor Azdilah Ramli",
          "Panitia Bahasa Melayu (KP: En. Md. Radzi Abdullah · SU: Pn. Maslizaini Mohamad Zainudin)",
          "Panitia Bahasa Inggeris (KP: Pn. Shafika Ameera Salleh · SU: Pn. Asiah Mohammad)",
          "Panitia Bahasa Antarabangsa (KP: GKMP Bahasa · SU: En. Syamzulani Mat Jusoh (Bahasa Arab Komunikasi))"
        ]
      },
      {
        "role": "2.2 Bidang Teknik dan Vokasional",
        "members": [
          "GKMP Teknik & Vokasional",
          "SU Bidang: Pn. Haslinda Hussin",
          "Panitia Reka Bentuk dan Teknologi (KP: Pn. Haslinda Hussin · SU: En. Muhammad Fazli Mat Zin)",
          "Panitia Asas Sains Komputer (KP: Tn. Hj. Azman Ishak)",
          "Panitia Teknologi dan Digital (TnD) (KP: En. Muhammad Fazli Mat Zin)",
          "Panitia Matematik Tambahan (KP: En. Mohd Faisal Abdullah · SU: Pn. Nor Atiqah Fatihah Abdullah)"
        ]
      },
      {
        "role": "2.3 Bidang Sains dan Matematik",
        "members": [
          "GKMP Sains & Matematik",
          "SU Bidang: Pn. Rohairani Hasan",
          "Panitia Matematik (KP: Pn. Nor Sahaini Mustafa · SU: Pn. Nor Azean Aziz)",
          "Panitia Sains (KP: En. Mohd Zuki Mat Zin · SU: Pn. Nor Roziati Mohammad)",
          "Panitia Kimia (KP: Pn. Hjh. Norazila Saat · SU: Pn. Ani Hayati Abu Bakar)",
          "Panitia Biologi (KP: Pn. Wan Nasihah Wan Ahmad · SU: Pn. Rohairani Hasan)",
          "Panitia Fizik (KP: Pn. Norazwar Zahari · SU: Pn. Nur Afifah Suhaimi)"
        ]
      },
      {
        "role": "2.4 Bidang Kemanusiaan",
        "members": [
          "GKMP Kemanusiaan",
          "SU Bidang: Pn. Robiatul Adawiah Ripin",
          "Panitia Pendidikan Islam (KP: En. Asmawi Muhamad · SU: Pn. Siti Munirah Mansor)",
          "Panitia Geografi (KP: Pn. Siti Nurashiken Muhammad · SU: Pn. Raja Nurul Syazwani Raja Ahmed)",
          "Panitia Sejarah (KP: En. Ahmad Ashadi Abdullah · SU: Pn. Khadijah Che Mat @ Che Mohamed)",
          "Panitia Pendidikan Jasmani dan Kesihatan (KP: Tn. Hj. Nur Hidayat Shafia · SU: En. Saimizi Othman)",
          "Panitia Pendidikan Seni Visual (KP: Pn. Raja Nurul Syazwani Raja Ahmed)",
          "Panitia Pendidikan Muzik (KP: Pn. Wan Salawani Wan Sabri)"
        ]
      }
    ],
    "bidangTugas": [
      "Mengadakan mesyuarat panitia secara berkala sekurang-kurangnya empat kali setahun.",
      "Mendapatkan sukatan pelajaran yang terbaru atau kemaskini untuk kegunaan ahli panitia.",
      "Menyediakan rancangan pengajaran yang diselaraskan antara guru untuk setiap tingkatan.",
      "Menetapkan TOV (Take Off Value) bagi setiap murid dalam mata pelajaran berkaitan.",
      "Menyelidah aras soalan-soalan ujian dan peperiksaan berasaskan sekolah yang disediakan bagi setiap tingkatan.",
      "Mengkaji dan menganalisis keputusan peperiksaan murid dan mengambil langkah untuk mengatasi kelemahan pengajaran dan pembelajaran (PdPc)",
      "Mengadakan perjumpaan atau mesyuarat dengan ahli-ahli panitia secara formal atau tidak formal",
      "Menyelenggarakan fail panitia, minit mesyuarat, surat menyurat dan rekod-rekod yang berkenaan.",
      "Menyampaikan laporan prestasi dan analisis pencapaian mata pelajaran kepada Pengetua.",
      "Menyediakan senarai nama guru yang menyediakan kertas soalan peperiksaan dan memeriksa skrip murid bagi setiap peperiksaan yang diadakan.",
      "Menyediakan Perancangan Strategik Akademik 3 – 5 tahun.",
      "Menguruskan Bank Soalan.",
      "Menguruskan fail panitia mata pelajaran.",
      "Menyelaras pemeriksaan buku latihan murid.",
      "Mengenalpasti semua isu dan masalah dalam PdPc"
    ]
  },
  {
    "id": "kecemerlangan-akademik",
    "number": "3",
    "title": "Jawatankuasa Kecemerlangan Akademik",
    "pillar": "kurikulum",
    "roles": [
      {
        "role": "Pengerusi",
        "members": [
          "Pengetua"
        ]
      },
      {
        "role": "Timb. Pengerusi",
        "members": [
          "Guru Penolong Kanan Pentadbiran (Penyelaras Induk)"
        ]
      },
      {
        "role": "Naib Pengerusi I",
        "members": [
          "Guru Penolong Kanan HEM"
        ]
      },
      {
        "role": "Naib Pengerusi II",
        "members": [
          "Guru Penolong Kanan Kokurikulum"
        ]
      },
      {
        "role": "Kecemerlangan SPM · Penyelaras",
        "members": [
          "GKMP Kemanusiaan"
        ]
      },
      {
        "role": "Kecemerlangan SPM · Setiausaha",
        "members": [
          "En. Ahmad Ashadi Abdullah"
        ]
      },
      {
        "role": "Kecemerlangan SPM · Ahli Jawatankuasa",
        "members": [
          "Pn. Siti Zaharah Senik",
          "Semua Guru T5"
        ]
      },
      {
        "role": "Kecemerlangan Tingkatan 4 · Penyelaras",
        "members": [
          "GKMP Sains & Matematik"
        ]
      },
      {
        "role": "Kecemerlangan Tingkatan 4 · Setiausaha",
        "members": [
          "Pn. Nur Afifah Suhaimi"
        ]
      },
      {
        "role": "Kecemerlangan Tingkatan 4 · Ahli Jawatankuasa",
        "members": [
          "En. Mohd Nor Afizi Mohamad",
          "Semua Guru T4"
        ]
      },
      {
        "role": "Kecemerlangan Tingkatan 3 · Penyelaras",
        "members": [
          "GKMP Bahasa"
        ]
      },
      {
        "role": "Kecemerlangan Tingkatan 3 · Setiausaha",
        "members": [
          "Pn. Siti Hajar Mustafa"
        ]
      },
      {
        "role": "Kecemerlangan Tingkatan 3 · Ahli Jawatankuasa",
        "members": [
          "En. Mohd Nor Afizi Mohamad",
          "Semua Guru T3"
        ]
      },
      {
        "role": "Kecemerlangan Tingkatan 2 · Penyelaras",
        "members": [
          "GKMP Teknik & Vokasional"
        ]
      },
      {
        "role": "Kecemerlangan Tingkatan 2 · Setiausaha",
        "members": [
          "Pn. Siti Sarah Mohamed Ariffin"
        ]
      },
      {
        "role": "Kecemerlangan Tingkatan 2 · Ahli Jawatankuasa",
        "members": [
          "Pn. Nor Hidayah Ibrahim",
          "Semua Guru T2"
        ]
      },
      {
        "role": "Kecemerlangan Tingkatan 1 · Penyelaras",
        "members": [
          "En. Azizan Hussain"
        ]
      },
      {
        "role": "Kecemerlangan Tingkatan 1 · Setiausaha",
        "members": [
          "Pn. Fatin Amira Awang"
        ]
      },
      {
        "role": "Kecemerlangan Tingkatan 1 · Ahli Jawatankuasa",
        "members": [
          "Pn. Nor Hidayah Ibrahim",
          "Semua Guru T1"
        ]
      }
    ],
    "bidangTugas": [
      "Merancang program kecemerlangan akademik mengikut tingkatan.",
      "Membentuk jawatankuasa khas untuk setiap program.",
      "Berhubungan dengan pihak-pihak tertentu yang akan membantu pelaksanaan program.",
      "Sentiasa memberi pendedahan kepada murid ke arah persiapan awal dan hala tuju.",
      "Menjalankan sesi dialog di antara guru dan ibu bapa serta murid.",
      "Memantau perjalanan program.",
      "Membuat pelaporan program untuk tujuan pendokumentasian."
    ]
  },
  {
    "id": "pbs-pbd",
    "number": "4",
    "title": "Jawatankuasa Pentaksiran Berasaskan Sekolah (PBS) / Pentaksiran Bilik Darjah (PBD)",
    "pillar": "kurikulum",
    "roles": [
      {
        "role": "Pengerusi",
        "members": [
          "Pengetua"
        ]
      },
      {
        "role": "Timb. Pengerusi",
        "members": [
          "Guru Penolong Kanan Pentadbiran"
        ]
      },
      {
        "role": "Naib Pengerusi I",
        "members": [
          "Guru Penolong Kanan HEM"
        ]
      },
      {
        "role": "Naib Pengerusi II",
        "members": [
          "Guru Penolong Kanan Kokurikulum"
        ]
      },
      {
        "role": "Penyelaras",
        "members": [
          "GKMP Teknik & Vokasional"
        ]
      },
      {
        "role": "Setiausaha PBD",
        "members": [
          "Pn. Nor Azean Aziz"
        ]
      },
      {
        "role": "Setiausaha PBS",
        "members": [
          "Pn. Wan Nasihah Wan Ahmad"
        ]
      },
      {
        "role": "Ahli Jawatankuasa",
        "members": [
          "GKMP Sains & Matematik (Pementoran)",
          "GKMP Teknik & Vokasional (Pemantauan)",
          "GKMP Kemanusiaan (Pengesanan)",
          "GKMP Bahasa (Penyelarasan)",
          "Pn. Rohairani Hasan (SUP Pentaksiran Dalaman T1 – T4)",
          "Cik Nurulhasanah Abdul Rahman (SUP/ SU SPM)",
          "Pn. Fatin Amira Awang (PAJSK)",
          "Pn. Siti Zaharah Senik (Psikometrik)",
          "Tn. Hj. Nur Hidayat Shafia (Segak)",
          "Semua Ketua Panitia"
        ]
      }
    ],
    "bidangTugas": [
      "Menyelaraskan PdPc berkaitan PBS/PBD",
      "Memberi pendedahan kepada guru perkara-perkara terkini berkaitan PBS/PBD",
      "Menjaga dan menguruskan bilik dokumentasi PBS/PBD",
      "Menghantar laporan kepada PPD atau JPS jika perlu.",
      "Memastikan fail dan eviden diurus dengan baik"
    ]
  },
  {
    "id": "pentaksiran-peperiksaan",
    "number": "5",
    "title": "Unit Pentaksiran dan Peperiksaan",
    "pillar": "kurikulum",
    "roles": [
      {
        "role": "Pengerusi",
        "members": [
          "Pengetua"
        ]
      },
      {
        "role": "Timb. Pengerusi",
        "members": [
          "Guru Penolong Kanan Pentadbiran"
        ]
      },
      {
        "role": "Naib Pengerusi I",
        "members": [
          "Guru Penolong Kanan HEM"
        ]
      },
      {
        "role": "Naib Pengerusi II",
        "members": [
          "Guru Penolong Kanan Kokurikulum"
        ]
      },
      {
        "role": "Setiausaha I",
        "members": [
          "Cik Nurulhasanah Abdul Rahman (SUP/ SU SPM)"
        ]
      },
      {
        "role": "Setiausaha II",
        "members": [
          "Pn. Rohairani Hasan (Pentaksiran Dalaman T1 – T4)"
        ]
      },
      {
        "role": "Pen. Setiausaha I",
        "members": [
          "Pn. Nor Azean Aziz (PBD)"
        ]
      },
      {
        "role": "Pen. Setiausaha II",
        "members": [
          "Pn. Wan Nasihah Wan Ahmad (PBS)"
        ]
      },
      {
        "role": "Ahli Jawatankuasa",
        "members": [
          "Pn. Maslizaini Mohd Zainudin (UBBM & UMBM SPM)",
          "Pn. Shafika Ameera Salleh (UBBI & UMBI SPM)",
          "En. Asmawi Muhamad (UTQH SPM)",
          "Pn. Norazwar Zahari (Ujian Amali Sains SPM)",
          "En. Syamzulani Mat Jusoh (Ujian Bahasa Arab)",
          "Cik Nur Aqilah Wildani Shaidi (DELF)",
          "En. Azizan Hussain (UPBA Bahasa Cina)",
          "Cik Nurul Najwa Abdullah Sani (UPBA Bahasa Korea)"
        ]
      }
    ],
    "bidangTugas": [
      "Menyediakan jadual waktu peperiksaan dan jadual Pembina Soalan peringkat sekolah.",
      "Menguruskan percetakan, pembahagian dan tempat menyimpan kertas soalan.",
      "Memastikan keselamatan.",
      "Memastikan kertas-kertas soalan diedarkan kepada pengawas peperiksaan sebelum peperiksaan dijalankan dan disusun mengikut: Mata pelajaran, kelas, bilangan murid, tarikh peperiksaan.",
      "Memastikan skema jawapan disediakan oleh ahli panel penggubalan soalan.",
      "Memastikan jadual waktu pemeriksaan kertas jawapan mengikut jangka masa yang ditetapkan.",
      "Memastikan kertas soalan disimpan untuk rujukan.",
      "Menetapkan tarikh perjumpaan ibu bapa dengan guru untuk membincangkan kemajuan murid.",
      "Merancang pelaksanaan semua jenis peperiksaan dalaman (peperiksaan penggal, ujian bulanan, ujian lisan, peperiksaan percubaan dengan menentukan tarikh dan takwim/ jadual waktu peperiksaan.",
      "Menyediakan senarai nama guru yang menyediakan soalan dan memeriksa kertas jawapan setelah ditentukan oleh Panitia Mata Pelajaran.",
      "Mengemaskini stok peralatan peperiksaan.",
      "Menguruskan penyediaan dewan peperiksaan.",
      "Mengurus penyediaan borang kemasukan peperiksaan awam.",
      "Menyediakan senarai nama untuk ujian lisan semua peperiksaan awam.",
      "Menyempurnakan segala borang maklumat yang dikehendaki oleh pihak-pihak tertentu mengenai keputusan peperiksaan.",
      "Menganalisis keputusan-keputusan peperiksaan.",
      "Menjalankan tugas-tugas lain yang diarahkan oleh Pengetua dari semasa ke semasa."
    ]
  },
  {
    "id": "jadual-waktu",
    "number": "6",
    "title": "Unit Persediaan Jadual Waktu dan Guru Ganti",
    "pillar": "kurikulum",
    "roles": [
      {
        "role": "Pengerusi",
        "members": [
          "Pengetua"
        ]
      },
      {
        "role": "Timb. Pengerusi",
        "members": [
          "Guru Penolong Kanan Pentadbiran"
        ]
      },
      {
        "role": "Naib Pengerusi I",
        "members": [
          "Guru Penolong Kanan HEM"
        ]
      },
      {
        "role": "Naib Pengerusi II",
        "members": [
          "Guru Penolong Kanan Kokurikulum"
        ]
      },
      {
        "role": "Setiausaha",
        "members": [
          "En. Mohd Faisal Abdullah (Jadual Waktu Guru)"
        ]
      },
      {
        "role": "Pen. Setiausaha",
        "members": [
          "Pn. Nur Afifah Suhaimi (Jadual Guru Ganti)"
        ]
      },
      {
        "role": "Ahli Jawatankuasa",
        "members": [
          "Semua Guru Kanan",
          "Pn. Norazila Saat",
          "Pn. Nor Atiqah Fatihah Abdullah",
          "Pn. Raja Nurul Syazwani Raja Ahmed",
          "Pn. Siti Sarah Mohamed Ariffin"
        ]
      }
    ],
    "bidangTugas": [
      "Menentukan bilangan kelas dan kelayakan guru.",
      "Menyediakan peruntukan waktu mengajar mengikut mata pelajaran.",
      "Pengagihan mata pelajaran dan bilangan waktu yang sesuai.",
      "Menentukan kesesuaian masa untuk mata pelajaran tertentu.",
      "Menentukan corak jadual waktu yang digunakan seperti jadual waktu anjal.",
      "Membantu Penolong Kanan dalam menentukan guru tingkatan berdasarkan kelas yang diajar.",
      "Memastikan jadual waktu induk dan persendirian disediakan pada waktu ditentukan.",
      "Memastikan salinan jadual waktu dihantar kepada Pengetua dan dipaparkan untuk makluman semua.",
      "Mengkaji keperluan guru pada sesuatu masa berpandukan bilangan mata pelajaran dan opsyen guru mata pelajaran",
      "Merancang dan menyediakan senarai nama guru, mata pelajaran yang diajar, jumlah waktu mengajar dan kelas yang diajar kepada Pengetua untuk kelulusan.",
      "Membuat jadual dan slip guru ganti untuk guru yang tiada di sekolah."
    ]
  },
  {
    "id": "mbmmbi",
    "number": "7",
    "title": "Jawatankuasa MBMMBI",
    "pillar": "kurikulum",
    "roles": [
      {
        "role": "Pengerusi",
        "members": [
          "Pengetua"
        ]
      },
      {
        "role": "Timb. Pengerusi",
        "members": [
          "Guru Penolong Kanan Pentadbiran"
        ]
      },
      {
        "role": "Naib Pengerusi I",
        "members": [
          "Guru Penolong Kanan HEM"
        ]
      },
      {
        "role": "Naib Pengerusi II",
        "members": [
          "Guru Penolong Kanan Kokurikulum"
        ]
      },
      {
        "role": "Penyelaras",
        "members": [
          "GKMP Bahasa"
        ]
      },
      {
        "role": "Setiausaha",
        "members": [
          "Pn. Nor Azdilah Ramli"
        ]
      },
      {
        "role": "Ahli Jawatankuasa",
        "members": [
          "Pn. Maslizaini Mohd Zainudin",
          "Semua Guru BM & BI"
        ]
      }
    ],
    "bidangTugas": [
      "Merancang dan menjalankan program peningkatan.",
      "Menilai dan merancang program penambahbaikan.",
      "Membuat pelaporan untuk tujuan pendokumentasian.",
      "Menetap dan menjalankan program khusus yang berjalan sepanjang tahun."
    ]
  },
  {
    "id": "guru-muda",
    "number": "8",
    "title": "Jawatankuasa Guru Muda (Murid)",
    "pillar": "kurikulum",
    "roles": [
      {
        "role": "Pengerusi",
        "members": [
          "Pengetua"
        ]
      },
      {
        "role": "Timb. Pengerusi",
        "members": [
          "Guru Penolong Kanan Pentadbiran"
        ]
      },
      {
        "role": "Naib Pengerusi I",
        "members": [
          "Guru Penolong Kanan HEM"
        ]
      },
      {
        "role": "Naib Pengerusi II",
        "members": [
          "Guru Penolong Kanan Kokurikulum"
        ]
      },
      {
        "role": "Penyelaras",
        "members": [
          "GKMP Kemanusiaan"
        ]
      },
      {
        "role": "Setiausaha",
        "members": [
          "En. Mohd Ismadi Ismail (Menengah Atas)"
        ]
      },
      {
        "role": "Pen. Setiausaha",
        "members": [
          "Pn. Nor Roziati Mohammad (Menengah Bawah)"
        ]
      },
      {
        "role": "Ahli Jawatankuasa",
        "members": [
          "Semua Guru Kanan",
          "Semua Ketua Panitia",
          "Semua Guru Cemerlang",
          "Semua GBK"
        ]
      }
    ],
    "bidangTugas": [
      "Mengenal pasti dan memilih guru pembimbing yang sesuai.",
      "Menyediakan dokumen yang diperlukan.",
      "Memantau dan membimbing guru baharu."
    ]
  },
  {
    "id": "kurikulum-9-jawatankuasa-highly-immersive-programme-hip",
    "number": "9",
    "title": "Jawatankuasa Highly Immersive Programme (HIP)",
    "pillar": "kurikulum",
    "roles": [
      {
        "role": "Pengerusi",
        "members": [
          "Pengetua"
        ]
      },
      {
        "role": "Timb. Pengerusi",
        "members": [
          "Guru Penolong Kanan Pentadbiran"
        ]
      },
      {
        "role": "Naib Pengerusi I",
        "members": [
          "Guru Penolong Kanan HEM"
        ]
      },
      {
        "role": "Naib Pengerusi II",
        "members": [
          "Guru Penolong Kanan Kokurikulum"
        ]
      },
      {
        "role": "Penyelaras",
        "members": [
          "Guru Kanan Bahasa"
        ]
      },
      {
        "role": "Setiausaha",
        "members": [
          "Pn. Asiah Mohammad"
        ]
      },
      {
        "role": "Ahli Jawatankuasa",
        "members": [
          "Semua Guru Subjek Bahasa Inggeris"
        ]
      }
    ],
    "bidangTugas": [
      "Merancang dan menyelaras pelaksanaan program HIP berdasarkan takwim dan hala tuju sekolah.",
      "Membudayakan penggunaan bahasa Inggeris dalam kalangan warga sekolah, di dalam dan di luar bilik darjah.",
      "Mewujudkan persekitaran sekolah yang kondusif dan imersif bagi menggalakkan penggunaan bahasa Inggeris.",
      "Merancang dan melaksanakan aktiviti pengayaan bahasa Inggeris yang melibatkan murid, guru dan anggota kumpulan pelaksana (AKP).",
      "Meningkatkan keyakinan, penguasaan dan kemahiran komunikasi murid dalam bahasa Inggeris.",
      "Menyelaras program seperti English Day, English Ambassadors dan aktiviti kebahasaan yang lain.",
      "Menjalinkan kerjasama dengan ibu bapa, komuniti dan agensi luar bagi memperkasakan pelaksanaan HIP.",
      "Memantau dan menilai keberkesanan program serta melaksanakan tindakan penambahbaikan.",
      "Mengurus dokumentasi, evidens, penilaian kendiri dan pelaporan pelaksanaan HIP.",
      "Melaksanakan arahan Pengetua dari semasa ke semasa."
    ]
  }
];

export const LINKED_HEM_COMMITTEES: Committee[] = [
  {
    "id": "majlis-hem",
    "number": "1",
    "title": "Majlis Pengurusan Hal Ehwal Murid",
    "pillar": "hem",
    "roles": [
      {
        "role": "Pengerusi",
        "members": [
          "Pengetua"
        ]
      },
      {
        "role": "Timb. Pengerusi",
        "members": [
          "Guru Penolong Kanan HEM"
        ]
      },
      {
        "role": "Naib Pengerusi I",
        "members": [
          "Guru Penolong Kanan Pentadbiran"
        ]
      },
      {
        "role": "Naib Pengerusi II",
        "members": [
          "Guru Penolong Kanan Kokurikulum"
        ]
      },
      {
        "role": "Setiausaha",
        "members": [
          "Pn. Nor Sahaini Mustafa (Penyelaras GBM)"
        ]
      },
      {
        "role": "Pen. Setiausaha",
        "members": [
          "Pn. Fatin Amira bt Awang (Pen. Penyelaras GBM)"
        ]
      },
      {
        "role": "Ahli Jawatankuasa",
        "members": [
          "Semua Guru Kanan",
          "En. Azizan Hussain (Penyelaras T1)",
          "Pn. Maslizaini Mohamad Zainudin (Lembaga Pengurusan Disiplin Murid)",
          "En. Muhammad Fazli Mat Zin (JK Penyiasatan Salah Laku Murid)",
          "Tn. Hj. Nur Hidayat Shafia (JK Intervensi Pencegahan Salah Laku Seksual & Buli)",
          "Pn. Siti Zaharah Senik (JK UBK / JK PRS)",
          "En. Mohd Nor Afizi Mohamad (MPM)",
          "En. Mohd Ismadi Ismail (JK BPP)",
          "En. Syamzulani Mat Jusoh (JK BADAR)",
          "Pn. Nor Azdilah Ramli (JK SPBT)",
          "Pn. Fatin Amira Awang (JK Pendaftaran, Pertukaran & Berhenti Sekolah)",
          "Pn. Hjh. Norazila Saat (JK Kantin)",
          "Pn. Asiah Mohammad (JK Kebajikan Murid: Biasiswa & Bantuan Kewangan)",
          "Pn. Siti Munirah Mansor (JK Kebajikan Murid: Projek Khas)",
          "Pn. Raja Nurul Syazwani Raja Ahmed (JK Kebajikan Murid: BAP & KWAPM / JK PPDa)",
          "Pn. Robiatul Adawiah Ripin (JK KPJ)",
          "Pn. Wan Salawani Wan Sabri (JK Warden)",
          "Pn. Norazwar Zahari (JK 3K)",
          "Pn. Nor Hidayah Ibrahim (JK Kesihatan)",
          "En. Saimizi Othman (JK Keselamatan)",
          "En. Mohd Fairos bin Ibrahim (JK Kebersihan)",
          "Cik Nur Aqilah Wildani Shaidi (Penyelaras Sistem Rumah)",
          "Pn. Hjh. Khadijah Che Mat @ Che Mohamed (JK Pengurusan Kelas)"
        ]
      }
    ],
    "bidangTugas": [
      "Menentukan dasar dan hala tuju HEM.",
      "Menyelaras takwim, program dan semua jawatankuasa HEM.",
      "Mengadakan mesyuarat sekurang-kurangnya empat kali setahun.",
      "Memastikan pematuhan dasar, pekeliling dan SOP KPM.",
      "Mengurus sumber, kewangan, bilik khas dan kemudahan HEM.",
      "Mengurus data, maklumat dan pendigitalan HEM.",
      "Mengenal pasti dan menangani isu berkaitan HEM.",
      "Membina jaringan dan jalinan strategik dengan pihak luar.",
      "Memantau pencapaian KPI, kualiti dan keberkesanan program HEM.",
      "Mengurus dokumentasi, pelaporan, penilaian kendiri dan penambahbaikan HEM.",
      "Melaksanakan arahan Pengetua dari semasa ke semasa."
    ]
  },
  {
    "id": "lembaga-disiplin",
    "number": "2",
    "title": "Lembaga Pengurusan Disiplin Murid",
    "pillar": "hem",
    "roles": [
      {
        "role": "Pengerusi",
        "members": [
          "Pengetua"
        ]
      },
      {
        "role": "Timb. Pengerusi",
        "members": [
          "Guru Penolong Kanan HEM"
        ]
      },
      {
        "role": "Naib Pengerusi I",
        "members": [
          "Guru Penolong Kanan Pentadbiran"
        ]
      },
      {
        "role": "Naib Pengerusi II",
        "members": [
          "Guru Penolong Kanan Kokurikulum"
        ]
      },
      {
        "role": "Setiausaha",
        "members": [
          "Pn. Maslizaini Mohamad Zainudin"
        ]
      },
      {
        "role": "Ketua Guru Disiplin",
        "members": [
          "En. Azizan Hussain"
        ]
      },
      {
        "role": "Pen. Ketua Guru Disiplin I",
        "members": [
          "En. Md. Radzi Abdullah"
        ]
      },
      {
        "role": "Pen. Ketua Guru Disiplin II",
        "members": [
          "Pn. Wan Salawani Wan Sabri"
        ]
      },
      {
        "role": "Pen. Ketua Guru Disiplin III",
        "members": [
          "Tn. Hj. Asmawi Muhamad"
        ]
      },
      {
        "role": "Ahli Jawatankuasa",
        "members": [
          "Semua Penyelaras Tingkatan",
          "En. Ahmad Ashadi Abdullah (Kecemerlangan T5)",
          "Pn. Siti Zaharah Senik (GBK T5)",
          "Pn. Nur Afifah Suhaimi (Kecemerlangan T4)",
          "Pn. Hjh. Siti Hajar Shuhaimi (Kecemerlangan T3)",
          "En. Mohd Nor Afizi Mohamad (GBK T3 & T4)",
          "Pn. Siti Sarah Mohamed Ariffin (Kecemerlangan T2)",
          "Pn. Fatin Amira Awang (Kecemerlangan T1)",
          "Pn. Nor Hidayah Ibrahim (GBK T1 & T2)",
          "En. Mohd Ismadi Ismail (BPP)",
          "Semua Guru Kelas",
          "Semua Mentor",
          "Semua Warden"
        ]
      }
    ],
    "bidangTugas": [
      "Merancang dan menyelaras pengurusan disiplin murid.",
      "Menguatkuasakan peraturan sekolah dan asrama.",
      "Memantau disiplin, sahsiah dan tingkah laku murid.",
      "Mengurus rekod salah laku dan amalan baik dalam SSDM (MOEIS).",
      "Menyelaras program pencegahan, pemeriksaan dan pembudayaan disiplin.",
      "Mengurus aduan dan pengesanan awal salah laku.",
      "Membincangkan kes serta meneliti laporan siasatan, bukti dan keterangan.",
      "Mempertimbangkan dan mengesyorkan tindakan disiplin kepada Pengetua.",
      "Memastikan pematuhan peraturan, pekeliling dan SOP KPM.",
      "Meneliti rayuan untuk pertimbangan pihak berkuasa yang berkenaan.",
      "Menyelaras program pemulihan, intervensi dan tindakan susulan.",
      "Bekerjasama dengan Unit B&K, warden, ibu bapa dan agensi berkaitan.",
      "Mengurus analisis data, dokumentasi, kerahsiaan, pelaporan dan penambahbaikan disiplin.",
      "Mengurus laporan disiplin berkala dan SOP 1:3:7 kepada PPD/JPN/SBP mengikut ketetapan.",
      "Melaksanakan arahan Pengetua dari semasa ke semasa."
    ]
  },
  {
    "id": "hem-3-jawatankuasa-penyiasatan-salah-laku-murid",
    "number": "3",
    "title": "Jawatankuasa Penyiasatan Salah Laku Murid",
    "pillar": "hem",
    "roles": [
      {
        "role": "Pengerusi",
        "members": [
          "Pengetua"
        ]
      },
      {
        "role": "Timb. Pengerusi",
        "members": [
          "Guru Penolong Kanan HEM"
        ]
      },
      {
        "role": "Naib Pengerusi I",
        "members": [
          "Guru Penolong Kanan Pentadbiran"
        ]
      },
      {
        "role": "Naib Pengerusi II",
        "members": [
          "Guru Penolong Kanan Kokurikulum"
        ]
      },
      {
        "role": "Setiausaha",
        "members": [
          "En. Muhammad Fazli Mat Zin"
        ]
      },
      {
        "role": "Pen. Setiausaha",
        "members": [
          "Pn. Siti Munirah Mansor"
        ]
      },
      {
        "role": "Calon Guru Penyiasat",
        "members": [
          "Tn. Hj. Nur Hidayat Shafia",
          "Tn. Hj. Azman Ishak",
          "Cik Nurulhasanah Abdul Rahman",
          "*Pelantikan sebenar dibuat oleh Pengetua mengikut kes; calon tidak boleh mempunyai percanggahan kepentingan atau menganggotai JK Disiplin bagi kes buli dan seksual. Siasatan sekolah tidak menggantikan siasatan pihak berkuasa."
        ]
      }
    ],
    "bidangTugas": [
      "Menjalankan siasatan menyeluruh, telus dan adil terhadap aduan atau kes salah laku murid yang dirujuk oleh Pengetua.",
      "Mengumpul keterangan bertulis, bahan bukti dan maklumat daripada pengadu, mangsa, saksi dan murid terlibat.",
      "Menjaga kerahsiaan dokumen, identiti serta keselamatan murid sepanjang proses siasatan.",
      "Menyediakan laporan siasatan lengkap berdasarkan fakta untuk diserahkan kepada Pengetua dan Lembaga Pengurusan Disiplin Murid.",
      "Mematuhi SOP KPM dan prinsip keadilan asasi (right to be heard) sepanjang proses siasatan.",
      "Bekerjasama dengan warden sekiranya kes berlaku di asrama.",
      "Melaksanakan arahan Pengetua dari semasa ke semasa."
    ]
  },
  {
    "id": "hem-4-jawatankuasa-intervensi-pencegahan-salah-laku-se",
    "number": "4",
    "title": "Jawatankuasa Intervensi Pencegahan Salah Laku Seksual dan Buli",
    "pillar": "hem",
    "roles": [
      {
        "role": "Pengerusi",
        "members": [
          "Pengetua"
        ]
      },
      {
        "role": "Timb. Pengerusi",
        "members": [
          "Guru Penolong Kanan HEM"
        ]
      },
      {
        "role": "Naib Pengerusi I",
        "members": [
          "Guru Penolong Kanan Pentadbiran"
        ]
      },
      {
        "role": "Naib Pengerusi II",
        "members": [
          "Guru Penolong Kanan Kokurikulum"
        ]
      },
      {
        "role": "Setiausaha",
        "members": [
          "Tn. Hj. Nur Hidayat Shafia"
        ]
      },
      {
        "role": "Pen. Setiausaha",
        "members": [
          "Pn. Siti Zaharah Senik"
        ]
      },
      {
        "role": "Ahli Jawatankuasa Guru",
        "members": [
          "En. Md. Radzi Abdullah",
          "En. Syamzulani Mat Jusoh",
          "Pn. Ani Hayati Abu Bakar",
          "Persatuan Ibu Bapa dan Guru (PIBG)",
          "Pegawai Perhubungan Sekolah (PPS)"
        ]
      },
      {
        "role": "Ahli Jawatankuasa Murid",
        "members": [
          "Ketua Pelajar",
          "Timbalan Ketua Pelajar I",
          "Timbalan Ketua Pelajar II",
          "Ketua Pengawas Asrama",
          "Penolong Ketua Pengawas Asrama",
          "Pengerusi PRS",
          "Timbalan Pengerusi PRS",
          "Pengerusi BADAR (Amir)",
          "Timbalan Pengerusi BADAR (Amirah)"
        ]
      }
    ],
    "bidangTugas": [
      "Merancang dan menyelaras program pencegahan dan intervensi.",
      "Melaksanakan kempen kesedaran dan pendidikan keselamatan diri.",
      "Mengenal pasti murid dan lokasi berisiko.",
      "Membudayakan adab pergaulan dan sikap saling menghormati.",
      "Memperkasa saluran aduan yang selamat dan sulit.",
      "Menjalinkan kerjasama dengan warga sekolah, ibu bapa dan agensi luar.",
      "Mengurus pemantauan, penilaian dan pelaporan intervensi.",
      "Melaksanakan arahan Pengetua dari semasa ke semasa.",
      "AJK murid berperanan dalam pendidikan, kesedaran dan rujukan aduan kepada guru; tidak mengendalikan siasatan atau rekod kes sulit."
    ]
  },
  {
    "id": "hem-5-jawatankuasa-unit-bimbingan-dan-kaunseling-ubk",
    "number": "5",
    "title": "Jawatankuasa Unit Bimbingan dan Kaunseling (UBK)",
    "pillar": "hem",
    "roles": [
      {
        "role": "Pengerusi",
        "members": [
          "Pengetua"
        ]
      },
      {
        "role": "Timb. Pengerusi",
        "members": [
          "Guru Penolong Kanan HEM"
        ]
      },
      {
        "role": "Naib Pengerusi I",
        "members": [
          "Guru Penolong Kanan Pentadbiran"
        ]
      },
      {
        "role": "Naib Pengerusi II",
        "members": [
          "Guru Penolong Kanan Kokurikulum"
        ]
      },
      {
        "role": "Setiausaha",
        "members": [
          "Pn. Siti Zaharah Senik"
        ]
      },
      {
        "role": "Ahli Jawatankuasa",
        "members": [
          "En. Mohd Nor Afizi bin Mohamad",
          "Pn. Nor Hidayah Ibrahim"
        ]
      }
    ],
    "bidangTugas": [
      "Mengurus bimbingan dan kaunseling individu serta kelompok.",
      "Mengurus eProfil Murid.",
      "Menyelaras Program Mentor Mentee.",
      "Mengurus Pentaksiran Psikometrik.",
      "Menyelaras Program Minda Sihat.",
      "Mengurus Pembimbing Rakan Sebaya (PRS).",
      "Melaksanakan program pembangunan sahsiah, kerjaya dan motivasi murid.",
      "Melaksanakan program pencegahan, intervensi dan pengurusan krisis.",
      "Mengurus rekod sulit, analisis dan pelaporan B&K.",
      "Melaksanakan arahan Pengetua dari semasa ke semasa."
    ]
  },
  {
    "id": "hem-6-majlis-pemimpin-murid-mpm",
    "number": "6",
    "title": "Majlis Pemimpin Murid (MPM)",
    "pillar": "hem",
    "roles": [
      {
        "role": "Pengerusi",
        "members": [
          "Pengetua"
        ]
      },
      {
        "role": "Timb. Pengerusi",
        "members": [
          "Guru Penolong Kanan HEM"
        ]
      },
      {
        "role": "Naib Pengerusi I",
        "members": [
          "Guru Penolong Kanan Pentadbiran"
        ]
      },
      {
        "role": "Naib Pengerusi II",
        "members": [
          "Guru Penolong Kanan Kokurikulum"
        ]
      },
      {
        "role": "Setiausaha",
        "members": [
          "En. Mohd Nor Afizi Mohamad"
        ]
      },
      {
        "role": "Pen. Setiausaha",
        "members": [
          "Cik Siti Norain Mohamad Azmi"
        ]
      },
      {
        "role": "Ahli Jawatankuasa",
        "members": [
          "Pn. Maslizaini Mohamad Zainudin (SU Disiplin)",
          "En. Mohd Ismadi Ismail (SU BPP)",
          "En. Syamzulani Mat Jusoh (SU BADAR)",
          "Pn. Siti Zaharah Senik (SU PRS)",
          "Pn. Wan Salawani Wan Sabri (SU PA)",
          "Pn. Robiatul Adawiah Ripin (SU PSS)",
          "Pn. Nor Azdilah Ramli (SU SPBT)",
          "En. Muhammad Fazli Mat Zin (SU PST)",
          "Pn. Nor Hidayah Ibrahim (GBK)"
        ]
      }
    ],
    "bidangTugas": [
      "Menyelaras pemilihan, pelantikan dan organisasi Majlis Pemimpin Murid.",
      "Merancang dan melaksanakan program pembangunan kepimpinan murid.",
      "Menyelaras kerjasama antara semua badan kepimpinan murid (BPP, PA, BADAR, PRS, PSS, SPBT, PST).",
      "Menyelaras peranan dan aktiviti setiap badan kepimpinan.",
      "Memantau disiplin, sahsiah dan prestasi pemimpin murid.",
      "Menyelaras mesyuarat dan perjumpaan pemimpin murid.",
      "Membudayakan kepimpinan melalui teladan.",
      "Mengurus penilaian, penghargaan dan pelaporan kepimpinan murid.",
      "Melaksanakan arahan Pengetua dari semasa ke semasa."
    ]
  },
  {
    "id": "hem-7-jawatankuasa-badan-pemimpin-pengawas-bpp",
    "number": "7",
    "title": "Jawatankuasa Badan Pemimpin Pengawas (BPP)",
    "pillar": "hem",
    "roles": [
      {
        "role": "Pengerusi",
        "members": [
          "Pengetua"
        ]
      },
      {
        "role": "Timb. Pengerusi",
        "members": [
          "Guru Penolong Kanan HEM"
        ]
      },
      {
        "role": "Naib Pengerusi I",
        "members": [
          "Guru Penolong Kanan Pentadbiran"
        ]
      },
      {
        "role": "Naib Pengerusi II",
        "members": [
          "Guru Penolong Kanan Kokurikulum"
        ]
      },
      {
        "role": "Setiausaha",
        "members": [
          "En. Mohd Ismadi Ismail (Pengurusan Organisasi & Data)"
        ]
      },
      {
        "role": "Pen. Setiausaha",
        "members": [
          "Pn. Nor Roziati Mohammad (Pemilihan & Pelantikan)"
        ]
      },
      {
        "role": "Ahli Jawatankuasa",
        "members": [
          "En. Mohd Fairos Ibrahim (Jadual Bertugas & Disiplin)",
          "Pn. Ani Hayati Abu Bakar (Pembangunan Kepimpinan)",
          "Cik Nurul Najwa Abdullah Sani (Perhimpunan & Protokol)",
          "Pn. Siti Nurashiken Muhammad (Dokumentasi & Pelaporan)",
          "Pn. Raja Nurul Syazwani Raja Ahmed (Sahsiah, Penilaian & Penghargaan)"
        ]
      }
    ],
    "bidangTugas": [
      "Mengurus pemilihan, pelantikan, organisasi dan jadual bertugas BPP.",
      "Melaksanakan latihan pembangunan kepimpinan.",
      "Membimbing pengawas dalam pengurusan disiplin dan perhimpunan.",
      "Memantau sahsiah, keterampilan dan prestasi pengawas.",
      "Mengurus penilaian, penghargaan dan pelaporan.",
      "Melaksanakan arahan Pengetua dari semasa ke semasa."
    ]
  },
  {
    "id": "hem-8-jawatankuasa-badan-dakwah-dan-rohani-badar",
    "number": "8",
    "title": "Jawatankuasa Badan Dakwah & Rohani (BADAR)",
    "pillar": "hem",
    "roles": [
      {
        "role": "Pengerusi",
        "members": [
          "Pengetua"
        ]
      },
      {
        "role": "Timb. Pengerusi",
        "members": [
          "Guru Penolong Kanan HEM"
        ]
      },
      {
        "role": "Naib Pengerusi I",
        "members": [
          "Guru Penolong Kanan Pentadbiran"
        ]
      },
      {
        "role": "Naib Pengerusi II",
        "members": [
          "Guru Penolong Kanan Kokurikulum"
        ]
      },
      {
        "role": "Setiausaha",
        "members": [
          "En. Syamzulani Mat Jusoh"
        ]
      },
      {
        "role": "Pen. Setiausaha",
        "members": [
          "Pn. Fadhilah Mohd Ariff"
        ]
      },
      {
        "role": "Ahli Jawatankuasa",
        "members": [
          "Semua GKMP",
          "Pn. Noor Azira Abdullah (SUMUR)",
          "Pn. Hjh. Siti Hajar Shuhaimi (Sivik & Amalan Nilai Murni)",
          "Pn. Siti Munirah Mansor (Kalam Nisa’)",
          "Tn. Hj. Asmawi Muhamad (Usrah / Naqib Naqibah)",
          "Guru MP Pendidikan Islam"
        ]
      }
    ],
    "bidangTugas": [
      "Mengurus pemilihan, pelantikan, organisasi dan jadual bertugas BADAR.",
      "Melaksanakan latihan pembangunan kepimpinan.",
      "Menyelaras program dakwah, keagamaan dan kerohanian.",
      "Memantau solat berjemaah serta tugasan imam dan bilal.",
      "Membudayakan al-Quran, tazkirah, ceramah dan usrah serta menyelaras naqib dan naqibah.",
      "Melaksanakan SUMUR, Sivik, Amalan Nilai Murni dan pembudayaan Biah Islamiah.",
      "Memastikan kebersihan, keceriaan dan kelengkapan masjid.",
      "Mengurus pemantauan sahsiah, penilaian, penghargaan dan pelaporan.",
      "Melaksanakan arahan Pengetua dari semasa ke semasa."
    ]
  },
  {
    "id": "hem-9-jawatankuasa-pembimbing-rakan-sebaya-prs",
    "number": "9",
    "title": "Jawatankuasa Pembimbing Rakan Sebaya (PRS)",
    "pillar": "hem",
    "roles": [
      {
        "role": "Pengerusi",
        "members": [
          "Pengetua"
        ]
      },
      {
        "role": "Timb. Pengerusi",
        "members": [
          "Guru Penolong Kanan HEM"
        ]
      },
      {
        "role": "Naib Pengerusi I",
        "members": [
          "Guru Penolong Kanan Pentadbiran"
        ]
      },
      {
        "role": "Naib Pengerusi II",
        "members": [
          "Guru Penolong Kanan Kokurikulum"
        ]
      },
      {
        "role": "Setiausaha",
        "members": [
          "Pn. Siti Zaharah Senik"
        ]
      },
      {
        "role": "Ahli Jawatankuasa",
        "members": [
          "En. Mohd Nor Afizi bin Mohamad",
          "Pn. Nor Hidayah Ibrahim"
        ]
      }
    ],
    "bidangTugas": [
      "Mengurus pemilihan, pelantikan, organisasi dan jadual bertugas PRS.",
      "Melaksanakan latihan kemahiran bimbingan rakan sebaya dan pentauliahan PRS.",
      "Membimbing ahli PRS dalam program sokongan emosi, sahsiah dan rujukan awal murid.",
      "Menyelaras aktiviti PRS bersama Unit B&K.",
      "Mengurus pemantauan sahsiah, penilaian, penghargaan dan pelaporan.",
      "Melaksanakan arahan Pengetua dari semasa ke semasa."
    ]
  },
  {
    "id": "hem-10-jawatankuasa-skim-pinjaman-buku-teks-spbt",
    "number": "10",
    "title": "Jawatankuasa Skim Pinjaman Buku Teks (SPBT)",
    "pillar": "hem",
    "roles": [
      {
        "role": "Pengerusi",
        "members": [
          "Pengetua"
        ]
      },
      {
        "role": "Timb. Pengerusi",
        "members": [
          "Guru Penolong Kanan HEM"
        ]
      },
      {
        "role": "Naib Pengerusi I",
        "members": [
          "Guru Penolong Kanan Pentadbiran"
        ]
      },
      {
        "role": "Naib Pengerusi II",
        "members": [
          "Guru Penolong Kanan Kokurikulum"
        ]
      },
      {
        "role": "Penyelaras",
        "members": [
          "Pn. Nor Azdilah Ramli"
        ]
      },
      {
        "role": "Pen. Penyelaras",
        "members": [
          "Pn. Noor Azira Abdullah"
        ]
      },
      {
        "role": "Ahli Jawatankuasa",
        "members": [
          "Pn. Fauziah Abu Samah",
          "Pn. Nor Atiqah Fatihah Abdullah (T5)",
          "Cik Nur Aqilah Wildani Shaidi (T4)",
          "Pn. Asiah Mohammad (T3)",
          "Pn. Nor Azean Aziz (T2)",
          "Pn. Fadhilah Mohd Ariff (T1)"
        ]
      }
    ],
    "bidangTugas": [
      "Mengurus permohonan, agihan dan pemulangan buku teks.",
      "Mengurus stok, inventori dan pelupusan buku teks.",
      "Memantau penjagaan dan penggunaan buku teks murid.",
      "Mengurus penggantian buku teks yang hilang atau rosak.",
      "Memastikan kebersihan, keceriaan dan keselamatan Bilik Operasi SPBT (BOSS).",
      "Mengurus data, dokumentasi dan pelaporan SPBT.",
      "Melaksanakan arahan Pengetua dari semasa ke semasa."
    ]
  },
  {
    "id": "hem-11-jawatankuasa-pendaftaran-pertukaran-berhenti-sek",
    "number": "11",
    "title": "Jawatankuasa Pendaftaran, Pertukaran & Berhenti Sekolah",
    "pillar": "hem",
    "roles": [
      {
        "role": "Pengerusi",
        "members": [
          "Pengetua"
        ]
      },
      {
        "role": "Timb. Pengerusi",
        "members": [
          "Guru Penolong Kanan HEM"
        ]
      },
      {
        "role": "Naib Pengerusi I",
        "members": [
          "Guru Penolong Kanan Pentadbiran"
        ]
      },
      {
        "role": "Naib Pengerusi II",
        "members": [
          "Guru Penolong Kanan Kokurikulum"
        ]
      },
      {
        "role": "Setiausaha",
        "members": [
          "Pn. Fatin Amira Awang (Pengurusan Organisasi / Majlis Pendaftaran)"
        ]
      },
      {
        "role": "Pen. Setiausaha",
        "members": [
          "Pn. Nor Hidayah Ibrahim (Fail Murid / MSR)"
        ]
      },
      {
        "role": "Ahli Jawatankuasa",
        "members": [
          "Pn. Wan Nasihah Wan Ahmad (Buku Pendaftaran Sekolah)",
          "Pn. Fadhilah Mohd Ariff (Pengurusan Maklumat & Rekod)",
          "Pn. Haslinda Hussin (Koperasi)",
          "Tn. Hj. Azman Ishak (Guru ICT)",
          "Pn. Hjh. Khadijah Che Mat @ Che Mohamed (Pengurusan Kelas)",
          "En. Saimizi Othman (Sukan & Riadah)",
          "Pn. Raja Nurul Syazwani Raja Ahmed (Sistem Rumah)",
          "Semua Guru Tingkatan",
          "Semua GBK",
          "Semua Warden",
          "Semua Mentor",
          "Penyelia Asrama"
        ]
      }
    ],
    "bidangTugas": [
      "Mengurus pendaftaran dan kemasukan murid baharu.",
      "Mengurus pertukaran masuk, keluar dan berhenti sekolah.",
      "Memastikan dokumen dan rekod murid lengkap.",
      "Mengemas kini Buku Daftar Murid dan sistem MOEIS.",
      "Mengurus surat-menyurat dan sijil berhenti sekolah.",
      "Mengurus data, dokumentasi dan pelaporan.",
      "Melaksanakan arahan Pengetua dari semasa ke semasa."
    ]
  },
  {
    "id": "hem-12-jawatankuasa-kantin",
    "number": "12",
    "title": "Jawatankuasa Kantin",
    "pillar": "hem",
    "roles": [
      {
        "role": "Pengerusi",
        "members": [
          "Pengetua"
        ]
      },
      {
        "role": "Timb. Pengerusi",
        "members": [
          "Guru Penolong Kanan HEM"
        ]
      },
      {
        "role": "Naib Pengerusi I",
        "members": [
          "Guru Penolong Kanan Pentadbiran"
        ]
      },
      {
        "role": "Naib Pengerusi II",
        "members": [
          "Guru Penolong Kanan Kokurikulum"
        ]
      },
      {
        "role": "Penyelaras",
        "members": [
          "GKMP Teknik & Vokasional"
        ]
      },
      {
        "role": "Setiausaha",
        "members": [
          "Pn. Hjh. Norazila Saat (Laporan Kendiri / ProKEM)"
        ]
      },
      {
        "role": "Pen. Setiausaha",
        "members": [
          "Pn. Hjh. Khadijah Che Mat @ Che Mohamed (Keceriaan / VIP)"
        ]
      },
      {
        "role": "Ahli Jawatankuasa",
        "members": [
          "Pn. Siti Zaharah Senik (Pilihan Menu / Harga)",
          "En. Md. Radzi Abdullah (Disiplin Murid & Staf Kantin)",
          "En. Mohd Zuki Mat Zin (Aduan Murid / Guru / AKP)",
          "Tn. Hj. Mhd Hulaimi Md Nawi (Keselamatan / Kebersihan)",
          "Ketua Pembantu Tadbir Kanan"
        ]
      }
    ],
    "bidangTugas": [
      "Menyelaras pengurusan kantin serta pematuhan kontrak dan ProKEM.",
      "Memantau penyediaan, kualiti, keselamatan dan harga makanan.",
      "Memastikan kebersihan dan keceriaan kantin.",
      "Memantau mutu perkhidmatan dan layanan pelanggan.",
      "Mengurus aduan, penilaian prestasi dan penambahbaikan.",
      "Mengurus dokumentasi dan laporan kendiri kantin kepada PPD setiap bulan.",
      "Melaksanakan arahan Pengetua dari semasa ke semasa."
    ]
  },
  {
    "id": "hem-13-jawatankuasa-kebajikan-murid",
    "number": "13",
    "title": "Jawatankuasa Kebajikan Murid",
    "pillar": "hem",
    "roles": [
      {
        "role": "Pengerusi",
        "members": [
          "Pengetua"
        ]
      },
      {
        "role": "Timb. Pengerusi",
        "members": [
          "Guru Penolong Kanan HEM"
        ]
      },
      {
        "role": "Naib Pengerusi I",
        "members": [
          "Guru Penolong Kanan Pentadbiran"
        ]
      },
      {
        "role": "Naib Pengerusi II",
        "members": [
          "Guru Penolong Kanan Kokurikulum"
        ]
      },
      {
        "role": "Penyelaras",
        "members": [
          "GKMP Kemanusiaan"
        ]
      },
      {
        "role": "13.1 JK Biasiswa & Bantuan Kewangan · Setiausaha",
        "members": [
          "Pn. Asiah Mohammad"
        ]
      },
      {
        "role": "13.1 JK Biasiswa & Bantuan Kewangan · Pen. Setiausaha",
        "members": [
          "Pn. Siti Zaharah Senik (Lain-Lain Biasiswa)"
        ]
      },
      {
        "role": "13.1 JK Biasiswa & Bantuan Kewangan · Ahli Jawatankuasa",
        "members": [
          "Pn. Fadhilah Mohd Ariff (BKP)",
          "Pn. Siti Sarah Mohamed Ariffin (Sukan)",
          "Pn. Nor Roziati Mohammad (Takaful & Insurans)",
          "Pn. Rohairani Hasan (Zakat, Asnaf & Yatim)",
          "En. Md. Nazarmi Jaafar"
        ]
      },
      {
        "role": "13.2 JK Projek Khas · Setiausaha",
        "members": [
          "Pn. Siti Munirah Mansor"
        ]
      },
      {
        "role": "13.2 JK Projek Khas · Pen. Setiausaha",
        "members": [
          "Pn. Haslinda Hussin"
        ]
      },
      {
        "role": "13.2 JK Projek Khas · Ahli Jawatankuasa",
        "members": [
          "En. Mohd Nor Afizi Mohamad"
        ]
      },
      {
        "role": "13.3 JK BAP & KWAPM · Setiausaha",
        "members": [
          "Pn. Raja Nurul Syazwani Raja Ahmed"
        ]
      },
      {
        "role": "13.3 JK BAP & KWAPM · Pen. Setiausaha",
        "members": [
          "Pn. Wan Nasihah Wan Ahmad"
        ]
      },
      {
        "role": "13.3 JK BAP & KWAPM · Ahli Jawatankuasa",
        "members": [
          "Pn. Ani Hayati Abu Bakar"
        ]
      }
    ],
    "bidangTugas": [
      "Mengenal pasti murid yang layak menerima bantuan.",
      "Mengurus BKP, biasiswa sukan, BAP, KWAPM, projek khas dan bantuan kewangan lain.",
      "Mengurus zakat, asnaf, anak yatim, takaful dan insurans murid.",
      "Menyelaras sumbangan, Tabung Kebajikan Murid dan bantuan musibah.",
      "Memantau kelayakan dan pencapaian penerima biasiswa mengikut syarat.",
      "Mengurus rekod, kewangan, dokumentasi dan pelaporan.",
      "Melaksanakan arahan Pengetua dari semasa ke semasa."
    ]
  },
  {
    "id": "hem-14-jawatankuasa-pendidikan-pencegahan-dadah-ppda",
    "number": "14",
    "title": "Jawatankuasa Pendidikan Pencegahan Dadah (PPDa)",
    "pillar": "hem",
    "roles": [
      {
        "role": "Pengerusi",
        "members": [
          "Pengetua"
        ]
      },
      {
        "role": "Timb. Pengerusi",
        "members": [
          "Guru Penolong Kanan HEM"
        ]
      },
      {
        "role": "Naib Pengerusi I",
        "members": [
          "Guru Penolong Kanan Pentadbiran"
        ]
      },
      {
        "role": "Naib Pengerusi II",
        "members": [
          "Guru Penolong Kanan Kokurikulum"
        ]
      },
      {
        "role": "Setiausaha",
        "members": [
          "Pn. Raja Nurul Syazwani Raja Ahmed"
        ]
      },
      {
        "role": "Pen. Setiausaha",
        "members": [
          "En. Mohd Faisal Abdullah"
        ]
      },
      {
        "role": "Ahli Jawatankuasa",
        "members": [
          "Pn. Nor Azdilah Ramli (Bilik / Lorong / Sudut / Laluan Sumber PPDa)",
          "Pn. Nur Afifah Suhaimi (Aktiviti & Ceramah)"
        ]
      }
    ],
    "bidangTugas": [
      "Merancang dan melaksanakan program PPDa.",
      "Menyelaras kempen pencegahan dadah, rokok, vape, alkohol dan inhalan.",
      "Mengenal pasti dan menyelaras intervensi murid berisiko.",
      "Mengurus Sudut PPDa dan bahan pendidikan pencegahan.",
      "Menjalinkan kerjasama dengan AADK, PDRM dan agensi berkaitan.",
      "Mengurus pemantauan, penilaian, dokumentasi dan pelaporan.",
      "Melaksanakan arahan Pengetua dari semasa ke semasa."
    ]
  },
  {
    "id": "hem-15-jawatankuasa-kelab-pencegahan-jenayah-kpj",
    "number": "15",
    "title": "Jawatankuasa Kelab Pencegahan Jenayah (KPJ)",
    "pillar": "hem",
    "roles": [
      {
        "role": "Pengerusi",
        "members": [
          "Pengetua"
        ]
      },
      {
        "role": "Timb. Pengerusi",
        "members": [
          "Guru Penolong Kanan HEM"
        ]
      },
      {
        "role": "Naib Pengerusi I",
        "members": [
          "Guru Penolong Kanan Pentadbiran"
        ]
      },
      {
        "role": "Naib Pengerusi II",
        "members": [
          "Guru Penolong Kanan Kokurikulum"
        ]
      },
      {
        "role": "Penyelaras",
        "members": [
          "Pn. Robiatul Adawiah Ripin (K)"
        ]
      },
      {
        "role": "Pen. Penyelaras",
        "members": [
          "Tn. Hj. Nur Hidayat Shafia"
        ]
      },
      {
        "role": "Ahli Jawatankuasa",
        "members": [
          "YDP PIBG",
          "Semua GBK",
          "PPS PDRM",
          "Pn. Raja Nurul Syazwani Raja Ahmed"
        ]
      }
    ],
    "bidangTugas": [
      "Merancang dan melaksanakan program pencegahan jenayah.",
      "Mengurus organisasi, keahlian dan aktiviti KPJ.",
      "Melaksanakan kempen kesedaran undang-undang dan keselamatan diri.",
      "Membudayakan disiplin, integriti dan tanggungjawab sosial.",
      "Menjalinkan kerjasama dengan PDRM, Pegawai Perhubungan Sekolah (PPS) dan agensi berkaitan.",
      "Mengurus pemantauan, penilaian, dokumentasi dan pelaporan.",
      "Melaksanakan arahan Pengetua dari semasa ke semasa."
    ]
  },
  {
    "id": "pengurusan-asrama",
    "number": "16",
    "title": "Jawatankuasa Pengurusan Asrama (Pengawas Asrama / PA)",
    "pillar": "hem",
    "roles": [
      {
        "role": "Pengerusi",
        "members": [
          "Pengetua"
        ]
      },
      {
        "role": "Timb. Pengerusi",
        "members": [
          "Guru Penolong Kanan HEM (Ketua Warden)"
        ]
      },
      {
        "role": "Naib Pengerusi I",
        "members": [
          "Guru Penolong Kanan Pentadbiran"
        ]
      },
      {
        "role": "Naib Pengerusi II",
        "members": [
          "Guru Penolong Kanan Kokurikulum"
        ]
      },
      {
        "role": "Setiausaha Warden",
        "members": [
          "Pn. Wan Salawani Wan Sabri"
        ]
      },
      {
        "role": "Pen. Setiausaha Warden",
        "members": [
          "Cik Siti Norain Mohamad Azmi"
        ]
      },
      {
        "role": "Ahli Jawatankuasa",
        "members": [
          "GKMP Teknik & Vokasional",
          "GKMP Sains & Matematik",
          "GKMP Bahasa",
          "GKMP Kemanusiaan",
          "Pn. Nooraini Che Hassan (Penyelia Asrama)",
          "Pn. Nor Azira Fauzi (Penyelia Asrama)"
        ]
      },
      {
        "role": "AJK Pengurusan Asrama",
        "members": [
          "Pn. Wan Salawani Wan Sabri (K)",
          "En. Mohd Ismadi Ismail"
        ]
      },
      {
        "role": "AJK Kebajikan & Keselamatan",
        "members": [
          "En. Md. Radzi Abdullah (K)",
          "Pn. Siti Munirah Mansor"
        ]
      },
      {
        "role": "AJK Kerohanian",
        "members": [
          "Tn. Hj. Asmawi Muhamad (K)",
          "Pn. Siti Munirah Mansor"
        ]
      },
      {
        "role": "AJK Makanan",
        "members": [
          "Cik Nur Aqilah Wildani Shaidi (K)",
          "Cik Nurul Najwa Abdullah Sani"
        ]
      },
      {
        "role": "AJK Kebersihan & Kesihatan",
        "members": [
          "En. Mohd Ismadi Ismail (K)",
          "En. Mohd Faisal Abdullah"
        ]
      },
      {
        "role": "AJK Disiplin & Sahsiah",
        "members": [
          "En. Azizan Hussain (K)",
          "Cik Siti Norain Mohamad Azmi"
        ]
      },
      {
        "role": "AJK Sukan, Riadah & Rekreasi",
        "members": [
          "En. Saimizi Othman (K)",
          "Cik Nur Aqilah Wildani Shaidi"
        ]
      },
      {
        "role": "AJK Akademik",
        "members": [
          "En. Mohd Faisal Abdullah (K)",
          "Cik Nurulhasanah Abdul Rahman"
        ]
      },
      {
        "role": "AJK Anugerah Asrama Terbilang",
        "members": [
          "Cik Nurul Najwa Abdullah Sani (K)",
          "Cik Nurulhasanah Abdul Rahman"
        ]
      },
      {
        "role": "AJK Penginapan & Dobi",
        "members": [
          "Cik Siti Norain Mohamad Azmi (K)",
          "En. Md. Radzi Abdullah"
        ]
      }
    ],
    "bidangTugas": [
      "Menyelaras pengurusan asrama, takwim dan jadual bertugas warden.",
      "Mengurus pendaftaran, orientasi dan rutin harian murid.",
      "Menguruskan Hari Terbuka Asrama.",
      "Kebajikan dan Keselamatan – Mengurus kebajikan, keselamatan, kecemasan, pengangkutan, pulang bermalam dan outing.",
      "Kerohanian – Menyelaras pengimarahan masjid, aktiviti kerohanian dan pembudayaan Biah Islamiah.",
      "Makanan – Memantau kualiti, kuantiti, kebersihan makanan, pematuhan kontrak dan Makan Beradab.",
      "Kebersihan dan Kesihatan – Menyelaras 3K, pemeriksaan kamar, kesihatan murid dan pengurusan bilik sakit.",
      "Disiplin dan Sahsiah – Menguatkuasakan peraturan asrama, roll call, pemeriksaan disiplin dan pembangunan sahsiah.",
      "Sukan, Riadah dan Rekreasi – Menyelaras aktiviti riadah dan pertandingan antara rumah.",
      "Akademik – Memantau kelas persediaan dan program kecemerlangan akademik asrama.",
      "Anugerah Asrama Terbilang (AAT) – Menyelaras AAT, Sistem Rumah, piawaian kualiti asrama dan pelaporan biro.",
      "Penginapan dan Dobi – Mengurus penempatan murid, kelengkapan kamar, kemudahan asrama dan perkhidmatan dobi.",
      "Menyelaras kepimpinan pengawas asrama dan program pembangunan murid.",
      "Mengurus mesyuarat, kewangan, dokumentasi, pelaporan dan penambahbaikan.",
      "Melaksanakan arahan Pengetua dari semasa ke semasa."
    ]
  },
  {
    "id": "jk-3k",
    "number": "17",
    "title": "Jawatankuasa Pengurusan Kebersihan, Kesihatan dan Keselamatan (3K)",
    "pillar": "hem",
    "roles": [
      {
        "role": "Pengerusi",
        "members": [
          "Pengetua"
        ]
      },
      {
        "role": "Timb. Pengerusi",
        "members": [
          "Guru Penolong Kanan HEM"
        ]
      },
      {
        "role": "Naib Pengerusi I",
        "members": [
          "Guru Penolong Kanan Pentadbiran"
        ]
      },
      {
        "role": "Naib Pengerusi II",
        "members": [
          "Guru Penolong Kanan Kokurikulum"
        ]
      },
      {
        "role": "Penyelaras",
        "members": [
          "GKMP Kemanusiaan"
        ]
      },
      {
        "role": "Setiausaha",
        "members": [
          "Pn. Norazwar Zahari"
        ]
      },
      {
        "role": "Pen. Setiausaha",
        "members": [
          "Pn. Nor Azean Aziz"
        ]
      },
      {
        "role": "Ahli Jawatankuasa",
        "members": [
          "Semua Guru Kanan",
          "Wakil PIBG",
          "Wakil Murid",
          "Pegawai Perhubungan Sekolah (PDRM)"
        ]
      },
      {
        "role": "17.1 JK Kebersihan · Setiausaha",
        "members": [
          "En. Mohd Fairos bin Ibrahim"
        ]
      },
      {
        "role": "17.1 JK Kebersihan · Pen. Setiausaha",
        "members": [
          "Pn. Robiatul Adawiah Ripin"
        ]
      },
      {
        "role": "17.1 JK Kebersihan · Ahli Jawatankuasa",
        "members": [
          "Pn. Siti Sarah Mohamed Ariffin",
          "Pn. Noor Suzieana Abdul Halim (KPT)",
          "Kontraktor Kebersihan"
        ]
      },
      {
        "role": "17.2 JK Kesihatan · Setiausaha",
        "members": [
          "Pn. Nor Hidayah Ibrahim"
        ]
      },
      {
        "role": "17.2 JK Kesihatan · Pen. Setiausaha",
        "members": [
          "Tn. Hj. Nur Hidayat Shafia"
        ]
      },
      {
        "role": "17.2 JK Kesihatan · Ahli Jawatankuasa",
        "members": [
          "Pn. Nor Atiqah Fatihah Abdullah",
          "Pn. Noor Suzieana Abdul Halim (KPT)"
        ]
      },
      {
        "role": "17.3 JK Keselamatan · Setiausaha",
        "members": [
          "En. Saimizi Othman"
        ]
      },
      {
        "role": "17.3 JK Keselamatan · Pen. Setiausaha",
        "members": [
          "En. Mohd Faisal Abdullah"
        ]
      },
      {
        "role": "17.3 JK Keselamatan · Ahli Jawatankuasa",
        "members": [
          "En. Mohd Zuki Mat Zin",
          "Tn. Hj. Mhd Hulaimi Md Nawi",
          "Pengawal Keselamatan"
        ]
      }
    ],
    "bidangTugas": [
      "[Kebersihan & Keceriaan]",
      "Merancang dan menyelaras program kebersihan, keceriaan, kelestarian dan gotong-royong sekolah serta asrama.",
      "Memantau kebersihan bilik darjah, tandas, bilik khas, kantin dan kawasan sekolah.",
      "Memantau prestasi kontraktor kebersihan serta pengurusan sisa pepejal dan kitar semula.",
      "[Kesihatan]",
      "Menyelaras program pendidikan dan penjagaan kesihatan.",
      "Menyelaras pemeriksaan kesihatan, rawatan pergigian dan imunisasi.",
      "Mengurus bilik sakit, sudut kesihatan, peti pertolongan cemas dan rekod kesihatan.",
      "Menyelaras tatacara dan jadual penghantaran murid sakit ke klinik atau hospital.",
      "Menyelaras pencegahan, kawalan dan pelaporan penyakit berjangkit serta keracunan makanan.",
      "Menyediakan analisis dan pelaporan kesihatan bulanan.",
      "[Keselamatan]",
      "Menyediakan dasar dan Pelan Tindakan Keselamatan sekolah dan asrama.",
      "Menyelaras tujuh bidang fokus Sekolah Selamat dan SPKS.",
      "Mengenal pasti risiko serta memantau keselamatan murid, aktiviti dan prasarana.",
      "Memantau kawalan keluar masuk, pelawat, lalu lintas dan prestasi pengawal keselamatan.",
      "Menyelaras pelan kecemasan, latihan kebakaran dan pengurusan bencana.",
      "Memastikan peralatan keselamatan berfungsi serta melaporkan kerosakan dan isu keselamatan.",
      "Tugas bersama semua JK: Melaksanakan arahan Pengetua dari semasa ke semasa."
    ]
  },
  {
    "id": "sistem-rumah",
    "number": "18",
    "title": "Jawatankuasa Sistem Rumah",
    "pillar": "hem",
    "roles": [
      {
        "role": "Pengerusi",
        "members": [
          "Pengetua"
        ]
      },
      {
        "role": "Timb. Pengerusi",
        "members": [
          "Guru Penolong Kanan HEM"
        ]
      },
      {
        "role": "Naib Pengerusi I",
        "members": [
          "Guru Penolong Kanan Pentadbiran"
        ]
      },
      {
        "role": "Naib Pengerusi II",
        "members": [
          "Guru Penolong Kanan Kokurikulum"
        ]
      },
      {
        "role": "Penyelaras",
        "members": [
          "Cik Nur Aqilah Wildani Shaidi"
        ]
      },
      {
        "role": "Pen. Penyelaras",
        "members": [
          "Cik Nurul Najwa Abdullah Sani"
        ]
      },
      {
        "role": "Ahli Jawatankuasa",
        "members": [
          "Semua GKMP",
          "Semua Ketua Guru Rumah",
          "Semua Penolong Ketua Guru Rumah",
          "Pn. Shafika Ameera Salleh (SU Kurikulum)",
          "Pn. Nor Sahaini Mustafa (SU HEM)",
          "Pn. Siti Nurashiken Muhammad (SU Kokurikulum)",
          "Pn. Maslizaini Mohamad Zainudin (SU Disiplin)",
          "Pn. Norazwar Zahari (SU 3K)",
          "Pn. Wan Salawani Wan Sabri (SU Warden)",
          "Cik Nurulhasanah Abdul Rahman (Infomurid)",
          "Semua Guru Rumah (Mentor)"
        ]
      }
    ],
    "bidangTugas": [
      "Merancang dan menyelaras takwim serta pelaksanaan Sistem Rumah.",
      "Mengurus organisasi dan penempatan guru serta murid mengikut Rumah.",
      "Melaksanakan latihan kepimpinan Ketua Rumah, Penolong Ketua Rumah, Ketua Kamar dan Ketua Tingkatan.",
      "Menyelaras aktiviti Akademik, Kokurikulum, Sahsiah dan 3K.",
      "Memperkasa Sistem Keluargaku / Mentor Mentee.",
      "Mengurus pemarkahan, merit dan kedudukan Rumah.",
      "Mengemas kini rekod murid dalam INFOMURID dan MOEIS.",
      "Menyelaras keceriaan papan kenyataan Rumah di kantin.",
      "Mengurus penganugerahan Sistem Rumah dan Majlis Anugerah Asrama Gemilang dan MaCe.",
      "Mengurus pemantauan, penilaian, dokumentasi dan pelaporan.",
      "Melaksanakan arahan Pengetua dari semasa ke semasa."
    ]
  },
  {
    "id": "hem-19-jawatankuasa-pengurusan-kelas",
    "number": "19",
    "title": "Jawatankuasa Pengurusan Kelas",
    "pillar": "hem",
    "roles": [
      {
        "role": "Pengerusi",
        "members": [
          "Pengetua"
        ]
      },
      {
        "role": "Timb. Pengerusi",
        "members": [
          "Guru Penolong Kanan HEM"
        ]
      },
      {
        "role": "Naib Pengerusi I",
        "members": [
          "Guru Penolong Kanan Pentadbiran"
        ]
      },
      {
        "role": "Naib Pengerusi II",
        "members": [
          "Guru Penolong Kanan Kokurikulum"
        ]
      },
      {
        "role": "Penyelaras",
        "members": [
          "Pn. Hjh. Khadijah Che Mat @ Che Mohamed"
        ]
      },
      {
        "role": "Pen. Penyelaras",
        "members": [
          "Semua Penyelaras Tingkatan"
        ]
      },
      {
        "role": "Ahli Jawatankuasa",
        "members": [
          "Semua Guru Kelas"
        ]
      }
    ],
    "bidangTugas": [
      "Menyelaras pengurusan guru kelas, organisasi kelas, jadual waktu dan jadual bertugas.",
      "Mengurus data, maklumat, fail peribadi dan rekod kehadiran murid.",
      "Menyelaras surat amaran ponteng dan intervensi murid berisiko cicir.",
      "Memantau disiplin, sahsiah, kesihatan dan kebajikan murid.",
      "Menyelaras pengurusan masalah pembelajaran dan laporan kemajuan murid.",
      "Menyelaras rekod pentaksiran dan pengesahan calon bersama Unit Kurikulum.",
      "Menyelaras 3K, keceriaan, sudut informasi dan kelas kondusif.",
      "Memantau inventori, kemudahan, keselamatan perabot dan pelaporan kerosakan.",
      "Menyelaras pengurusan SPBT, biasiswa dan bantuan murid.",
      "Menyelaras kutipan, rekod dan penyerahan bayaran yang dibenarkan.",
      "Menyelaras urusan pendaftaran, pertukaran, sijil berhenti sekolah dan surat akuan.",
      "Menyelaras komunikasi dan perhubungan dengan ibu bapa.",
      "Mengurus penilaian, penghargaan, dokumentasi dan pelaporan.",
      "Melaksanakan arahan Pengetua dari semasa ke semasa."
    ]
  },
  {
    "id": "hem-20-jawatankuasa-pengurusan-gbm",
    "number": "20",
    "title": "Jawatankuasa Pengurusan Guru Bertugas Mingguan (GBM)",
    "pillar": "hem",
    "roles": [
      {
        "role": "Pengerusi",
        "members": [
          "Pengetua"
        ]
      },
      {
        "role": "Timb. Pengerusi",
        "members": [
          "Guru Penolong Kanan HEM"
        ]
      },
      {
        "role": "Naib Pengerusi I",
        "members": [
          "Guru Penolong Kanan Pentadbiran"
        ]
      },
      {
        "role": "Naib Pengerusi II",
        "members": [
          "Guru Penolong Kanan Kokurikulum"
        ]
      },
      {
        "role": "Penyelaras",
        "members": [
          "Setiausaha Unit HEM"
        ]
      },
      {
        "role": "Pen. Penyelaras",
        "members": [
          "Pen. Setiausaha Unit HEM"
        ]
      },
      {
        "role": "Ahli Jawatankuasa",
        "members": [
          "Semua Ketua Guru Bertugas Mingguan",
          "Semua Guru Bertugas Mingguan"
        ]
      }
    ],
    "bidangTugas": [
      "Menyelaras jadual, fokus tugasan dan pertukaran GBM dengan makluman penyelaras.",
      "Memastikan semua ahli GBM bertugas setiap hari, 7.10 pagi hingga 4.30 petang, sepanjang minggu bertugas.",
      "Memantau ketepatan masa, disiplin, sahsiah, kebajikan dan keselamatan murid.",
      "Menyelaras perhimpunan rasmi, perhimpunan harian dan pengumuman.",
      "Memantau kebersihan kelas, tandas, kantin, bilik khas dan persekitaran sekolah.",
      "Memantau disiplin murid di kantin dan sepanjang waktu rehat.",
      "Mengurus murid sakit, makluman ibu bapa, rekod dan surat pengesahan sebelum rujukan rawatan.",
      "Memantau aktiviti persekolahan dan solat Zuhur berjemaah.",
      "Memantau penutupan lampu, kipas, tingkap, suis elektrik dan pili air.",
      "Melaporkan kerosakan, risiko keselamatan dan insiden kepada pentadbir.",
      "Merekod ketidakhadiran guru, murid sakit/pulang awal, aktiviti dan tindakan; membentangkan rumusan pada awal minggu berikutnya.",
      "Melaksanakan arahan Pengetua dari semasa ke semasa."
    ]
  }
];

export const LINKED_KOKURIKULUM_COMMITTEES: Committee[] = [
  {
    "id": "majlis-kokurikulum",
    "number": "1",
    "title": "Majlis Pengurusan Kokurikulum",
    "pillar": "kokurikulum",
    "roles": [
      {
        "role": "Pengerusi",
        "members": [
          "Pengetua"
        ]
      },
      {
        "role": "Timb. Pengerusi",
        "members": [
          "Guru Penolong Kanan Kokurikulum"
        ]
      },
      {
        "role": "Naib Pengerusi I",
        "members": [
          "Guru Penolong Kanan Pentadbiran"
        ]
      },
      {
        "role": "Naib Pengerusi II",
        "members": [
          "Guru Penolong Kanan HEM"
        ]
      },
      {
        "role": "Setiausaha",
        "members": [
          "Pn. Siti Nurashiken Muhammad"
        ]
      },
      {
        "role": "Pen. Setiausaha",
        "members": [
          "Pn. Nor Azean Aziz"
        ]
      },
      {
        "role": "Ahli Jawatankuasa",
        "members": [
          "Semua GKMP",
          "Pn. Fatin Amira Awang (Penyelaras PAJSK)",
          "En. Saimizi Othman (SU Sukan)",
          "Pn. Norazwar Zahari (Persijilan & Testimonial)",
          "Pn. Nor Atiqah Fatihah Abdullah (Badan Redaksi Nukleus)",
          "En. Md Radzi Abdullah (PIKeBM)",
          "Pn. Haslinda Hussin (Koperasi Sains Machang Berhad)",
          "Pn. Siti Zaharah Senik (Aktiviti Pasca UASA)",
          "En. Md. Radzi Abdullah (Penyelaras Unit Beruniform)",
          "Pn. Robiatul Adawiah Ripin (Penyelaras Kelab & Persatuan)",
          "Tn. Hj. Nur Hidayat Shafia (Penyelaras Sukan & Permainan)",
          "Semua Ketua Guru Penasihat Unit Beruniform",
          "Semua Ketua Guru Penasihat Kelab & Persatuan",
          "Semua Ketua Guru Penasihat Sukan & Permainan"
        ]
      }
    ],
    "bidangTugas": [
      "Merupakan Guru Penggerak Utama bagi memastikan semua kelab/ persatuan dan badan berunifom dapat bergiat aktif sepanjang tahun.",
      "Sentiasa menjalin kerjasama yang baik dengan pentadbir sekolah dan guru-guru penasihat kelab/ persatuan/ badan berunifom yang berada di bawah kawalannya.",
      "Bekerjasama dengan guru-guru penasihat dalam merancang dan melaksanakan aktiviti berdasar bidang tugas masing-masing.",
      "Mempunyai Sistem Rekod Pemantauan yang kemas dan berkesan bagi memantau keberkesanan aktiviti kelab/ persatuan/ badan berunifom di bawah kawalan masing-masing.",
      "Mengatur rancangan/ jadual sekolah yang sesuai dengan rancangan PPD sepanjang tahun.",
      "Membantu GPK Kokurikulum dan Setiausaha Kokurikulum membahagikan murid mengikut unit masing-masing.",
      "Membantu Setiausaha Kokurikulum menetapkan guru penasihat bagi setiap unit dan membuat pembahagian tugas.",
      "Mengenal pasti murid yang berpotensi untuk mewakili sekolah.",
      "Mengenal pasti murid yang layak mendapat bantuan uniform.",
      "Membantu GPK Kokurikulum dan Setiausaha Kokurikulum menyelaraskan kegiatan latihan dan pertandingan antara kelab/persatuan dan sekolah supaya sesuai dengan hari,masa dan tempat.",
      "Membantu Setiausaha Kokurikulum menyelaras tempat dan keperluan untuk acara-acara anjuran sekolah, daerah dan negeri.",
      "Membantu dan menyelaras penyertaan sekolah dalam kegiatan-kegiatan yang disertai oleh unit masing-masing.",
      "Membantu Setiausaha Kokurikulum memastikan segala aktiviti kokurikulum direkodkan.",
      "Tugas-tugas lain yang diarahkan oleh Pengetua dari semasa ke semasa."
    ]
  },
  {
    "id": "pembangunan-sukan",
    "number": "2",
    "title": "Jawatankuasa Pembangunan Sukan Sekolah",
    "pillar": "kokurikulum",
    "roles": [
      {
        "role": "Penaung",
        "members": [
          "Pengarah Pendidikan Negeri"
        ]
      },
      {
        "role": "Penasihat",
        "members": [
          "Pejabat Pendidikan Daerah"
        ]
      },
      {
        "role": "Pengerusi Utama",
        "members": [
          "Pengetua"
        ]
      },
      {
        "role": "JK Kecil Pembangunan Fizikal Sukan Sekolah",
        "members": [
          "Pengerusi: Penolong Kanan Kokurikulum"
        ]
      },
      {
        "role": "JK Kecil Penggalakan Sukan",
        "members": [
          "Pengerusi: Penolong Kanan Pentadbiran"
        ]
      },
      {
        "role": "JK Kecil Sumbr Manusia",
        "members": [
          "Pengerusi: Penolong Kanan Hal Ehwal Murid"
        ]
      },
      {
        "role": "JK Kecil Pemantauan & Penilaian",
        "members": [
          "Pengerusi: GKMP Teknik Vokasional"
        ]
      },
      {
        "role": "JK Kecil Peningkatan",
        "members": [
          "Pengerusi: GKMP Sains Matematik"
        ]
      },
      {
        "role": "JK Kecil Kewangan",
        "members": [
          "Pengerusi: YDP PIBG"
        ]
      },
      {
        "role": "JK Kecil Teknikal",
        "members": [
          "Pengerusi: NYDP PIBG"
        ]
      },
      {
        "role": "Ahli",
        "members": [
          "Semua Guru Kanan",
          "Semua Ketua Guru Sukan & Permainan",
          "Semua Ketua Guru Rumah"
        ]
      }
    ],
    "bidangTugas": [
      "Mengatur rancangan/ jadual sekolah yang sesuai dengan rancangan MSSD, MSS (P) dan MSSM sepanjang tahun",
      "Membahagikan murid mengikut rumah sukan.",
      "Membantu Pengetua dan GPK Kokurikulum menetapkan guru rumah sukan serta membahagikan tugas sukan kepada guru.",
      "Menyelaraskan kegiatan latihan dan pertandingan antara rumah dan sekolah supaya sesuai dengan hari, masa, tempat, gelanggang dan padang.",
      "Menentukan gelanggang dan padang permainan adalah mengikut ukuran betul.",
      "Mengatur rancangan lengkap untuk kejohanan olahraga tahunan sekolah.",
      "Membantu menyediakan anggaran perbelanjaan sukan untuk tahun berkenaan.",
      "Membantu dan menyelaras penyertaan sekolah dalam kegiatan-kegiatan sukan yang dianjurkan oleh badan-badan sukan sekolah yang lain.",
      "Mengawal dan menjaga alat sukan dengan keadaan yang baik",
      "Mengemas kini buku stok sukan.",
      "Mengatur pengangkutan dan kenaikan untuk pasukan sekolah sekiranya perlu.",
      "Mencadangkan peralatan-peralatan dan kemudahan-kemudahan yang patut dibeli dan diperbaiki oleh sekolah mengikut keutamaan.",
      "Tugas-tugas lain yang diarahkan oleh Pengetua dari semasa ke semasa.",
      "Menjadi setiausaha bagi setiap mesyuarat berkaitan dengan sukan dan permainan."
    ]
  },
  {
    "id": "jk-sukan",
    "number": "3",
    "title": "Jawatankuasa Sukan",
    "pillar": "kokurikulum",
    "roles": [
      {
        "role": "Pengerusi",
        "members": [
          "Pengetua"
        ]
      },
      {
        "role": "Timb. Pengerusi",
        "members": [
          "Guru Penolong Kanan Kokurikulum"
        ]
      },
      {
        "role": "Naib Pengerusi I",
        "members": [
          "Guru Penolong Kanan Pentadbiran"
        ]
      },
      {
        "role": "Naib Pengerusi II",
        "members": [
          "Guru Penolong Kanan HEM"
        ]
      },
      {
        "role": "Setiausaha",
        "members": [
          "En. Saimizi Othman"
        ]
      },
      {
        "role": "Pen. Setiausaha",
        "members": [
          "Tn. Hj. Nur Hidayat Shafia"
        ]
      },
      {
        "role": "Ahli Jawatankuasa",
        "members": [
          "Semua Guru Kanan",
          "Semua Ketua Guru Sukan & Permainan",
          "Semua Ketua Guru Rumah"
        ]
      }
    ],
    "bidangTugas": [
      "Mengatur rancangan/ jadual sekolah yang sesuai dengan rancangan MSSD, MSS (P) dan MSSM sepanjang tahun",
      "Membahagikan murid mengikut rumah sukan.",
      "Membantu Pengetua dan GPK Kokurikulum menetapkan guru rumah sukan serta membahagikan tugas sukan kepada guru.",
      "Menyelaraskan kegiatan latihan dan pertandingan antara rumah dan sekolah supaya sesuai dengan hari, masa, tempat, gelanggang dan padang.",
      "Menentukan gelanggang dan padang permainan adalah mengikut ukuran betul.",
      "Mengatur rancangan lengkap untuk kejohanan olahraga tahunan sekolah.",
      "Membantu menyediakan anggaran perbelanjaan sukan untuk tahun berkenaan.",
      "Membantu dan menyelaras penyertaan sekolah dalam kegiatan-kegiatan sukan yang dianjurkan oleh badan-badan sukan sekolah yang lain.",
      "Mengawal dan menjaga alat sukan dengan keadaan yang baik",
      "Mengemas kini buku stok sukan.",
      "Mengatur pengangkutan dan kenaikan untuk pasukan sekolah sekiranya perlu.",
      "Mencadangkan peralatan-peralatan dan kemudahan-kemudahan yang patut dibeli dan diperbaiki oleh sekolah mengikut keutamaan.",
      "Tugas-tugas lain yang diarahkan oleh Pengetua dari semasa ke semasa.",
      "Menjadi setiausaha bagi setiap mesyuarat berkaitan dengan sukan dan permainan."
    ]
  },
  {
    "id": "pajsk",
    "number": "4",
    "title": "Jawatankuasa Penilaian & Maklumat Kokurikulum (PAJSK)",
    "pillar": "kokurikulum",
    "roles": [
      {
        "role": "Pengerusi",
        "members": [
          "Pengetua"
        ]
      },
      {
        "role": "Timb. Pengerusi",
        "members": [
          "Guru Penolong Kanan Kokurikulum"
        ]
      },
      {
        "role": "Naib Pengerusi I",
        "members": [
          "Guru Penolong Kanan Pentadbiran"
        ]
      },
      {
        "role": "Naib Pengerusi II",
        "members": [
          "Guru Penolong Kanan HEM"
        ]
      },
      {
        "role": "Setiausaha",
        "members": [
          "Pn. Fatin Amira Awang (T4 & T5)"
        ]
      },
      {
        "role": "Pen. Setiausaha",
        "members": [
          "Pn. Ani Hayati Abu Bakar (T1 – T3)"
        ]
      },
      {
        "role": "Ahli Jawatankuasa",
        "members": [
          "GKMP Kemanusiaan (Penyelaras T5)",
          "GKMP Sains & Matematik (Penyelaras T4)",
          "GKMP Bahasa (Penyelaras T3)",
          "GKMP Teknik & Vokasional (Penyelaras T2)",
          "En. Azizan Hussain (Penyelaras T1)"
        ]
      }
    ],
    "bidangTugas": [
      "Mengadakan mesyuarat Jawatankuasa sekurang-kurangnya 2 kali setahun.",
      "Memastikan guru-guru penasihat setiap unit dapat menyelesaikan tugas mengikut jadual.",
      "Menguruskan markah penilaian kokurikulum setiap orang murid berdasarkan markah-markah daripada setiap unit.",
      "Menyempurnakan analisis markah bagi setiap unit dan setiap tingkatan.",
      "Menyerahkan dan menghantar markah penilaian kokurikulum ke JPN atau pihak yang berkaitan mengikut tarikh.",
      "Menyediakan laporan bertulis dan mengemukakan laporan kepada Pengetua."
    ]
  },
  {
    "id": "persijilan-testimonial",
    "number": "5",
    "title": "Jawatankuasa Persijilan dan Testimonial",
    "pillar": "kokurikulum",
    "roles": [
      {
        "role": "Pengerusi",
        "members": [
          "Pengetua"
        ]
      },
      {
        "role": "Timb. Pengerusi",
        "members": [
          "Guru Penolong Kanan Kokurikulum"
        ]
      },
      {
        "role": "Naib Pengerusi I",
        "members": [
          "Guru Penolong Kanan Pentadbiran"
        ]
      },
      {
        "role": "Naib Pengerusi II",
        "members": [
          "Guru Penolong Kanan HEM"
        ]
      },
      {
        "role": "Setiausaha",
        "members": [
          "Pn. Norazwar Zahari"
        ]
      },
      {
        "role": "Ahli Jawatankuasa",
        "members": [
          "Semua Guru T5",
          "En. Md Nazarmi Jaafar"
        ]
      }
    ],
    "bidangTugas": [
      "Mendapatkan maklumat terkini murid Tingkatan 5.",
      "Menyelaras dan menyediakan sijil berhenti/testimonial murid.",
      "Menyerahkan sijil berhenti/testimonial murid."
    ]
  },
  {
    "id": "redaksi-nukleus",
    "number": "6",
    "title": "Jawatankuasa Penerbitan Badan Redaksi Nukleus Sekolah",
    "pillar": "kokurikulum",
    "roles": [
      {
        "role": "Pengerusi",
        "members": [
          "Pengetua"
        ]
      },
      {
        "role": "Timb. Pengerusi",
        "members": [
          "Guru Penolong Kanan Kokurikulum"
        ]
      },
      {
        "role": "Naib Pengerusi I",
        "members": [
          "Guru Penolong Kanan Pentadbiran"
        ]
      },
      {
        "role": "Naib Pengerusi II",
        "members": [
          "Guru Penolong Kanan HEM"
        ]
      },
      {
        "role": "Setiausaha",
        "members": [
          "Pn. Nor Atiqah Fatihah Abdullah"
        ]
      },
      {
        "role": "Ahli Jawatankuasa",
        "members": [
          "Pn. Nor Azdilah Ramli (Editor BM)",
          "Pn. Fatin Amira Awang (Editor BI)",
          "En. Muhammad Fazli Mat Zin (Fotografi)",
          "En. Mohd Faisal Abdullah (Fotografi)",
          "En. Azizan Hussain (BC)",
          "Cik Nurul Aqilah Wildani Shaidi (BP)",
          "En. Syamzulani Mat Jusoh (BA)",
          "Pn. Fadhilah Mohd Ariff (Pengurusan Data & Maklumat)",
          "Pn. Wan Salawani Wan Sabri (Dokumentasi Asrama)",
          "Pn. Nooraini Che Hassan (Iklan)",
          "Pn. Noor Suzieana Abdul Halim (Iklan)",
          "Pn. Asma Laili Ahmad (Iklan)",
          "Pn. Nur Azira Fauzi (Iklan)",
          "Pn. Aslina Yusoff (Iklan)"
        ]
      }
    ],
    "bidangTugas": [
      "Membentuk biro-biro untuk tugas khas penerbitan Majalah Sekolah.",
      "Berbincang dengan pihak pengurusan untuk menentukan dasar mengenai percetakan, kandungan dan lain-lain aspek Majalah Sekolah.",
      "Menentukan mutu dan bentuk majalah.",
      "Merancang jadual kerja awal tahun sehingga Majalah Sekolah diterbit dan diedarkan.",
      "Menyediakan anggaran belanjawan penerbitan majalah.",
      "Menguruskan segala surat-menyurat yang diperlukan serta kata-kata aluan dan individu tertentu.",
      "Mengumpul dan menyunting segala rekod, laporan aktiviti dan kegiatan sekolah untuk dimuatkan ke dalam majalah.",
      "Mengumpul, menilai dan memilih segala jenis sumbangan kreatif guru dan pelajar.",
      "Mendapatkan seberapa banyak iklan sebagai satu sumber kewangan.",
      "Mengumpul dan memilih gambar-gambar yang sesuai untuk dimuatkan dalam majalah.",
      "Mengurus penghantaran bahan cetakan kepada pihak pencetak dan bertanggungjawab menyemak kandungannya dari segi format, bahan dan isi sehingga sempurna.",
      "Menguruskan penyerahan majalah kepada pelajar, guru, pengiklan dan lain-lain agensi yang difikirkan perlu."
    ]
  },
  {
    "id": "kawad-perkhemahan",
    "number": "7",
    "title": "Jawatankuasa Pertandingan Kawad Kaki & Perkhemahan Agung",
    "pillar": "kokurikulum",
    "roles": [
      {
        "role": "Pengerusi",
        "members": [
          "Pengetua"
        ]
      },
      {
        "role": "Timb. Pengerusi",
        "members": [
          "Guru Penolong Kanan Kokurikulum"
        ]
      },
      {
        "role": "Naib Pengerusi I",
        "members": [
          "Guru Penolong Kanan Pentadbiran"
        ]
      },
      {
        "role": "Naib Pengerusi II",
        "members": [
          "Guru Penolong Kanan HEM"
        ]
      },
      {
        "role": "Setiausaha",
        "members": [
          "En. Mohd Nor Afizi Mohamad"
        ]
      },
      {
        "role": "Pen. Setiausaha",
        "members": [
          "En. Mohd Fairos Ibrahim"
        ]
      },
      {
        "role": "Ahli Jawatankuasa",
        "members": [
          "Penyelaras Kelab & Persatuan",
          "Penyelaras Unit Beruniform",
          "Penyelaras Sukan & Permainan",
          "Ketua-Ketua Guru Penasihat Kelab & Persatuan",
          "Ketua-Ketua Guru Penasihat Unit Beruniform",
          "Ketua-Ketua Guru Penasihat Sukan & Permainan"
        ]
      }
    ],
    "bidangTugas": [
      "Mengadakan mesyuarat/taklimat sekurang-kurangnya tiga kali.",
      "Memastikan langkah keselamatan dan prosedur perkhemahan dipatuhi.",
      "Membuat anggaran perbelanjaan.",
      "Memastikan peralatan dan keperluan mencukupi dan selamat.",
      "Memastikan aktiviti dan pengisian dapat membantu peserta meningkatkan potensi motivasi dan kemahiran diri.serta selaras dengan misi sekolah.",
      "Menyediakan laporan program dan mengenal pasti kekuatan dan kelemahan untuk persediaan program."
    ]
  },
  {
    "id": "koperasi-sekolah",
    "number": "8",
    "title": "Jawatankuasa Pengurusan Koperasi Sekolah",
    "pillar": "kokurikulum",
    "roles": [
      {
        "role": "Pengerusi",
        "members": [
          "Pengetua"
        ]
      },
      {
        "role": "Timb. Pengerusi",
        "members": [
          "Guru Penolong Kanan Kokurikulum"
        ]
      },
      {
        "role": "Naib Pengerusi I",
        "members": [
          "Guru Penolong Kanan Pentadbiran"
        ]
      },
      {
        "role": "Naib Pengerusi II",
        "members": [
          "Guru Penolong Kanan HEM"
        ]
      },
      {
        "role": "Setiausaha",
        "members": [
          "Pn. Haslinda Hussin"
        ]
      },
      {
        "role": "Pen. Setiausaha",
        "members": [
          "Pn. Nur Afifah Suhaimi"
        ]
      },
      {
        "role": "Bendahari",
        "members": [
          "Pn. Raja Nurul Syazwani Raja Ahmed"
        ]
      },
      {
        "role": "Ahli Lembaga Koperasi",
        "members": [
          "Pn. Fadhilah Mohd Ariff",
          "En. Saimizi Othman",
          "Tn. Hj. Azman bin Ishak",
          "Pn. Alinawati Ismail",
          "En. Md Nazarmi Jaafar"
        ]
      }
    ],
    "bidangTugas": [
      "Mengadakan mesyuarat sekurang-kurangnya enam kali setahun.",
      "Mengatur rancangan jangka masa panjang dan pendek serta menentukan pelaksanaanya.",
      "Mengawal perjalanan koperasi seperti yang ditetapkan oleh undang-undang kecil koperasi.",
      "Memastikan pengurusan jual beli diadakan dengan baik dan betul serta mematuhi artikel dalam perjanjian koperasi.",
      "Memastikan daftar ahli dan buku stok sentiasa dikemaskini.",
      "Memastikan kewangan diuruskan dengan baik dan betul.",
      "Memastikan laporan kewangan dan kegiatan koperasi sentiasa dikemaskini dan disediakan untuk dihantar ke pihak pembangunan koperasi sebelum mesyuarat agung.",
      "Mewujudkan hubungan baik dengan jabatan pembangunan koperasi kawasan.",
      "Mengatur jadual kursus bagi AJK Koperasi bagi meningkatkan pengetahuan dan kemahiran pengurusan koperasi.",
      "Memastikan urusan jual beli bayaran sewaan tempahan dan pembiayaan pelaksanaan di laksanakan dengan teratur dan dikemaskini."
    ]
  },
  {
    "id": "pikebm",
    "number": "9",
    "title": "Jawatankuasa Program Interaktif Kemahiran Bahasa Melayu dalam Kokurikulum (PIKeBM)",
    "pillar": "kokurikulum",
    "roles": [
      {
        "role": "Pengerusi",
        "members": [
          "Pengetua"
        ]
      },
      {
        "role": "Timb. Pengerusi",
        "members": [
          "Guru Penolong Kanan Kokurikulum"
        ]
      },
      {
        "role": "Naib Pengerusi I",
        "members": [
          "Guru Penolong Kanan Pentadbiran"
        ]
      },
      {
        "role": "Naib Pengerusi II",
        "members": [
          "Guru Penolong Kanan HEM"
        ]
      },
      {
        "role": "Setiausaha",
        "members": [
          "En. Md Radzi Abdullah"
        ]
      },
      {
        "role": "Pen. Setiausaha",
        "members": [
          "Pn. Maslizaini Zainudin"
        ]
      },
      {
        "role": "Ahli Jawatankuasa",
        "members": [
          "Pn. Nor Azdilah Ramli",
          "Penyelaras Unit Beruniform",
          "Penyelaras Sukan Permainan",
          "Penyelaras Kelab Persatuan"
        ]
      }
    ],
    "bidangTugas": [
      "Mengadakan mesyuarat/taklimat/ program sekurang-kurangnya tiga kali setahun.",
      "Menyediakan dan anggaran perbelanjaan program.",
      "Memastikan pengisian program memenuhi silibus pengurusan kokurikulum.",
      "Memberi peluang penyertaan kepada semua pelajar dan memastikan rekod kehadiran dan penglibatan perjawatan dan pencapaian pelajar dipanjangkan kepada pihak yang berkenaan.",
      "Mendapatkan khidmat/penglibatan pihak PIBG dan organisasi luar bagi menjayakan program.",
      "Memastikan keselamatan dan kebajikan pelajar semasa pelaksanaan program tidak diabaikan.",
      "Menyediakan laporan dan dokumentasi lengkap dan menyerahkan kepada Unit Kokurikulum."
    ]
  },
  {
    "id": "aktiviti-selepas-uasa",
    "number": "13",
    "title": "Jawatankuasa Aktiviti Pasca UASA",
    "pillar": "kokurikulum",
    "roles": [
      {
        "role": "Pengerusi",
        "members": [
          "Pengetua"
        ]
      },
      {
        "role": "Timb. Pengerusi",
        "members": [
          "Guru Penolong Kanan Kokurikulum"
        ]
      },
      {
        "role": "Naib Pengerusi I",
        "members": [
          "Guru Penolong Kanan Pentadbiran"
        ]
      },
      {
        "role": "Naib Pengerusi II",
        "members": [
          "Guru Penolong Kanan HEM"
        ]
      },
      {
        "role": "Penyelaras",
        "members": [
          "GKMP Bahasa"
        ]
      },
      {
        "role": "Setiausaha",
        "members": [
          "Pn. Siti Zaharah Senik"
        ]
      },
      {
        "role": "Pen. Setiausaha",
        "members": [
          "Pn. Nor Hidayah Ibrahim"
        ]
      },
      {
        "role": "Ahli Jawatankuasa",
        "members": [
          "Semua Guru Subjek T1",
          "Semua Guru Subjek T2",
          "Semua Guru Subjek T3"
        ]
      }
    ],
    "bidangTugas": [
      "Merancang, menyelaras dan melaksanakan program kepada pelajar secara teratur",
      "Membuat dokumentasi program yang dilaksanakan.",
      "Memastikan setiap program yang dilaksanakan berjalan lancar."
    ]
  },
  {
    "id": "tugas-khas-koku",
    "number": "14",
    "title": "Tugas-Tugas Khas (Guru Penyelaras)",
    "pillar": "kokurikulum",
    "roles": [
      {
        "role": "Dikir Barat",
        "members": [
          "Tn. Hj. Nur Hidayat Shafia"
        ]
      },
      {
        "role": "Koir",
        "members": [
          "Pn. Wan Salawani Wan Sabri"
        ]
      },
      {
        "role": "Science National Challenge",
        "members": [
          "Pn. Ani Hayati Abu Bakar"
        ]
      },
      {
        "role": "Malaysia Brain Bee Challenge (MBBS)",
        "members": [
          "Pn. Wan Nasihah Wan Ahmad"
        ]
      },
      {
        "role": "Pertandingan Esei",
        "members": [
          "En. Md. Radzi Abdullah"
        ]
      },
      {
        "role": "Essay Competition",
        "members": [
          "Pn. Asiah Mohammad"
        ]
      },
      {
        "role": "Gimnastik / Bowling",
        "members": [
          "En. Saimizi Othman"
        ]
      },
      {
        "role": "MIYIO",
        "members": [
          "En. Mohd Ismadi Ismail"
        ]
      },
      {
        "role": "Anugerah Remaja Perdana Rakan Muda",
        "members": [
          "En. Muhammad Fazli Mat Zin",
          "Pn. Nor Hidayah Ibrahim"
        ]
      },
      {
        "role": "Fully Residential Schools International Symposium (FRSIS)",
        "members": [
          "Pn. Fatin Amira Awang"
        ]
      },
      {
        "role": "Hippo Olympiad",
        "members": [
          "Pn. Shafika Ameera Salleh"
        ]
      },
      {
        "role": "ESB Spelling Bee International",
        "members": [
          "Cik Nurul Najwa Abdullah Sani"
        ]
      }
    ],
    "bidangTugas": [
      "Menyediakan senarai JK program.",
      "Merancang program selepas perbincangan dengan pengurusan sekolah.",
      "Menyediakan kertas kerja untuk melicinkan perjalanan setiap JK.",
      "Mengurus mesyuarat untuk penyelarasan aktiviti.",
      "Mengumpul semua resit perbelanjaan untuk tuntutan berdasarkan peraturan kewangan semasa.",
      "Memastikan surat jemputan serta surat penghargaan dihantar oleh AJK terlibat.",
      "Memastikan semua perjalanan program didokumenkan dan dihantar kepada JK dokumentasi untuk simpanan di Bilik Dokumentasi."
    ]
  }
];

export const LINKED_PANITIA_BY_BIDANG = [
  {
    "bidang": "Bidang Bahasa",
    "gkmp": "GKMP Bahasa",
    "setiausahaBidang": "Pn. Nor Azdilah Ramli",
    "panitiaList": [
      {
        "nama": "Panitia Bahasa Melayu",
        "ketua": "En. Md. Radzi Abdullah",
        "setiausaha": "Pn. Maslizaini Mohamad Zainudin",
        "ahli": [
          "Pn. Hjh. Zalina Noh",
          "Pn. Nor Azdilah Ramli",
          "Pn. Wan Salawani Wan Sabri",
          "Cik Siti Norain Mohamad Azmi"
        ]
      },
      {
        "nama": "Panitia Bahasa Inggeris",
        "ketua": "Pn. Shafika Ameera Salleh",
        "ahli": [
          "Pn. Fatin Amira Awang",
          "Pn. Siti Sarah Mohamed Ariffin",
          "Cik Nurul Najwa Abdullah Sani"
        ],
        "setiausaha": "Pn. Asiah Mohammad"
      },
      {
        "nama": "Panitia Bahasa Antarabangsa",
        "ketua": "GKMP Bahasa",
        "ahli": [
          "En. Azizan Hussain (Bahasa Cina Komunikasi)",
          "En. Asmawi Muhamad (Bahasa Arab Komunikasi)",
          "Cik Nurul Najwa Abdullah Sani (Bahasa Korea)",
          "Cik Nur Aqilah Wildani Shaidi (Bahasa Perancis)"
        ],
        "setiausaha": "En. Syamzulani Mat Jusoh (Bahasa Arab Komunikasi)"
      }
    ]
  },
  {
    "bidang": "Bidang Teknik dan Vokasional",
    "gkmp": "GKMP Teknik & Vokasional",
    "setiausahaBidang": "Pn. Haslinda Hussin",
    "panitiaList": [
      {
        "nama": "Panitia Reka Bentuk dan Teknologi",
        "ketua": "Pn. Haslinda Hussin",
        "ahli": [
          "Pn. Alinawati Ismail"
        ],
        "setiausaha": "En. Muhammad Fazli Mat Zin"
      },
      {
        "nama": "Panitia Asas Sains Komputer",
        "ketua": "Tn. Hj. Azman Ishak",
        "ahli": []
      },
      {
        "nama": "Panitia Teknologi dan Digital (TnD)",
        "ketua": "En. Muhammad Fazli Mat Zin",
        "ahli": [
          "Tn. Hj. Azman Ishak",
          "Pn. Haslinda Hussin"
        ]
      },
      {
        "nama": "Panitia Matematik Tambahan",
        "ketua": "En. Mohd Faisal Abdullah",
        "ahli": [
          "Cik Nurulhasanah Abdul Rahman",
          "Tn. Hj. Mhd Hulaimi Md Nawi"
        ],
        "setiausaha": "Pn. Nor Atiqah Fatihah Abdullah"
      }
    ]
  },
  {
    "bidang": "Bidang Sains dan Matematik",
    "gkmp": "GKMP Sains & Matematik",
    "setiausahaBidang": "Pn. Rohairani Hasan",
    "panitiaList": [
      {
        "nama": "Panitia Matematik",
        "ketua": "Pn. Nor Sahaini Mustafa",
        "ahli": [
          "Tn. Hj. Ahmad Shahru Mohd Nor",
          "Pn. Ida Hayyu Mohd Zahidi",
          "En. Mohd Faisal Abdullah",
          "Cik Nurulhasanah Abdul Rahman",
          "En. Muhammad Fazli Mat Zin"
        ],
        "setiausaha": "Pn. Nor Azean Aziz"
      },
      {
        "nama": "Panitia Sains",
        "ketua": "En. Mohd Zuki Mat Zin",
        "ahli": [
          "Pn. Nur Afifah Suhaimi",
          "Pn. Wan Nasihah Wan Ahmad",
          "Pn. Norazwar Zahari",
          "Pn. Ani Hayati Abu Bakar",
          "En. Mohd Ismadi Ismail"
        ],
        "setiausaha": "Pn. Nor Roziati Mohammad"
      },
      {
        "nama": "Panitia Kimia",
        "ketua": "Pn. Hjh. Norazila Saat",
        "ahli": [
          "Pn. Ida Hayyu Mohd Zahidi"
        ],
        "setiausaha": "Pn. Ani Hayati Abu Bakar"
      },
      {
        "nama": "Panitia Biologi",
        "ketua": "Pn. Wan Nasihah Wan Ahmad",
        "ahli": [],
        "setiausaha": "Pn. Rohairani Hasan"
      },
      {
        "nama": "Panitia Fizik",
        "ketua": "Pn. Norazwar Zahari",
        "ahli": [
          "En. Muhamaad Asrul Afendi Abdullah",
          "En. Mohd Ismadi Ismail"
        ],
        "setiausaha": "Pn. Nur Afifah Suhaimi"
      }
    ]
  },
  {
    "bidang": "Bidang Kemanusiaan",
    "gkmp": "GKMP Kemanusiaan",
    "setiausahaBidang": "Pn. Robiatul Adawiah Ripin",
    "panitiaList": [
      {
        "nama": "Panitia Pendidikan Islam",
        "ketua": "En. Asmawi Muhamad",
        "ahli": [
          "Pn. Nor Zaharani Idris",
          "Pn. Noor Azira Abdullah",
          "En. Syamzulani Mat Jusoh",
          "En. Ahmad Sahli Mohd Hasan",
          "Pn. Siti Hajar Shuhaimi",
          "Pn. Fadhilah Mohd Ariff"
        ],
        "setiausaha": "Pn. Siti Munirah Mansor"
      },
      {
        "nama": "Panitia Geografi",
        "ketua": "Pn. Siti Nurashiken Muhammad",
        "ahli": [
          "Cik Nur Aqilah Wildani Shaidi"
        ],
        "setiausaha": "Pn. Raja Nurul Syazwani Raja Ahmed"
      },
      {
        "nama": "Panitia Sejarah",
        "ketua": "En. Ahmad Ashadi Abdullah",
        "ahli": [
          "Pn. Robiatul Adawiah Ripin",
          "Pn. Siti Munirah Mansor",
          "En. Mohd Fairos Ibrahim"
        ],
        "setiausaha": "Pn. Khadijah Che Mat @ Che Mohamed"
      },
      {
        "nama": "Panitia Pendidikan Jasmani dan Kesihatan",
        "ketua": "Tn. Hj. Nur Hidayat Shafia",
        "ahli": [
          "Semua Guru yang Mengajar PJK"
        ],
        "setiausaha": "En. Saimizi Othman"
      },
      {
        "nama": "Panitia Pendidikan Seni Visual",
        "ketua": "Pn. Raja Nurul Syazwani Raja Ahmed",
        "ahli": [
          "Pn. Haslinda Hussin"
        ]
      },
      {
        "nama": "Panitia Pendidikan Muzik",
        "ketua": "Pn. Wan Salawani Wan Sabri",
        "ahli": []
      }
    ]
  }
];

export const LINKED_PENYELARAS_KOKURIKULUM = [
  {
    "bidang": "Penyelaras Kelab & Persatuan",
    "nama": "Pn. Robiatul Adawiah bt Ripin"
  },
  {
    "bidang": "Penyelaras Sukan & Permainan",
    "nama": "Tn. Hj. Nur Hidayat Shafia"
  },
  {
    "bidang": "Penyelaras Unit Beruniform",
    "nama": "En. Md. Radzi Abdullah"
  }
];

export const LINKED_CO_CURRICULAR_UNITS: CoCurricularUnit[] = [
  {
    "id": "kelab-1-kelab-seni-muzik",
    "kategori": "Kelab",
    "nama": "Kelab Seni Muzik",
    "guruPenasihat": [
      "Pn. Wan Salawani Wan Sabri (K)",
      "Pn. Fatin Amira Awang"
    ]
  },
  {
    "id": "kelab-2-kelab-kerjaya",
    "kategori": "Kelab",
    "nama": "Kelab Kerjaya",
    "guruPenasihat": [
      "En. Mohd Nor Afizi Mohamad (K)",
      "Pn. Siti Zaharah Senik"
    ]
  },
  {
    "id": "kelab-3-kelab-komputer-ict",
    "kategori": "Kelab",
    "nama": "Kelab Komputer/ICT",
    "guruPenasihat": [
      "Tn. Hj. Azman Ishak (K)",
      "Pn. Nor Zaharani Idris"
    ]
  },
  {
    "id": "kelab-4-kelab-kemahiran-al-quran",
    "kategori": "Kelab",
    "nama": "Kelab Kemahiran Al-Quran",
    "guruPenasihat": [
      "Pn. Siti Munirah Mansor (K)",
      "Pn. Siti Hajar Shuhaimi"
    ]
  },
  {
    "id": "kelab-5-kelab-koperasi-sekolah",
    "kategori": "Kelab",
    "nama": "Kelab Koperasi Sekolah",
    "guruPenasihat": [
      "Pn. Haslinda Hussin (K)",
      "Pn. Fadhilah Mohd Ariff"
    ]
  },
  {
    "id": "kelab-6-kelab-inovasi",
    "kategori": "Kelab",
    "nama": "Kelab Inovasi",
    "guruPenasihat": [
      "Pn. Rohairani Hasan (K)",
      "En. Mohd Ismadi Ismail"
    ]
  },
  {
    "id": "kelab-7-kelab-tvpss",
    "kategori": "Kelab",
    "nama": "Kelab TVPSS",
    "guruPenasihat": [
      "Pn. Siti Nurashiken Muhammad (K)",
      "Cik Nurulhasanah Abdul Rahman"
    ]
  },
  {
    "id": "kelab-8-kelab-pencegahan-jenayah",
    "kategori": "Kelab",
    "nama": "Kelab Pencegahan Jenayah",
    "guruPenasihat": [
      "Pn. Robiatul Adawiah Ripin (K)",
      "Cik Siti Norain Mohamad Azmi"
    ]
  },
  {
    "id": "kelab-9-kelab-doktor-muda",
    "kategori": "Kelab",
    "nama": "Kelab Doktor Muda",
    "guruPenasihat": [
      "Pn. Wan Nasihah Wan Ahmad (K)",
      "Pn. Ida Hayyu Mohd Zahidi"
    ]
  },
  {
    "id": "persatuan-10-persatuan-bahasa-melayu",
    "kategori": "Persatuan Akademik",
    "nama": "Persatuan Bahasa Melayu",
    "guruPenasihat": [
      "Pn. Maslizaini Mohamad Zainudin (K)",
      "Pn. Nor Azdilah Ramli",
      "Pn. Hjh. Zalina Noh"
    ]
  },
  {
    "id": "persatuan-11-persatuan-bahasa-inggeris",
    "kategori": "Persatuan Akademik",
    "nama": "Persatuan Bahasa Inggeris",
    "guruPenasihat": [
      "Pn. Shafika Ameera Salleh (K)",
      "Pn. Asiah Mohammad"
    ]
  },
  {
    "id": "persatuan-12-persatuan-bahasa-perancis",
    "kategori": "Persatuan Akademik",
    "nama": "Persatuan Bahasa Perancis",
    "guruPenasihat": [
      "Pn. Fauziah Abu Samah (K)",
      "Cik Nur Aqilah Wildani Shaidi"
    ]
  },
  {
    "id": "persatuan-13-persatuan-bahasa-arab",
    "kategori": "Persatuan Akademik",
    "nama": "Persatuan Bahasa Arab",
    "guruPenasihat": [
      "En. Syamzulani Mat Jusoh (K)"
    ]
  },
  {
    "id": "persatuan-14-persatuan-bahasa-cina",
    "kategori": "Persatuan Akademik",
    "nama": "Persatuan Bahasa Cina",
    "guruPenasihat": [
      "En. Azizan Hussain (K)"
    ]
  },
  {
    "id": "persatuan-15-persatuan-bahasa-korea",
    "kategori": "Persatuan Akademik",
    "nama": "Persatuan Bahasa Korea",
    "guruPenasihat": [
      "Cik Nurul Najwa Abdullah Sani (K)"
    ]
  },
  {
    "id": "persatuan-16-sains-teknologi-kejuruteraan-dan-matematik-stem",
    "kategori": "Persatuan Akademik",
    "nama": "Sains, Teknologi, Kejuruteraan dan Matematik (STEM)",
    "guruPenasihat": [
      "Pn. Nor Azean Aziz (K)",
      "En. Mohd Zuki Mat Zin"
    ]
  },
  {
    "id": "persatuan-17-kelab-robotik",
    "kategori": "Persatuan Akademik",
    "nama": "Kelab Robotik",
    "guruPenasihat": [
      "En. Muhammad Fazli Mat Zin (K)",
      "Pn. Alinawati Ismail"
    ]
  },
  {
    "id": "persatuan-18-persatuan-sejarah",
    "kategori": "Persatuan Akademik",
    "nama": "Persatuan Sejarah",
    "guruPenasihat": [
      "En. Ahmad Ashadi Abdullah (K)",
      "Pn. Hjh. Khadijah Che Mat @ Che Mohamed"
    ]
  },
  {
    "id": "sukan-1-bola-sepak-futsal",
    "kategori": "Sukan & Permainan",
    "nama": "Bola Sepak / Futsal",
    "guruPenasihat": [
      "En. Mohd Fairos Ibrahim (K)",
      "Tn. Hj. Asmawi Muhamad",
      "Tn. Hj. Mhd Hulaimi Md Nawi",
      "Tn. Hj. Nur Hidayat Shafia"
    ]
  },
  {
    "id": "sukan-2-hoki",
    "kategori": "Sukan & Permainan",
    "nama": "Hoki",
    "guruPenasihat": [
      "Tn. Hj. Nur Hidayat Shafia (K)",
      "Pn. Wan Salawani Wan Sabri",
      "En. Md. Radzi Abdullah",
      "Pn. Siti Munirah bt Mansor"
    ]
  },
  {
    "id": "sukan-3-bola-jaring",
    "kategori": "Sukan & Permainan",
    "nama": "Bola Jaring",
    "guruPenasihat": [
      "Pn. Asiah Mohammad (K)",
      "Pn. Nor Atiqah Fatihah Abdullah",
      "Pn. Ani Hayati Abu Bakar",
      "Pn. Nor Sahaini Mustafa",
      "Pn. Fauziah Abu Samah"
    ]
  },
  {
    "id": "sukan-4-bola-keranjang",
    "kategori": "Sukan & Permainan",
    "nama": "Bola Keranjang",
    "guruPenasihat": [
      "En. Mohd Faisal Abdullah (K)",
      "Pn. Norazwar bt Zahari",
      "Pn. Rohairani Hasan",
      "En. Syamzulani Mat Jusoh"
    ]
  },
  {
    "id": "sukan-5-bola-baling",
    "kategori": "Sukan & Permainan",
    "nama": "Bola Baling",
    "guruPenasihat": [
      "Pn. Raja Nurul Syazwani Raja Ahmed (K)",
      "Pn. Wan Nasihah Wan Ahmad"
    ]
  },
  {
    "id": "sukan-6-badminton",
    "kategori": "Sukan & Permainan",
    "nama": "Badminton",
    "guruPenasihat": [
      "Pn. Fadhilah Mohd Ariff (K)",
      "Pn. Shafika Ameera Salleh"
    ]
  },
  {
    "id": "sukan-7-ping-pong",
    "kategori": "Sukan & Permainan",
    "nama": "Ping Pong",
    "guruPenasihat": [
      "Pn. Khadijah Che Mat @ Che Mohamed (K)",
      "Pn. Hjh. Zalina Noh"
    ]
  },
  {
    "id": "sukan-8-ragbi",
    "kategori": "Sukan & Permainan",
    "nama": "Ragbi",
    "guruPenasihat": [
      "En. Azizan B Hussain (K) – Tackle",
      "Tn. Hj. Azman bin Ishak - Tackle",
      "En. Mohd Nor Afizi Mohamad -Tackle",
      "Cik Siti Norain Mohamad Azmi (K) - Touch",
      "Pn. Maslizaini Mohamad Zainudin- Touch",
      "En. Saimizi Othman"
    ]
  },
  {
    "id": "sukan-9-kriket",
    "kategori": "Sukan & Permainan",
    "nama": "Kriket",
    "guruPenasihat": [
      "En. Mohd Zuki Mat Zin (K)",
      "Pn. Noor Azira Abdullah",
      "Cik Nur Aqilah Wildani Shaidi",
      "Pn. Nor Roziati Mohammad"
    ]
  },
  {
    "id": "sukan-10-olahraga",
    "kategori": "Sukan & Permainan",
    "nama": "Olahraga",
    "guruPenasihat": [
      "En. Saimizi Othman (K)",
      "En. Muhammad Fazli Mat Zin",
      "Pn. Nor Azdilah Ramli",
      "Pn. Siti Nurashiken Muhammad",
      "Pn. Haslinda Hussin"
    ]
  },
  {
    "id": "sukan-11-catur",
    "kategori": "Sukan & Permainan",
    "nama": "Catur",
    "guruPenasihat": [
      "Pn. Hjh. Norazila Saat (K)",
      "Pn. Nur Afifah Suhaimi",
      "Pn. Robiatul Adawiah Ripin"
    ]
  },
  {
    "id": "sukan-12-bola-tampar",
    "kategori": "Sukan & Permainan",
    "nama": "Bola Tampar",
    "guruPenasihat": [
      "Pn. Siti Sarah Mohamed Ariffin (K)",
      "Pn. Nor Azean bt Aziz"
    ]
  },
  {
    "id": "sukan-13-memanah",
    "kategori": "Sukan & Permainan",
    "nama": "Memanah",
    "guruPenasihat": [
      "Pn. Hjh. Siti Hajar Shuhaimi (K)",
      "Cik Nurulhasanah Abdul Rahman"
    ]
  },
  {
    "id": "sukan-14-silat",
    "kategori": "Sukan & Permainan",
    "nama": "Silat",
    "guruPenasihat": [
      "Pn. Siti Zaharah Senik (K)",
      "Pn. Nor Hidayah Ibrahim"
    ]
  },
  {
    "id": "ubb-1-persekutuan-pengakap-malaysia",
    "kategori": "Unit Beruniform",
    "nama": "Persekutuan Pengakap Malaysia",
    "guruPenasihat": [
      "Pn. Nor Atiqah Fatihah bt Abdullah (K)",
      "En. Mohd Fairos Ibrahim",
      "Tn. Hj. Mhd Hulaimi Md Nawi",
      "En. Mohd Nor Afizi Mohamad",
      "Cik Nurulhasanah Abdul Rahman",
      "Pn. Alinawati Ismail"
    ]
  },
  {
    "id": "ubb-2-pergerakan-puteri-islam-malaysia",
    "kategori": "Unit Beruniform",
    "nama": "Pergerakan Puteri Islam Malaysia",
    "guruPenasihat": [
      "Pn. Nur Afifah Suhaimi (K)",
      "Pn. Noor Azira Abdullah",
      "Pn. Siti Munirah Mansor",
      "Pn. Hjh. Siti Hajar Shuhaimi",
      "Pn. Fadhilah Mohd Ariff"
    ]
  },
  {
    "id": "ubb-3-angkatan-pertahanan-awam-malaysia",
    "kategori": "Unit Beruniform",
    "nama": "Angkatan Pertahanan Awam Malaysia",
    "guruPenasihat": [
      "Pn. Raja Nurul Syazwani Raja Ahmed (K)",
      "En. Mohd Faisal Abdullah",
      "En. Muhammad Fazli Mat Zin",
      "En. Mohd Zuki Mat Zin",
      "Pn. Siti Nurashiken Muhammad",
      "Pn. Maslizaini Mohd Zainuddin"
    ]
  },
  {
    "id": "ubb-4-kadet-bomba-dan-penyelamat-malaysia",
    "kategori": "Unit Beruniform",
    "nama": "Kadet Bomba dan Penyelamat Malaysia",
    "guruPenasihat": [
      "Pn. Norazwar bt Zahari (K)",
      "En. Ahmad Ashadi Abdullah",
      "Tn. Hj. Nur Hidayat Shafia",
      "En. Syamzulani Mat Jusoh",
      "Cik Siti Norain Mohamad Azmi",
      "Pn. Hjh. Khadijah Che Mat @ Che Mohamed"
    ]
  },
  {
    "id": "ubb-5-pancaragam",
    "kategori": "Unit Beruniform",
    "nama": "Pancaragam",
    "guruPenasihat": [
      "Cik Nurul Najwa Abdullah Sani (K)",
      "Pn. Fatin Amira Awang",
      "En. Mohd Ismadi Ismail",
      "Pn. Wan Salawani Wan Sabri",
      "Cik Nur Aqilah Wildani Shaidi"
    ]
  },
  {
    "id": "ubb-6-persatuan-pandu-puteri-malaysia",
    "kategori": "Unit Beruniform",
    "nama": "Persatuan Pandu Puteri Malaysia",
    "guruPenasihat": [
      "Pn. Ani Hayati Abu Bakar (K)",
      "Pn. Siti Sarah Mohamed Ariffin",
      "Pn. Nor Azdilah Ramli",
      "Pn. Rohairani Hasan",
      "Pn. Robiatul Adawiah Ripin",
      "Pn. Asiah Mohammad"
    ]
  },
  {
    "id": "ubb-7-bulan-sabit-merah-malaysia",
    "kategori": "Unit Beruniform",
    "nama": "Bulan Sabit Merah Malaysia",
    "guruPenasihat": [
      "Pn. Nor Sahaini Mustafa (K)",
      "Pn. Hjh. Norazila Saat",
      "Pn. Wan Nasihah Wan Ahmad",
      "Pn. Haslinda Hussin",
      "Pn. Fauziah Abu Samah"
    ]
  },
  {
    "id": "ubb-8-kadet-remaja-sekolah",
    "kategori": "Unit Beruniform",
    "nama": "Kadet Remaja Sekolah",
    "guruPenasihat": [
      "Tn. Hj. Asmawi Muhamad (K)",
      "En. Md. Radzi Abdullah",
      "Pn. Hjh. Zalina Noh",
      "Pn. Ida Hayyu Mohd Zahidi",
      "Pn. Nor Zaharani Idris",
      "En. Saimizi Othman"
    ]
  },
  {
    "id": "ubb-9-st-john-ambulance-malaysia",
    "kategori": "Unit Beruniform",
    "nama": "St. John Ambulance Malaysia",
    "guruPenasihat": [
      "Pn. Nor Roziati Mohammad (K)",
      "Pn. Nor Hidayah Ibrahim"
    ]
  }
];

export const LINKED_TAKWIM_PERJUMPAAN_KOKU: KokurikulumMeeting[] = [
  {
    "bil": 1,
    "tarikh": "21/1/2027",
    "kelabPersatuan": "/",
    "badanUniform": "/",
    "sukanPermainan": "/",
    "catatan": "Hari Pendaftaran Unit Kokurikulum (Masa persekolahan)"
  },
  {
    "bil": 2,
    "tarikh": "28/1/2027",
    "kelabPersatuan": "3.00 – 3.40 pm",
    "badanUniform": "3.40 – 4.20 pm",
    "sukanPermainan": "4.20 – 5.00 pm",
    "catatan": "Mesyuarat Agong Kokurikulum"
  },
  {
    "bil": 3,
    "tarikh": "04/2/2027",
    "kelabPersatuan": "3.40 – 4.20 pm",
    "badanUniform": "4.20 – 5.00 pm",
    "sukanPermainan": "3.00 – 3.40 pm",
    "catatan": "Menyiapkan Papan Kenyataan"
  },
  {
    "bil": 4,
    "tarikh": "11/2/2027",
    "badanUniform": "3.00 – 4.00 pm",
    "sukanPermainan": "4.00 – 5.00 pm"
  },
  {
    "bil": 5,
    "tarikh": "18/2/2027",
    "kelabPersatuan": "4.00 – 5.00 pm",
    "sukanPermainan": "3.00 – 4.00 pm"
  },
  {
    "bil": 6,
    "tarikh": "25/2/2027",
    "kelabPersatuan": "3.00 – 4.00 pm",
    "badanUniform": "4.00 – 5.00 pm"
  },
  {
    "bil": 7,
    "tarikh": "4/3/2027",
    "badanUniform": "3.00 – 4.00 pm",
    "sukanPermainan": "4.00 – 5.00 pm"
  },
  {
    "bil": 8,
    "tarikh": "11/3/2027 & 18/3/2027",
    "isBreakNotice": true,
    "catatan": "11/3/2027 dan 18/3/2027 TIADA PERJUMPAAN KOKURIKULUM SEMPENA DUA MINGGUTERAKHIR RAMADHAN"
  },
  {
    "bil": 9,
    "tarikh": "1/4/2027",
    "kelabPersatuan": "4.00 – 5.00 pm",
    "sukanPermainan": "3.00 – 4.00 pm"
  },
  {
    "bil": 10,
    "tarikh": "8/4/2027",
    "kelabPersatuan": "3.00 – 4.00 pm",
    "badanUniform": "4.00 – 5.00 pm"
  },
  {
    "bil": 11,
    "tarikh": "15/4/2027",
    "badanUniform": "3.00 – 4.00 pm",
    "sukanPermainan": "4.00 – 5.00 pm"
  },
  {
    "bil": 12,
    "tarikh": "22/4/2027",
    "kelabPersatuan": "4.00 – 5.00 pm",
    "sukanPermainan": "3.00 – 4.00 pm"
  },
  {
    "bil": 13,
    "tarikh": "29/4/2027",
    "kelabPersatuan": "3.00 – 4.00 pm",
    "badanUniform": "4.00 – 5.00 pm"
  },
  {
    "bil": 14,
    "tarikh": "6/5/2027",
    "badanUniform": "3.00 – 4.00 pm",
    "sukanPermainan": "4.00 – 5.00 pm"
  },
  {
    "bil": 15,
    "tarikh": "13/5/2027",
    "kelabPersatuan": "4.00 – 5.00 pm",
    "sukanPermainan": "3.00 – 4.00 pm"
  },
  {
    "bil": 16,
    "tarikh": "17/6/2027",
    "kelabPersatuan": "3.00 – 4.00 pm",
    "badanUniform": "4.00 – 5.00 pm"
  },
  {
    "bil": 17,
    "tarikh": "24/6/2027",
    "badanUniform": "3.00 – 4.00 pm",
    "sukanPermainan": "4.00 – 5.00 pm",
    "catatan": "Pengisian Buku PAJSK"
  },
  {
    "bil": 18,
    "tarikh": "1/7/2027",
    "kelabPersatuan": "3.00 – 4.00 pm",
    "catatan": "Pengisian Buku PAJSK"
  }
];
