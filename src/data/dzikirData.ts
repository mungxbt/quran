export interface DzikirItem {
  id: string;
  title: string;
  target: number;
  arabic: string;
  latin: string;
  meaning: string;
  note: string;
}

export interface TasbihBenefit {
  text: string;
  source: string;
}

export interface TasbihPreset {
  id: string;
  label: string;
  arabic: string;
  latin: string;
  meaning: string;
  benefits: TasbihBenefit[];
  defaultTarget: number;
}

export const TASBIH_PRESETS: TasbihPreset[] = [
  {
    id: "subhanallah",
    label: "Tasbih",
    arabic: "سُبْحَانَ اللَّهِ",
    latin: "Subhanallah",
    meaning: "Maha Suci Allah dari segala kekurangan.",
    defaultTarget: 33,
    benefits: [
      {
        text: "Dua kalimat yang ringan di lisan, berat di timbangan amal, dan dicintai Ar-Rahman: Subhanallahi wabihamdih, Subhanallahil 'azhim.",
        source: "HR. Bukhari No. 6406 & Muslim No. 2694",
      },
      {
        text: "Siapa membaca Subhanallah 100× sehari, dicatat baginya 1.000 kebaikan atau dihapuskan darinya 1.000 kesalahan.",
        source: "HR. Muslim No. 2698",
      },
      {
        text: "Siapa mengucapkan Subhanallahil 'azhim wabihamdih, ditanamkan baginya satu pohon kurma di surga.",
        source: "HR. Tirmidzi No. 3464 (Shahih)",
      },
      {
        text: "Termasuk empat kalimat yang paling dicintai Allah, tidak masalah dari kalimat mana saja kamu memulainya.",
        source: "HR. Muslim No. 2137",
      },
      {
        text: "Tasbih dan tahmid (Subhanallah walhamdulillah) memenuhi ruang di antara langit dan bumi dengan pahala.",
        source: "HR. Muslim No. 223",
      },
    ],
  },
  {
    id: "alhamdulillah",
    label: "Tahmid",
    arabic: "الْحَمْدُ لِلَّهِ",
    latin: "Alhamdulillah",
    meaning: "Segala puji hanya milik Allah.",
    defaultTarget: 33,
    benefits: [
      {
        text: "Ucapan Alhamdulillah memenuhi timbangan amal kebaikan seorang hamba di hari kiamat.",
        source: "HR. Muslim No. 223",
      },
      {
        text: "Doa yang paling utama adalah Alhamdulillah, sedangkan dzikir yang paling utama adalah Laa ilaaha illallah.",
        source: "HR. Tirmidzi No. 3383 & Ibnu Majah (Hasan)",
      },
      {
        text: "Allah berjanji akan menambah nikmat-Nya bagi hamba yang senantiasa bersyukur dan memuji-Nya.",
        source: "QS. Ibrahim: 7",
      },
      {
        text: "Allah sangat ridha kepada seorang hamba yang memuji-Nya setiap kali selesai makan atau minum.",
        source: "HR. Muslim No. 2734",
      },
      {
        text: "Setiap bacaan tahmid bernilai sedekah bagi persendian tubuh seorang muslim.",
        source: "HR. Muslim No. 720",
      },
    ],
  },
  {
    id: "allahuakbar",
    label: "Takbir",
    arabic: "اللَّهُ أَكْبَرُ",
    latin: "Allahu Akbar",
    meaning: "Allah Maha Besar.",
    defaultTarget: 33,
    benefits: [
      {
        text: "Membaca Subhanallah, Alhamdulillah, Laa ilaaha illallah, dan Allahu Akbar lebih dicintai Nabi ﷺ daripada segala sesuatu yang disinari matahari.",
        source: "HR. Muslim No. 2695",
      },
      {
        text: "Termasuk empat kalimat terbaik yang paling dicintai Allah dan menjadi amal saleh yang kekal (Al-Baqiyat Ash-Shalihat).",
        source: "HR. Muslim No. 2137 & Ahmad (Shahih)",
      },
      {
        text: "Setiap ucapan takbir bernilai pahala sedekah bagi orang yang mengucapkannya.",
        source: "HR. Muslim No. 720",
      },
      {
        text: "Mengucapkan tasbih, tahmid, dan takbir masing-masing 33× seusai shalat mengampuni dosa meski sebanyak buih di lautan.",
        source: "HR. Muslim No. 597",
      },
      {
        text: "Dianjurkan mengucapkannya saat naik ke tempat tinggi atau saat merasakan keagungan ciptaan Allah.",
        source: "HR. Bukhari No. 2993",
      },
    ],
  },
  {
    id: "istighfar",
    label: "Istighfar",
    arabic: "أَسْتَغْفِرُ اللَّهَ الْعَظِيمَ",
    latin: "Astaghfirullahal 'azhim",
    meaning: "Aku memohon ampun kepada Allah Yang Maha Agung.",
    defaultTarget: 100,
    benefits: [
      {
        text: "Rasulullah ﷺ sendiri beristighfar dan bertaubat kepada Allah lebih dari 70 hingga 100 kali setiap harinya.",
        source: "HR. Bukhari No. 6307 & Muslim No. 2702",
      },
      {
        text: "Istighfar mendatangkan ampunan Allah, menurunkan hujan berkah, melapangkan harta, keturunan, serta kebaikan hidup.",
        source: "QS. Nuh: 10–12",
      },
      {
        text: "Beruntunglah orang yang mendapati banyak catatan istighfar pada lembaran amalnya di hari kiamat.",
        source: "HR. Ibnu Majah No. 3818 (Shahih)",
      },
      {
        text: "Allah tidak akan menurunkan azab kepada suatu kaum selama mereka masih senantiasa beristighfar memohon ampun.",
        source: "QS. Al-Anfal: 33",
      },
      {
        text: "Siapa membaca Astaghfirullahal 'azhim alladzii laa ilaaha illa huwal hayyul qayyuum wa atuubu ilaih, diampuni dosanya.",
        source: "HR. Abu Dawud No. 1517 & Tirmidzi (Shahih)",
      },
      {
        text: "Mengingat Allah dan memohon ampun menjadi sebab turunnya ketenteraman di dalam hati.",
        source: "QS. Ar-Ra'd: 28",
      },
    ],
  },
  {
    id: "tahlil",
    label: "Tahlil",
    arabic: "لَا إِلَٰهَ إِلَّا اللَّهُ",
    latin: "Laa ilaaha illallah",
    meaning: "Tiada sesembahan yang berhak disembah selain Allah.",
    defaultTarget: 100,
    benefits: [
      {
        text: "Dzikir yang paling utama adalah ucapan Laa ilaaha illallah.",
        source: "HR. Tirmidzi No. 3383 (Hasan)",
      },
      {
        text: "Orang yang paling berbahagia mendapatkan syafaat Nabi ﷺ di hari kiamat adalah yang mengucapkan Laa ilaaha illallah dengan tulus dari hatinya.",
        source: "HR. Bukhari No. 99",
      },
      {
        text: "Membaca tahlil lengkap 100× sehari berpahala setara membebaskan 10 budak, dicatat 100 kebaikan, dihapus 100 dosa, dan dijaga dari setan hingga sore.",
        source: "HR. Bukhari No. 3293 & Muslim No. 2691",
      },
      {
        text: "Perbaruilah iman kalian dengan memperbanyak ucapan Laa ilaaha illallah.",
        source: "HR. Ahmad No. 8710 (Hasan)",
      },
      {
        text: "Siapa yang akhir ucapannya di dunia adalah Laa ilaaha illallah, maka ia akan masuk surga.",
        source: "HR. Abu Dawud No. 3116 (Shahih)",
      },
      {
        text: "Allah mengharamkan api neraka bagi orang yang mengucapkan Laa ilaaha illallah semata-mata mengharap wajah Allah.",
        source: "HR. Bukhari No. 425 & Muslim No. 33",
      },
    ],
  },
  {
    id: "shalawat",
    label: "Shalawat",
    arabic: "اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ",
    latin: "Allahumma shalli 'ala Muhammad",
    meaning: "Ya Allah, limpahkanlah rahmat kepada Nabi Muhammad ﷺ.",
    defaultTarget: 100,
    benefits: [
      {
        text: "Siapa bershalawat kepada Nabi ﷺ satu kali, maka Allah akan bershalawat (melimpahkan rahmat) kepadanya sepuluh kali.",
        source: "HR. Muslim No. 408",
      },
      {
        text: "Untuk setiap satu shalawat, Allah membalas 10 rahmat, menghapus 10 kesalahan, dan mengangkat 10 derajatnya.",
        source: "HR. An-Nasa'i No. 1297 (Shahih)",
      },
      {
        text: "Orang yang paling dekat kedudukannya dengan Nabi ﷺ pada hari kiamat adalah yang paling banyak bershalawat kepada beliau.",
        source: "HR. Tirmidzi No. 484 (Hasan)",
      },
      {
        text: "Memperbanyak shalawat menjadi sebab dicukupkannya urusan/kegelisahan hidup serta diampuninya dosa-dosa.",
        source: "HR. Tirmidzi No. 2457 (Hasan Shahih)",
      },
      {
        text: "Allah dan para malaikat-Nya bershalawat untuk Nabi; orang-orang beriman diperintahkan bershalawat dan memberi salam kepadanya.",
        source: "QS. Al-Ahzab: 56",
      },
      {
        text: "Memulai doa dengan memuji Allah dan bershalawat kepada Nabi ﷺ merupakan adab utama agar doa lebih mudah dikabulkan.",
        source: "HR. Abu Dawud No. 1481 & Tirmidzi (Shahih)",
      },
    ],
  },
];

