export interface SurahMeta {
  n: number;
  l: string;
  a: string;
  e?: string;
  t: string;
  ay: number;
  j?: number;
}

export interface TajweedRule {
  color: string;
  label: string;
  desc: string;
}

export interface JuzStartMeta {
  j: number;
  s: number;
  a: number;
  name?: string;
}

export interface AchievementMeta {
  id: string;
  icon: string;
  title: string;
  desc: string;
  check?: (stats: { streak: number; totalAyat: number; khatamCount: number; kahfFriday: boolean; activeDays: number }) => boolean;
}

export const ACHIEVEMENTS: AchievementMeta[] = [
  { id:'streak_7',   icon:'🔥', title:'7 Hari Berturut',  desc:'Konsisten baca 7 hari tanpa putus',   check: s => s.streak >= 7 },
  { id:'streak_30',  icon:'⚡', title:'30 Hari Berturut', desc:'Satu bulan penuh keistiqomahan',      check: s => s.streak >= 30 },
  { id:'streak_100', icon:'💎', title:'100 Hari Berturut',desc:'Legenda — tak pernah bolong',         check: s => s.streak >= 100 },
  { id:'ayat_500',   icon:'🌱', title:'500 Ayat',          desc:'Langkah pertama yang nyata',          check: s => s.totalAyat >= 500 },
  { id:'ayat_1000',  icon:'📖', title:'1.000 Ayat',       desc:'Seribu ayat telah terbaca',           check: s => s.totalAyat >= 1000 },
  { id:'ayat_5000',  icon:'📚', title:'5.000 Ayat',       desc:'Lima ribu ayat — luar biasa',         check: s => s.totalAyat >= 5000 },
  { id:'ayat_10000', icon:'🌟', title:'10.000 Ayat',      desc:'Hafidz in progress',                  check: s => s.totalAyat >= 10000 },
  { id:'khatam_1',   icon:'🎯', title:'Khatam Pertama',   desc:'Alhamdulillah, 30 juz selesai!',      check: s => s.khatamCount >= 1 },
  { id:'khatam_3',   icon:'🏅', title:'Khatam 3×',        desc:'Tiga kali menyelesaikan Al-Quran',    check: s => s.khatamCount >= 3 },
  { id:'kahf_jumat', icon:'🌙', title:'Penjaga Jumat',    desc:'Baca Al-Kahf di hari Jumat',          check: s => !!s.kahfFriday },
  { id:'days_365',   icon:'🏆', title:'365 Langkah',      desc:'Total 365 hari aktif membaca',        check: s => s.activeDays >= 365 },
  { id:'first_read', icon:'✨', title:'Mulai Perjalanan', desc:'Pertama kali mulai membaca',          check: s => s.totalAyat >= 1 }
];