const SHARED_QURAN_ITEMS: DzikirItem[] = [
  {
    id: "ayat_kursi",
    title: "Ayat Kursi",
    target: 1,
    arabic:
      "اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ ۚ لَا تَأْخُذُهُ سِنَةٌ وَلَا نَوْمٌ ۚ لَهُ مَا فِي السَّمَاوَاتِ وَمَا فِي الْأَرْضِ ۗ مَنْ ذَا الَّذِي يَشْفَعُ عِنْدَهُ إِلَّا بِإِذْنِهِ ۚ يَعْلَمُ مَا بَيْنَ أَيْدِيهِمْ وَمَا خَلْفَهُمْ ۖ وَلَا يُحِيطُونَ بِشَيْءٍ مِنْ عِلْمِهِ إِلَّا بِمَا شَاءَ ۚ وَسِعَ كُرْسِيُّهُ السَّمَاوَاتِ وَالْأَرْضَ ۖ وَلَا يَئُودُهُ حِفْظُهُمَا ۚ وَهُوَ الْعَلِيُّ الْعَظِيمُ",
    latin:
      "Allahu laa ilaaha illa huwal hayyul qayyuum, laa ta'khudzuhu sinatuw walaa naum, lahu maa fis samaawaati wamaa fil ardh...",
    meaning:
      "Allah, tiada tuhan yang berhak disembah selain Dia Yang Maha Hidup dan terus-menerus mengurus makhluk-Nya. Tidak mengantuk dan tidak tidur. Milik-Nya segala yang ada di langit dan di bumi.",
    note: "Dibaca 1× — penjagaan hingga waktu berikutnya.",
  },
  {
    id: "al_ikhlas",
    title: "Surah Al-Ikhlas",
    target: 3,
    arabic:
      "قُلْ هُوَ اللَّهُ أَحَدٌ ۝ اللَّهُ الصَّمَدُ ۝ لَمْ يَلِدْ وَلَمْ يُولَدْ ۝ وَلَمْ يَكُنْ لَهُ كُفُوًا أَحَدٌ",
    latin:
      "Qul huwallahu ahad. Allahush shamad. Lam yalid walam yuulad. Walam yakul lahu kufuwan ahad.",
    meaning:
      "Katakanlah: Dialah Allah Yang Maha Esa, tempat bergantung segala sesuatu, tidak beranak dan tidak diperanakkan, serta tiada yang setara dengan-Nya.",
    note: "Dibaca 3× pagi & petang.",
  },
  {
    id: "al_falaq",
    title: "Surah Al-Falaq",
    target: 3,
    arabic:
      "قُلْ أَعُوذُ بِرَبِّ الْفَلَقِ ۝ مِنْ شَرِّ مَا خَلَقَ ۝ وَمِنْ شَرِّ غَاسِقٍ إِذَا وَقَبَ ۝ وَمِنْ شَرِّ النَّفَّاثَاتِ فِي الْعُقَدِ ۝ وَمِنْ شَرِّ حَاسِدٍ إِذَا حَسَدَ",
    latin:
      "Qul a'uudzu birabbil falaq. Min syarri maa khalaq. Wamin syarri ghaasiqin idzaa waqab. Wamin syarrin naffaatsaati fil 'uqad. Wamin syarri haasidin idzaa hasad.",
    meaning:
      "Aku berlindung kepada Rabb yang menguasai waktu subuh dari kejahatan makhluk, gelapnya malam, sihir, dan kedengkian orang yang hasad.",
    note: "Dibaca 3× pagi & petang.",
  },
  {
    id: "an_nas",
    title: "Surah An-Nas",
    target: 3,
    arabic:
      "قُلْ أَعُوذُ بِرَبِّ النَّاسِ ۝ مَلِكِ النَّاسِ ۝ إِلَٰهِ النَّاسِ ۝ مِنْ شَرِّ الْوَسْوَاسِ الْخَنَّاسِ ۝ الَّذِي يُوَسْوِسُ فِي صُدُورِ النَّاسِ ۝ مِنَ الْجِنَّةِ وَالنَّاسِ",
    latin:
      "Qul a'uudzu birabbin naas. Malikin naas. Ilaahin naas. Min syarril waswaasil khannaas. Alladzii yuwaswisu fii shuduurin naas. Minal jinnati wannaas.",
    meaning:
      "Aku berlindung kepada Rabb, Raja, dan Sesembahan manusia dari bisikan buruk yang tersembunyi di dalam dada, baik dari golongan jin maupun manusia.",
    note: "Dibaca 3× pagi & petang.",
  },
];

const SHARED_CLOSING_ITEMS: DzikirItem[] = [
  {
    id: "sayyidul_istighfar",
    title: "Sayyidul Istighfar",
    target: 1,
    arabic:
      "اللَّهُمَّ أَنْتَ رَبِّي لَا إِلَٰهَ إِلَّا أَنْتَ، خَلَقْتَنِي وَأَنَا عَبْدُكَ، وَأَنَا عَلَى عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ، أَعُوذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ، أَبُوءُ لَكَ بِنِعْمَتِكَ عَلَيَّ، وَأَبُوءُ بِذَنْبِي فَاغْفِرْ لِي فَإِنَّهُ لَا يَغْفِرُ الذُّنُوبَ إِلَّا أَنْتَ",
    latin:
      "Allahumma anta rabbii laa ilaaha illaa anta, khalaqtanii wa anaa 'abduka, wa anaa 'alaa 'ahdika wa wa'dika mastatha'tu, a'uudzu bika min syarri maa shana'tu, abuu-u laka bini'matika 'alayya wa abuu-u bidzanbii faghfir lii fa-innahu laa yaghfirudz dzunuuba illaa anta.",
    meaning:
      "Ya Allah, Engkaulah Rabbku, tiada sesembahan yang hak selain Engkau. Engkau menciptakanku dan aku hamba-Mu. Aku mengakui nikmat-Mu dan dosa-dosaku, maka ampunilah aku.",
    note: "Penghulu istighfar — dibaca 1× dengan penuh keyakinan.",
  },
  {
    id: "ridho_billah",
    title: "Ridha kepada Allah, Islam & Nabi",
    target: 3,
    arabic:
      "رَضِيتُ بِاللَّهِ رَبًّا، وَبِالْإِسْلَامِ دِينًا، وَبِمُحَمَّدٍ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ نَبِيًّا",
    latin: "Radhiitu billaahi rabbaa, wabil islaami diinaa, wabi Muhammadin shallallaahu 'alaihi wasallama nabiyyaa.",
    meaning:
      "Aku ridha Allah sebagai Rabbku, Islam sebagai agamaku, dan Nabi Muhammad ﷺ sebagai nabiku.",
    note: "Dibaca 3× pagi & petang.",
  },
  {
    id: "bismillah_la_yadurru",
    title: "Perlindungan dari Segala Mudharat",
    target: 3,
    arabic:
      "بِسْمِ اللَّهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ وَهُوَ السَّمِيعُ الْعَلِيمُ",
    latin:
      "Bismillaahil ladzii laa yadhurru ma'asmihi syai-un fil ardhi walaa fis samaa-i wahuwas samii'ul 'aliim.",
    meaning:
      "Dengan nama Allah yang bersama nama-Nya tidak ada sesuatu pun di bumi maupun di langit yang dapat membahayakan, dan Dia Maha Mendengar lagi Maha Mengetahui.",
    note: "Dibaca 3× pagi & petang.",
  },
  {
    id: "ya_hayyu",
    title: "Memohon Pertolongan & Perbaikan Urusan",
    target: 1,
    arabic:
      "يَا حَيُّ يَا قَيُّومُ بِرَحْمَتِكَ أَسْتَغِيثُ، أَصْلِحْ لِي شَأْنِي كُلَّهُ وَلَا تَكِلْنِي إِلَى نَفْسِي طَرْفَةَ عَيْنٍ",
    latin:
      "Yaa hayyu yaa qayyuum birahmatika astaghiits, ashlih lii sya'nii kullahu walaa takilnii ilaa nafsii tharfata 'ain.",
    meaning:
      "Wahai Yang Maha Hidup dan terus mengurus makhluk-Nya, dengan rahmat-Mu aku memohon pertolongan. Perbaikilah seluruh urusanku dan jangan serahkan diriku kepada diriku sendiri meski sekejap mata.",
    note: "Dibaca 1× pagi & petang.",
  },
  {
    id: "subhanallah_wabihamdih",
    title: "Tasbih & Tahmid",
    target: 100,
    arabic: "سُبْحَانَ اللَّهِ وَبِحَمْدِهِ",
    latin: "Subhaanallaahi wa bihamdih.",
    meaning: "Maha Suci Allah dan segala puji bagi-Nya.",
    note: "Dibaca 100× pagi & petang.",
  },
  {
    id: "tahlil_10",
    title: "Dzikir Tauhid",
    target: 10,
    arabic:
      "لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ",
    latin:
      "Laa ilaaha illallaahu wahdahu laa syariika lah, lahul mulku walahul hamdu wahuwa 'alaa kulli syai-in qadiir.",
    meaning:
      "Tiada sesembahan yang hak selain Allah semata, tiada sekutu bagi-Nya. Milik-Nya kerajaan dan segala pujian, dan Dia Maha Kuasa atas segala sesuatu.",
    note: "Dibaca 10× (atau 100× di pagi hari).",
  },
];