export const SURAHS: SurahMeta[] = [
  {n:1,a:"الْفَاتِحَةُ",l:"Al-Fatihah",e:"The Opening",ay:7,t:"Mekkah"},
  {n:2,a:"الْبَقَرَةُ",l:"Al-Baqarah",e:"The Cow",ay:286,t:"Madinah"},
  {n:3,a:"آلِ عِمْرَانَ",l:"Ali 'Imran",e:"Family of Imran",ay:200,t:"Madinah"},
  {n:4,a:"النِّسَاءُ",l:"An-Nisa",e:"The Women",ay:176,t:"Madinah"},
  {n:5,a:"الْمَائِدَةُ",l:"Al-Ma'idah",e:"The Table",ay:120,t:"Madinah"},
  {n:6,a:"الْأَنْعَامُ",l:"Al-An'am",e:"The Cattle",ay:165,t:"Mekkah"},
  {n:7,a:"الْأَعْرَافُ",l:"Al-A'raf",e:"The Heights",ay:206,t:"Mekkah"},
  {n:8,a:"الْأَنْفَالُ",l:"Al-Anfal",e:"The Spoils",ay:75,t:"Madinah"},
  {n:9,a:"التَّوْبَةُ",l:"At-Taubah",e:"The Repentance",ay:129,t:"Madinah"},
  {n:10,a:"يُونُسُ",l:"Yunus",e:"Jonah",ay:109,t:"Mekkah"},
  {n:11,a:"هُودٌ",l:"Hud",e:"Hud",ay:123,t:"Mekkah"},
  {n:12,a:"يُوسُفُ",l:"Yusuf",e:"Joseph",ay:111,t:"Mekkah"},
  {n:13,a:"الرَّعْدُ",l:"Ar-Ra'd",e:"The Thunder",ay:43,t:"Madinah"},
  {n:14,a:"إِبْرَاهِيمُ",l:"Ibrahim",e:"Abraham",ay:52,t:"Mekkah"},
  {n:15,a:"الْحِجْرُ",l:"Al-Hijr",e:"The Rocky Tract",ay:99,t:"Mekkah"},
  {n:16,a:"النَّحْلُ",l:"An-Nahl",e:"The Bee",ay:128,t:"Mekkah"},
  {n:17,a:"الْإِسْرَاءُ",l:"Al-Isra'",e:"The Night Journey",ay:111,t:"Mekkah"},
  {n:18,a:"الْكَهْفُ",l:"Al-Kahf",e:"The Cave",ay:110,t:"Mekkah"},
  {n:19,a:"مَرْيَمُ",l:"Maryam",e:"Mary",ay:98,t:"Mekkah"},
  {n:20,a:"طه",l:"Ta-Ha",e:"Ta-Ha",ay:135,t:"Mekkah"},
  {n:21,a:"الْأَنْبِيَاءُ",l:"Al-Anbiya'",e:"The Prophets",ay:112,t:"Mekkah"},
  {n:22,a:"الْحَجُّ",l:"Al-Hajj",e:"The Pilgrimage",ay:78,t:"Madinah"},
  {n:23,a:"الْمُؤْمِنُونَ",l:"Al-Mu'minun",e:"The Believers",ay:118,t:"Mekkah"},
  {n:24,a:"النُّورُ",l:"An-Nur",e:"The Light",ay:64,t:"Madinah"},
  {n:25,a:"الْفُرْقَانُ",l:"Al-Furqan",e:"The Criterion",ay:77,t:"Mekkah"},
  {n:26,a:"الشُّعَرَاءُ",l:"Ash-Shu'ara",e:"The Poets",ay:227,t:"Mekkah"},
  {n:27,a:"النَّمْلُ",l:"An-Naml",e:"The Ant",ay:93,t:"Mekkah"},
  {n:28,a:"الْقَصَصُ",l:"Al-Qasas",e:"The Stories",ay:88,t:"Mekkah"},
  {n:29,a:"الْعَنْكَبُوتُ",l:"Al-'Ankabut",e:"The Spider",ay:69,t:"Mekkah"},
  {n:30,a:"الرُّومُ",l:"Ar-Rum",e:"The Romans",ay:60,t:"Mekkah"},
  {n:31,a:"لُقْمَانُ",l:"Luqman",e:"Luqman",ay:34,t:"Mekkah"},
  {n:32,a:"السَّجْدَةُ",l:"As-Sajdah",e:"The Prostration",ay:30,t:"Mekkah"},
  {n:33,a:"الْأَحْزَابُ",l:"Al-Ahzab",e:"The Clans",ay:73,t:"Madinah"},
  {n:34,a:"سَبَأٌ",l:"Saba'",e:"Sheba",ay:54,t:"Mekkah"},
  {n:35,a:"فَاطِرٌ",l:"Fatir",e:"Originator",ay:45,t:"Mekkah"},
  {n:36,a:"يس",l:"Ya-Sin",e:"Ya-Sin",ay:83,t:"Mekkah"},
  {n:37,a:"الصَّافَّاتُ",l:"As-Saffat",e:"Those Ranged in Ranks",ay:182,t:"Mekkah"},
  {n:38,a:"صٓ",l:"Sad",e:"The Letter Sad",ay:88,t:"Mekkah"},
  {n:39,a:"الزُّمَرُ",l:"Az-Zumar",e:"The Groups",ay:75,t:"Mekkah"},
  {n:40,a:"غَافِرٌ",l:"Al-Mu'min",e:"The Forgiver",ay:85,t:"Mekkah"},
  {n:41,a:"فُصِّلَتْ",l:"Fussilat",e:"Explained in Detail",ay:54,t:"Mekkah"},
  {n:42,a:"الشُّورَىٰ",l:"Ash-Shura",e:"The Consultation",ay:53,t:"Mekkah"},
  {n:43,a:"الزُّخْرُفُ",l:"Az-Zukhruf",e:"The Ornaments",ay:89,t:"Mekkah"},
  {n:44,a:"الدُّخَانُ",l:"Ad-Dukhan",e:"The Smoke",ay:59,t:"Mekkah"},
  {n:45,a:"الْجَاثِيَةُ",l:"Al-Jasiyah",e:"The Kneeling",ay:37,t:"Mekkah"},
  {n:46,a:"الْأَحْقَافُ",l:"Al-Ahqaf",e:"The Wind-Curved Sandhills",ay:35,t:"Mekkah"},
  {n:47,a:"مُحَمَّدٌ",l:"Muhammad",e:"Muhammad",ay:38,t:"Madinah"},
  {n:48,a:"الْفَتْحُ",l:"Al-Fath",e:"The Victory",ay:29,t:"Madinah"},
  {n:49,a:"الْحُجُرَاتُ",l:"Al-Hujurat",e:"The Rooms",ay:18,t:"Madinah"},
  {n:50,a:"قٓ",l:"Qaf",e:"The Letter Qaf",ay:45,t:"Mekkah"},
  {n:51,a:"الذَّارِيَاتُ",l:"Az-Zariyat",e:"The Winnowing Winds",ay:60,t:"Mekkah"},
  {n:52,a:"الطُّورُ",l:"At-Tur",e:"The Mount",ay:49,t:"Mekkah"},
  {n:53,a:"النَّجْمُ",l:"An-Najm",e:"The Star",ay:62,t:"Mekkah"},
  {n:54,a:"الْقَمَرُ",l:"Al-Qamar",e:"The Moon",ay:55,t:"Mekkah"},
  {n:55,a:"الرَّحْمَٰنُ",l:"Ar-Rahman",e:"The Beneficent",ay:78,t:"Madinah"},
  {n:56,a:"الْوَاقِعَةُ",l:"Al-Waqi'ah",e:"The Inevitable",ay:96,t:"Mekkah"},
  {n:57,a:"الْحَدِيدُ",l:"Al-Hadid",e:"The Iron",ay:29,t:"Madinah"},
  {n:58,a:"الْمُجَادِلَةُ",l:"Al-Mujadalah",e:"The Pleading",ay:22,t:"Madinah"},
  {n:59,a:"الْحَشْرُ",l:"Al-Hashr",e:"The Exile",ay:24,t:"Madinah"},
  {n:60,a:"الْمُمْتَحَنَةُ",l:"Al-Mumtahanah",e:"She That is to be Examined",ay:13,t:"Madinah"},
  {n:61,a:"الصَّفُّ",l:"As-Saf",e:"The Ranks",ay:14,t:"Madinah"},
  {n:62,a:"الْجُمُعَةُ",l:"Al-Jumu'ah",e:"Friday",ay:11,t:"Madinah"},
  {n:63,a:"الْمُنَافِقُونَ",l:"Al-Munafiqun",e:"The Hypocrites",ay:11,t:"Madinah"},
  {n:64,a:"التَّغَابُنُ",l:"At-Taghabun",e:"The Mutual Disillusion",ay:18,t:"Madinah"},
  {n:65,a:"الطَّلَاقُ",l:"At-Talaq",e:"The Divorce",ay:12,t:"Madinah"},
  {n:66,a:"التَّحْرِيمُ",l:"At-Tahrim",e:"The Prohibition",ay:12,t:"Madinah"},
  {n:67,a:"الْمُلْكُ",l:"Al-Mulk",e:"The Sovereignty",ay:30,t:"Mekkah"},
  {n:68,a:"الْقَلَمُ",l:"Al-Qalam",e:"The Pen",ay:52,t:"Mekkah"},
  {n:69,a:"الْحَاقَّةُ",l:"Al-Haqqah",e:"The Reality",ay:52,t:"Mekkah"},
  {n:70,a:"الْمَعَارِجُ",l:"Al-Ma'arij",e:"The Ascending Stairways",ay:44,t:"Mekkah"},
  {n:71,a:"نُوحٌ",l:"Nuh",e:"Noah",ay:28,t:"Mekkah"},
  {n:72,a:"الْجِنُّ",l:"Al-Jinn",e:"The Jinn",ay:28,t:"Mekkah"},
  {n:73,a:"الْمُزَّمِّلُ",l:"Al-Muzzammil",e:"The Enshrouded One",ay:20,t:"Mekkah"},
  {n:74,a:"الْمُدَّثِّرُ",l:"Al-Muddaththir",e:"The Cloaked One",ay:56,t:"Mekkah"},
  {n:75,a:"الْقِيَامَةُ",l:"Al-Qiyamah",e:"The Resurrection",ay:40,t:"Mekkah"},
  {n:76,a:"الْإِنسَانُ",l:"Al-Insan",e:"The Human",ay:31,t:"Madinah"},
  {n:77,a:"الْمُرْسَلَاتُ",l:"Al-Mursalat",e:"The Emissaries",ay:50,t:"Mekkah"},
  {n:78,a:"النَّبَأُ",l:"An-Naba",e:"The Tidings",ay:40,t:"Mekkah"},
  {n:79,a:"النَّازِعَاتُ",l:"An-Nazi'at",e:"Those Who Drag Forth",ay:46,t:"Mekkah"},
  {n:80,a:"عَبَسَ",l:"Abasa",e:"He Frowned",ay:42,t:"Mekkah"},
  {n:81,a:"التَّكْوِيرُ",l:"At-Takwir",e:"The Overthrowing",ay:29,t:"Mekkah"},
  {n:82,a:"الِانفِطَارُ",l:"Al-Infitar",e:"The Cleaving",ay:19,t:"Mekkah"},
  {n:83,a:"الْمُطَفِّفِينَ",l:"Al-Mutaffifin",e:"The Defrauding",ay:36,t:"Mekkah"},
  {n:84,a:"الِانشِقَاقُ",l:"Al-Inshiqaq",e:"The Sundering",ay:25,t:"Mekkah"},
  {n:85,a:"الْبُرُوجُ",l:"Al-Buruj",e:"The Mansions of the Stars",ay:22,t:"Mekkah"},
  {n:86,a:"الطَّارِقُ",l:"At-Tariq",e:"The Morning Star",ay:17,t:"Mekkah"},
  {n:87,a:"الْأَعْلَىٰ",l:"Al-A'la",e:"The Most High",ay:19,t:"Mekkah"},
  {n:88,a:"الْغَاشِيَةُ",l:"Al-Ghashiyah",e:"The Overwhelming",ay:26,t:"Mekkah"},
  {n:89,a:"الْفَجْرُ",l:"Al-Fajr",e:"The Dawn",ay:30,t:"Mekkah"},
  {n:90,a:"الْبَلَدُ",l:"Al-Balad",e:"The City",ay:20,t:"Mekkah"},
  {n:91,a:"الشَّمْسُ",l:"Ash-Shams",e:"The Sun",ay:15,t:"Mekkah"},
  {n:92,a:"اللَّيْلُ",l:"Al-Layl",e:"The Night",ay:21,t:"Mekkah"},
  {n:93,a:"الضُّحَىٰ",l:"Ad-Duha",e:"The Morning Hours",ay:11,t:"Mekkah"},
  {n:94,a:"الشَّرْحُ",l:"Al-Insyirah",e:"The Relief",ay:8,t:"Mekkah"},
  {n:95,a:"التِّينُ",l:"At-Tin",e:"The Fig",ay:8,t:"Mekkah"},
  {n:96,a:"الْعَلَقُ",l:"Al-'Alaq",e:"The Clot",ay:19,t:"Mekkah"},
  {n:97,a:"الْقَدْرُ",l:"Al-Qadr",e:"The Power",ay:5,t:"Mekkah"},
  {n:98,a:"الْبَيِّنَةُ",l:"Al-Bayyinah",e:"The Clear Proof",ay:8,t:"Madinah"},
  {n:99,a:"الزَّلْزَلَةُ",l:"Az-Zalzalah",e:"The Earthquake",ay:8,t:"Madinah"},
  {n:100,a:"الْعَادِيَاتُ",l:"Al-'Adiyat",e:"The Courser",ay:11,t:"Mekkah"},
  {n:101,a:"الْقَارِعَةُ",l:"Al-Qari'ah",e:"The Calamity",ay:11,t:"Mekkah"},
  {n:102,a:"التَّكَاثُرُ",l:"At-Takathur",e:"The Rivalry",ay:8,t:"Mekkah"},
  {n:103,a:"الْعَصْرُ",l:"Al-'Asr",e:"The Declining Day",ay:3,t:"Mekkah"},
  {n:104,a:"الْهُمَزَةُ",l:"Al-Humazah",e:"The Traducer",ay:9,t:"Mekkah"},
  {n:105,a:"الْفِيلُ",l:"Al-Fil",e:"The Elephant",ay:5,t:"Mekkah"},
  {n:106,a:"قُرَيْشٌ",l:"Quraysh",e:"Quraysh",ay:4,t:"Mekkah"},
  {n:107,a:"الْمَاعُونُ",l:"Al-Ma'un",e:"The Small Kindnesses",ay:7,t:"Mekkah"},
  {n:108,a:"الْكَوْثَرُ",l:"Al-Kawthar",e:"The Abundance",ay:3,t:"Mekkah"},
  {n:109,a:"الْكَافِرُونَ",l:"Al-Kafirun",e:"The Disbelievers",ay:6,t:"Mekkah"},
  {n:110,a:"النَّصْرُ",l:"An-Nasr",e:"The Divine Support",ay:3,t:"Madinah"},
  {n:111,a:"الْمَسَدُ",l:"Al-Lahab",e:"The Palm Fiber",ay:5,t:"Mekkah"},
  {n:112,a:"الْإِخْلَاصُ",l:"Al-Ikhlas",e:"The Sincerity",ay:4,t:"Mekkah"},
  {n:113,a:"الْفَلَقُ",l:"Al-Falaq",e:"The Daybreak",ay:5,t:"Mekkah"},
  {n:114,a:"النَّاسُ",l:"An-Nas",e:"Mankind",ay:6,t:"Mekkah"}
];

export const TAJWEED_MAP: Record<string, TajweedRule> = {
  ham_wasl:    { color:'#AAAAAA', label:'Hamzat ul Wasl',                    desc:'Hamzah sambung — tidak dibaca di awal kalimat jika disambung dari kata sebelumnya.' },
  slnt:        { color:'#AAAAAA', label:'Huruf Diam / Lam Syamsiyyah',        desc:'Huruf tidak diucapkan. Termasuk lam syamsiyyah pada ال yang lebur ke huruf berikutnya.' },
  madda_normal:{ color:'#537FFF', label:'Madd Thobi\u2019i (2 Harakat)',          desc:'Madd asli/normal — dipanjangkan 2 harakat (1 alif). Terjadi pada huruf ا و ي yang tidak diikuti hamzah atau sukun.' },
  madda_permissible:{ color:'#4050FF', label:'Madd Jaiz Munfashil (2–6 Harakat)', desc:'Madd boleh — huruf mad bertemu hamzah di kata berbeda. Boleh dibaca 2, 4, atau 6 harakat.' },
  madda_necessary:  { color:'#000EBC', label:'Madd Lazim (6 Harakat)',        desc:'Madd wajib — huruf mad diikuti huruf bersukun atau bertasydid. Wajib dibaca 6 harakat (3 alif). Contoh: الم، حم.' },
  madda_obligatory: { color:'#2144C1', label:'Madd Wajib Muttashil (4–5 Harakat)', desc:'Madd wajib — huruf mad bertemu hamzah dalam satu kata. Wajib dibaca minimal 4 harakat, boleh 5.' },
  qlq:         { color:'#DD0008', label:'Qalqalah',                           desc:'Lima huruf qalqalah (ق ط ب ج د) bersukun — dibaca dengan pantulan/getaran dari makhraj-nya. Makin kuat saat waqaf.' },
  ikhf_shfw:   { color:'#D500B7', label:'Ikhfa\u2019 Syafawi',                    desc:'Mim mati (مْ) bertemu huruf Ba (ب) — dibaca samar dengan dengung 2 harakat melalui dua bibir.' },
  ikhf:        { color:'#9400A8', label:'Ikhfa\u2019 Haqiqi',                     desc:'Nun mati atau tanwin bertemu 15 huruf ikhfa (ت ث ج د ذ ز س ش ص ض ط ظ ف ق ك) — dibaca samar dengan dengung 2 harakat.' },
  idghm_shfw:  { color:'#58B800', label:'Idgham Syafawi',                     desc:'Mim mati (مْ) bertemu mim (م) — lebur sempurna dengan dengung 2 harakat. Kedua bibir menutup rapat.' },
  iqlb:        { color:'#26BFFD', label:'Iqlab',                              desc:'Nun mati atau tanwin bertemu Ba (ب) — nun berubah jadi mim lalu dibaca dengung 2 harakat. Contoh: مِن بَعْد.' },
  idgh_ghn:    { color:'#169777', label:'Idgham Bighunnah',                   desc:'Nun mati atau tanwin bertemu ي ن م و — lebur masuk ke huruf berikutnya disertai dengung 2 harakat.' },
  idgh_w_ghn:  { color:'#169200', label:'Idgham Bilaghunnah',                 desc:'Nun mati atau tanwin bertemu ل atau ر — lebur tanpa dengung. Nun "hilang" sepenuhnya.' },
  idgh_mus:    { color:'#A1A1A1', label:'Idgham Mutajanisayn / Mutaqaribayn', desc:'Dua huruf berdekatan makhraj atau sifatnya bertemu — huruf pertama lebur ke huruf kedua.' },
  ghn:         { color:'#FF7E1E', label:'Ghunnah',                            desc:'Nun atau mim bertasydid — wajib didengungkan 2 harakat melalui rongga hidung.' },
};

export const JUZ_START: JuzStartMeta[] = [
  { j:1, s:1, a:1 }, { j:2, s:2, a:142 }, { j:3, s:2, a:253 }, { j:4, s:3, a:93 }, { j:5, s:4, a:24 },
  { j:6, s:4, a:148 }, { j:7, s:5, a:82 }, { j:8, s:6, a:111 }, { j:9, s:7, a:88 }, { j:10, s:8, a:41 },
  { j:11, s:9, a:93 }, { j:12, s:11, a:6 }, { j:13, s:12, a:53 }, { j:14, s:15, a:1 }, { j:15, s:17, a:1 },
  { j:16, s:18, a:75 }, { j:17, s:21, a:1 }, { j:18, s:23, a:1 }, { j:19, s:25, a:21 }, { j:20, s:27, a:56 },
  { j:21, s:29, a:46 }, { j:22, s:33, a:31 }, { j:23, s:36, a:28 }, { j:24, s:39, a:32 }, { j:25, s:41, a:47 },
  { j:26, s:46, a:1 }, { j:27, s:51, a:31 }, { j:28, s:58, a:1 }, { j:29, s:67, a:1 }, { j:30, s:78, a:1 }
];