export const DZIKIR_PAGI: DzikirItem[] = [
  ...SHARED_QURAN_ITEMS,
  {
    id: "ashbahna_mulku",
    title: "Dzikir Memasuki Pagi",
    target: 1,
    arabic:
      "أَصْبَحْنَا وَأَصْبَحَ الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ",
    latin:
      "Ashbahnaa wa ashbahal mulku lillaah, walhamdulillaah, laa ilaaha illallaahu wahdahu laa syariika lah, lahul mulku walahul hamdu wahuwa 'alaa kulli syai-in qadiir.",
    meaning:
      "Kami memasuki waktu pagi dan kerajaan pun milik Allah. Segala puji bagi Allah, tiada sekutu bagi-Nya, dan Dia Maha Kuasa atas segala sesuatu.",
    note: "Khusus waktu pagi — dibaca 1×.",
  },
  {
    id: "allahumma_bika_ashbahna",
    title: "Berserah Diri di Pagi Hari",
    target: 1,
    arabic:
      "اللَّهُمَّ بِكَ أَصْبَحْنَا، وَبِكَ أَمْسَيْنَا، وَبِكَ نَحْيَا، وَبِكَ نَمُوتُ، وَإِلَيْكَ النُّشُورُ",
    latin:
      "Allahumma bika ashbahnaa, wa bika amsainaa, wa bika nahyaa, wa bika namuutu, wa ilaikan nusyuur.",
    meaning:
      "Ya Allah, dengan rahmat-Mu kami memasuki pagi dan petang, dengan-Mu kami hidup dan wafat, serta kepada-Mu kami dibangkitkan.",
    note: "Khusus waktu pagi — dibaca 1×.",
  },
  {
    id: "ilman_nafian",
    title: "Doa Ilmu, Rezeki & Amal",
    target: 1,
    arabic:
      "اللَّهُمَّ إِنِّي أَسْأَلُكَ عِلْمًا نَافِعًا، وَرِزْقًا طَيِّبًا، وَعَمَلًا مُتَقَبَّلًا",
    latin: "Allahumma innii as-aluka 'ilman naafi'aa, wa rizqan thayyibaa, wa 'amalan mutaqabbalaa.",
    meaning:
      "Ya Allah, aku memohon kepada-Mu ilmu yang bermanfaat, rezeki yang baik dan halal, serta amal yang diterima.",
    note: "Dibaca 1× di pagi hari.",
  },
  ...SHARED_CLOSING_ITEMS,
];

export const DZIKIR_PETANG: DzikirItem[] = [
  ...SHARED_QURAN_ITEMS,
  {
    id: "amsaina_mulku",
    title: "Dzikir Memasuki Petang",
    target: 1,
    arabic:
      "أَمْسَيْنَا وَأَمْسَى الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ",
    latin:
      "Amsainaa wa amsal mulku lillaah, walhamdulillaah, laa ilaaha illallaahu wahdahu laa syariika lah, lahul mulku walahul hamdu wahuwa 'alaa kulli syai-in qadiir.",
    meaning:
      "Kami memasuki waktu petang dan kerajaan pun milik Allah. Segala puji bagi Allah, tiada sekutu bagi-Nya, dan Dia Maha Kuasa atas segala sesuatu.",
    note: "Khusus waktu petang — dibaca 1×.",
  },
  {
    id: "allahumma_bika_amsaina",
    title: "Berserah Diri di Petang Hari",
    target: 1,
    arabic:
      "اللَّهُمَّ بِكَ أَمْسَيْنَا، وَبِكَ أَصْبَحْنَا، وَبِكَ نَحْيَا، وَبِكَ نَمُوتُ، وَإِلَيْكَ الْمَصِيرُ",
    latin:
      "Allahumma bika amsainaa, wa bika ashbahnaa, wa bika nahyaa, wa bika namuutu, wa ilaikal mashiir.",
    meaning:
      "Ya Allah, dengan rahmat-Mu kami memasuki petang dan pagi, dengan-Mu kami hidup dan wafat, serta kepada-Mu tempat kembali.",
    note: "Khusus waktu petang — dibaca 1×.",
  },
  {
    id: "audzu_bikalimatillah",
    title: "Perlindungan di Waktu Petang",
    target: 3,
    arabic: "أَعُوذُ بِكَلِمَاتِ اللَّهِ التَّامَّاتِ مِنْ شَرِّ مَا خَلَقَ",
    latin: "A'uudzu bikalimaatillaahit taammaati min syarri maa khalaq.",
    meaning:
      "Aku berlindung dengan kalimat-kalimat Allah yang sempurna dari keburukan segala makhluk ciptaan-Nya.",
    note: "Khusus waktu petang — dibaca 3×.",
  },
  ...SHARED_CLOSING_ITEMS,
];
