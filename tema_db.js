/**
 * ============================================================
 *  TEMA_DB — Database Tema Qurani untuk mungxbt.site
 * ============================================================
 *
 *  File ini terpisah dari index.html supaya mudah diedit,
 *  dikembangkan, atau di-review tanpa menyentuh kode utama.
 *
 *  Cara pakai di index.html:
 *    <script src="tema_db.js"></script>
 *    (letakkan SEBELUM <script> utama yang pakai TEMA_DB)
 *
 *  Format setiap entri:
 *  {
 *    label   : 'Nama Tema',          // ditampilkan di UI
 *    icon    : '🌟',                 // emoji di banner hasil
 *    keywords: ['kata1','kata2',...], // trigger pencarian
 *    ayat    : [
 *      { s: <surahNum>, a: <ayatNum>, l: 'Deskripsi singkat' },
 *      ...
 *    ]
 *  }
 *
 *  Tips keyword:
 *  - Kata < 5 huruf → harus EXACT match (hati-hati singkatan!)
 *  - Kata ≥ 5 huruf → toleransi fuzzy 1 karakter (typo ringan)
 *  - Hindari substring ambigu, misal "gay" ada di "gaya" → pakai
 *    frasa lengkap seperti "gaya hidup" bukan kata tunggal pendek
 *  - Duplikat tema → sistem akan merge & dedup ayatnya otomatis
 *
 * ============================================================
 *  AUDIT LOG (terakhir diperbarui):
 *  - Fix: keyword "gaya hidup mewah/sederhana" diganti frasa
 *    lengkap untuk hindari false match keyword "gay"
 *  - Fix: duplikat tema Riba, Sabar Kemiskinan, Hijrah, Waktu,
 *    Ikhlas, Berfikir, Fitnah, Wanita → digabung jadi 1 entri
 *  - Fix: keyword "kasih" di Jodoh & Cinta terlalu pendek (5 chr
 *    tapi match ke banyak kata lain) → tetap tapi diprioritaskan
 *  - Tambah: tema "Kaum Luth & Larangan Perbuatan Keji"
 *  - Tambah: keyword lebih lengkap di beberapa tema
 * ============================================================
 */

// Format: { label, icon, keywords[], ayat:[{s,a,l}] }
const TEMA_DB = [

  // ── 01. REZEKI & KEBERKAHAN ───────────────────────────────
  { label:'Rezeki & Keberkahan', icon:'💰',
    keywords:['rezeki','rizki','rizq','berkah','karunia','nafkah','harta',
              'kaya','miskin','fakir','penghasilan','mata pencaharian'],
    ayat:[
      {s:2,  a:3,   l:'Infak dari rezeki yang diberikan'},
      {s:2,  a:172, l:'Makan yang baik & bersyukur'},
      {s:2,  a:261, l:'Perumpamaan sedekah'},
      {s:11, a:6,   l:'Setiap makhluk ada rezekinya'},
      {s:16, a:71,  l:'Allah lebihkan sebagian dalam rezeki'},
      {s:17, a:30,  l:'Allah lapangkan & sempitkan rezeki'},
      {s:29, a:60,  l:'Makhluk tidak bawa rezekinya sendiri'},
      {s:34, a:39,  l:'Berinfak diganti oleh Allah'},
      {s:35, a:29,  l:'Berharap rezeki yang tidak akan habis'},
      {s:51, a:22,  l:'Rezekimu ada di langit'},
      {s:62, a:10,  l:'Bertebarlah di bumi & cari karunia Allah'},
      {s:65, a:3,   l:'Barang siapa tawakkal, Allah cukupkan'},
    ]
  },

  // ── 02. REZEKI & PEKERJAAN ────────────────────────────────
  { label:'Rezeki & Pekerjaan', icon:'🛠️',
    keywords:['kerja','bekerja','usaha','ikhtiar','profesi','karir',
              'bisnis','dagang','jual beli','wirausaha','karyawan',
              'pengangguran','mencari nafkah'],
    ayat:[
      {s:2,  a:275, l:'Allah halalkan jual beli'},
      {s:4,  a:29,  l:'Jangan makan harta dengan batil'},
      {s:9,  a:105, l:'Bekerjalah, Allah lihat amalmu'},
      {s:11, a:61,  l:'Allah jadikan kamu pemakmur bumi'},
      {s:28, a:77,  l:'Jangan lupakan bagianmu di dunia'},
      {s:62, a:10,  l:'Bertebarlah di bumi cari karunia Allah'},
      {s:67, a:15,  l:'Bumi mudah dijalani, cari rezeki-Nya'},
    ]
  },

  // ── 03. PERNIKAHAN & RUMAH TANGGA ────────────────────────
  { label:'Pernikahan & Rumah Tangga', icon:'💍',
    keywords:['nikah','kawin','pernikahan','rumah tangga','suami','istri',
              'menikah','mahar','cerai','talak','pasangan','poligami',
              'perkawinan','pernikahan islami','menikah muda'],
    ayat:[
      {s:2,  a:221, l:'Jangan nikahi musyrik sampai beriman'},
      {s:2,  a:228, l:'Hak suami istri setara'},
      {s:4,  a:1,   l:'Diciptakan dari satu jiwa, pasangannya'},
      {s:4,  a:19,  l:'Bergaul dengan istri secara baik'},
      {s:4,  a:34,  l:'Suami pemimpin keluarga'},
      {s:9,  a:71,  l:'Mukmin laki & perempuan saling melindungi'},
      {s:24, a:32,  l:'Nikahkan yang sendirian di antaramu'},
      {s:30, a:21,  l:'Pasangan sebagai ketenangan & kasih sayang'},
      {s:33, a:35,  l:'Laki & perempuan yang berserah diri'},
      {s:65, a:1,   l:'Hukum talak & masa iddah'},
    ]
  },

  // ── 04. ANAK & KETURUNAN ──────────────────────────────────
  { label:'Anak & Keturunan', icon:'👶',
    keywords:['anak','keturunan','dzuriyah','zuriat','lahir','hamil',
              'didik','asuh','yatim','mendidik anak','parenting',
              'anak soleh','doa untuk anak'],
    ayat:[
      {s:2,  a:233, l:'Menyusui & nafkah anak'},
      {s:3,  a:38,  l:'Doa Zakaria meminta keturunan'},
      {s:14, a:40,  l:'Doa Ibrahim: jadikan anak shalat'},
      {s:17, a:31,  l:'Jangan bunuh anak karena kemiskinan'},
      {s:19, a:5,   l:'Zakaria takut tidak ada pewaris'},
      {s:25, a:74,  l:'Doa istri & keturunan penyejuk hati'},
      {s:31, a:13,  l:'Luqman nasihati anaknya'},
      {s:31, a:17,  l:'Luqman: shalat & bersabar'},
      {s:46, a:15,  l:'Berbuat baik kepada orang tua & anak'},
      {s:66, a:6,   l:'Jaga dirimu & keluargamu dari api neraka'},
    ]
  },

  // ── 05. KESEHATAN & PENYAKIT ──────────────────────────────
  { label:'Kesehatan & Penyakit', icon:'🏥',
    keywords:['sakit','penyakit','sehat','kesehatan','sembuh','obat',
              'syifa','derita','ikhtiar sembuh','doa orang sakit',
              'kesembuhan','ruqyah sakit','minta disembuhkan'],
    ayat:[
      {s:2,  a:155, l:'Diuji dengan rasa takut & lapar'},
      {s:2,  a:286, l:'Allah tidak bebani melebihi kemampuan'},
      {s:10, a:57,  l:'Al-Quran sebagai penyembuh'},
      {s:16, a:69,  l:'Dari madu ada penyembuhan'},
      {s:17, a:82,  l:'Al-Quran penyembuh & rahmat'},
      {s:21, a:83,  l:'Doa Ayyub saat sakit'},
      {s:26, a:80,  l:'Ketika sakit, Allah yang menyembuhkan'},
      {s:39, a:53,  l:'Jangan berputus asa dari rahmat Allah'},
      {s:94, a:5,   l:'Sesungguhnya setelah kesulitan ada kemudahan'},
    ]
  },

  // ── 06. SABAR & UJIAN ─────────────────────────────────────
  { label:'Sabar & Ujian', icon:'⚖️',
    keywords:['sabar','ujian','cobaan','tabah','tegar','bala',
              'musibah','ketabahan','bersabar','tidak kuat','kuat bertahan',
              'melewati ujian','lulus ujian hidup'],
    ayat:[
      {s:2,  a:153, l:'Minta tolong dengan sabar & shalat'},
      {s:2,  a:155, l:'Kami uji dengan sedikit ketakutan'},
      {s:2,  a:156, l:'Inna lillahi wa inna ilaihi rajiun'},
      {s:2,  a:177, l:'Bersabar dalam kepayahan & peperangan'},
      {s:3,  a:200, l:'Bersabarlah & kuatkan kesabaran'},
      {s:8,  a:46,  l:'Bersabarlah, Allah bersama orang sabar'},
      {s:16, a:126, l:'Bersabar itu lebih baik bagimu'},
      {s:39, a:10,  l:'Orang sabar diberi pahala tanpa batas'},
      {s:103,a:3,   l:'Saling berwasiat untuk sabar'},
    ]
  },

  // ── 07. TOBAT & AMPUNAN ───────────────────────────────────
  { label:'Tobat & Ampunan', icon:'🤲',
    keywords:['tobat','taubat','ampun','maaf','istighfar','dosa',
              'salah','maghfiroh','maghfirah','pengampunan','mohon ampun',
              'minta ampunan','bertobat','kembali ke Allah'],
    ayat:[
      {s:2,  a:222, l:'Allah cinta orang bertaubat'},
      {s:3,  a:135, l:'Mengingat Allah & minta ampun dosa'},
      {s:4,  a:110, l:'Berbuat dosa lalu minta ampun, Allah pengampun'},
      {s:6,  a:54,  l:'Allah tetapkan kasih sayang'},
      {s:20, a:82,  l:'Aku Maha Pengampun bagi yang taubat'},
      {s:25, a:70,  l:'Kejahatan diganti kebaikan oleh Allah'},
      {s:39, a:53,  l:'Jangan berputus asa dari rahmat Allah'},
      {s:66, a:8,   l:'Bertaubatlah dengan tobat yang sungguh-sungguh'},
    ]
  },

  // ── 08. DOA & ZIKIR ───────────────────────────────────────
  { label:'Doa & Zikir', icon:'📿',
    keywords:['doa','zikir','dzikir','wirid','istighfar','tasbih',
              'shalawat','mohon','meminta','panjatkan','doa mustajab',
              'waktu terbaik berdoa','doa tidak dikabulkan'],
    ayat:[
      {s:2,  a:152, l:'Ingatlah Aku, Aku ingat kamu'},
      {s:2,  a:186, l:'Aku dekat, Aku kabulkan doa'},
      {s:3,  a:8,   l:'Doa: jangan palingkan hati kami'},
      {s:7,  a:55,  l:'Berdoalah rendah hati & berbisik'},
      {s:13, a:28,  l:'Dengan zikir hati menjadi tenang'},
      {s:17, a:110, l:'Berdoa dengan Allah atau Ar-Rahman'},
      {s:40, a:60,  l:'Berdoalah, Aku kabulkan'},
      {s:76, a:25,  l:'Sebutlah nama Tuhanmu pagi & sore'},
    ]
  },

  // ── 09. SHALAT & IBADAH ───────────────────────────────────
  { label:'Shalat & Ibadah', icon:'🕌',
    keywords:['shalat','salat','ibadah','sembah','solat','subuh',
              'zuhur','asar','maghrib','isya','jumat','sujud','rukuk',
              'khusyuk','shalat berjamaah','shalat fardhu','tahajud',
              'shalat malam','qiyamul lail'],
    ayat:[
      {s:2,  a:3,   l:'Yang mendirikan shalat'},
      {s:2,  a:238, l:'Pelihara shalat, khususnya shalat wusta'},
      {s:4,  a:103, l:'Shalat adalah kewajiban yang ditentukan'},
      {s:20, a:14,  l:'Dirikanlah shalat untuk mengingat-Ku'},
      {s:23, a:1,   l:'Beruntung orang yang khusyuk shalatnya'},
      {s:29, a:45,  l:'Shalat cegah perbuatan keji & mungkar'},
      {s:62, a:9,   l:'Segerakan ke shalat Jumat'},
      {s:107,a:4,   l:'Celakalah orang yang lalai shalatnya'},
    ]
  },

  // ── 10. PUASA & RAMADAN ───────────────────────────────────
  { label:'Puasa & Ramadan', icon:'🌙',
    keywords:['puasa','ramadan','ramadhan','shaum','sahur','buka',
              'iftar','lailatul qadar','zakat fitrah','i\'tikaf',
              'malam lailatul qadar','puasa sunnah','puasa senin kamis'],
    ayat:[
      {s:2,  a:183, l:'Diwajibkan puasa atas kamu'},
      {s:2,  a:184, l:'Fidyah bagi yang tidak mampu'},
      {s:2,  a:185, l:'Ramadan bulan diturunkannya Al-Quran'},
      {s:2,  a:187, l:'Halal bagi kamu malam hari saat puasa'},
      {s:97, a:1,   l:'Malam Lailatul Qadar lebih baik dari 1000 bulan'},
    ]
  },

  // ── 11. ZAKAT & SEDEKAH ───────────────────────────────────
  { label:'Zakat & Sedekah', icon:'💝',
    keywords:['zakat','sedekah','infak','dermawan','berbagi','wakaf',
              'shadaqah','sodaqoh','berderma','sodakoh','shodaqoh',
              'jariyah','amal jariyah'],
    ayat:[
      {s:2,  a:177, l:'Memberikan harta yang dicintai'},
      {s:2,  a:261, l:'Perumpamaan sedekah di jalan Allah'},
      {s:2,  a:271, l:'Sedekah terang-terangan & tersembunyi'},
      {s:3,  a:92,  l:'Belum sampai kebajikan sebelum infak yang dicintai'},
      {s:9,  a:60,  l:'Golongan yang berhak menerima zakat'},
      {s:57, a:7,   l:'Infakkan sebagian harta'},
      {s:92, a:18,  l:'Yang memberi untuk menyucikan diri'},
    ]
  },

  // ── 12. HAJI & UMRAH ──────────────────────────────────────
  { label:'Haji & Umrah', icon:'🕋',
    keywords:['haji','umrah','mekah','madinah','kabah','ka\'bah',
              'masjidil haram','ihram','tawaf','sa\'i','ibadah haji',
              'manasik','wukuf','arafah','haji mabrur'],
    ayat:[
      {s:2,  a:196, l:'Sempurnakan haji & umrah'},
      {s:2,  a:197, l:'Bekal terbaik adalah takwa'},
      {s:3,  a:97,  l:'Wajib haji bagi yang mampu'},
      {s:22, a:27,  l:'Serukan manusia untuk haji'},
      {s:22, a:28,  l:'Agar menyaksikan manfaat-manfaat mereka'},
    ]
  },

  // ── 13. SYUKUR & NIKMAT ───────────────────────────────────
  { label:'Syukur & Nikmat', icon:'🌟',
    keywords:['syukur','bersyukur','terima kasih','nikmat','anugerah',
              'kenikmatan','karunia','tidak bersyukur','lupa bersyukur',
              'mensyukuri nikmat'],
    ayat:[
      {s:2,  a:152, l:'Ingatlah Aku niscaya Aku ingat kamu'},
      {s:14, a:7,   l:'Bersyukur, Aku tambah nikmat-Ku'},
      {s:16, a:18,  l:'Tidak bisa hitung nikmat Allah'},
      {s:31, a:12,  l:'Syukur itu untuk dirimu sendiri'},
      {s:55, a:13,  l:'Maka nikmat Tuhanmu yang mana kamu dustakan'},
      {s:93, a:11,  l:'Ceritakan nikmat Tuhanmu'},
    ]
  },

  // ── 14. KELUARGA & ORANG TUA ──────────────────────────────
  { label:'Keluarga & Orang Tua', icon:'👨‍👩‍👧',
    keywords:['orang tua','ortu','ibu','bapak','ayah','keluarga',
              'birrul walidain','durhaka','hormat','berbakti','bakti',
              'dosa pada orang tua','orang tua meninggal','doa untuk orang tua'],
    ayat:[
      {s:2,  a:83,  l:'Berbuat baik kepada ibu bapak'},
      {s:4,  a:36,  l:'Jangan syirik, berbuat baik pada orang tua'},
      {s:6,  a:151, l:'Jangan sakiti orang tua'},
      {s:17, a:23,  l:'Jangan katakan ah kepada orang tua'},
      {s:17, a:24,  l:'Rendahkan diri & doakan mereka'},
      {s:19, a:14,  l:'Yahya berbakti pada orang tuanya'},
      {s:31, a:14,  l:'Kami wasiatkan agar berbakti pada ibu bapak'},
      {s:46, a:15,  l:'Wasiat berbuat baik pada orang tua'},
    ]
  },

  // ── 15. KEJUJURAN & AMANAH ────────────────────────────────
  { label:'Kejujuran & Amanah', icon:'🤝',
    keywords:['jujur','kejujuran','amanah','amanat','bohong','dusta',
              'khianat','sidiq','shiddiq','tidak jujur','tidak amanah',
              'berbohong','perbuatan jujur'],
    ayat:[
      {s:2,  a:42,  l:'Jangan campur kebenaran dengan kebatilan'},
      {s:3,  a:75,  l:'Ada yang tidak amanah dengan 1 dinar'},
      {s:4,  a:58,  l:'Tunaikan amanat kepada yang berhak'},
      {s:5,  a:8,   l:'Jadilah penegak keadilan'},
      {s:9,  a:119, l:'Wahai orang beriman, jadilah bersama orang jujur'},
      {s:33, a:70,  l:'Wahai orang beriman, ucapkan kata yang benar'},
    ]
  },

  // ── 16. TAWAKKAL & KEPASRAHAN ─────────────────────────────
  { label:'Tawakkal & Kepasrahan', icon:'🌊',
    keywords:['tawakkal','tawakal','pasrah','ikhtiar','yakin',
              'kepercayaan','berserah','serahkan','serahkan pada Allah',
              'sudah usaha pasrah','berserah diri'],
    ayat:[
      {s:3,  a:159, l:'Apabila bertekad, bertawakkallah'},
      {s:5,  a:23,  l:'Bertawakkallah jika kamu beriman'},
      {s:9,  a:51,  l:'Tidak ada yang menimpa kami kecuali yang Allah tetapkan'},
      {s:11, a:123, l:'Milik Allah segala urusan'},
      {s:25, a:58,  l:'Bertawakkallah kepada Yang Hidup'},
      {s:64, a:13,  l:'Orang beriman bertawakkallah pada Allah'},
      {s:65, a:3,   l:'Barang siapa tawakkal, Allah cukupkan'},
    ]
  },

  // ── 17. ILMU & PENDIDIKAN ─────────────────────────────────
  { label:'Ilmu & Pendidikan', icon:'📚',
    keywords:['ilmu','belajar','pendidikan','akal','pikir','hikmah',
              'ulama','pengetahuan','pena','sekolah','kuliah',
              'menuntut ilmu','wajib belajar','ilmu agama'],
    ayat:[
      {s:2,  a:269, l:'Allah berikan hikmah kepada siapa dikehendaki'},
      {s:3,  a:7,   l:'Orang berilmu mengetahui takwilnya'},
      {s:9,  a:122, l:'Sebagian memperdalam ilmu agama'},
      {s:20, a:114, l:'Doa: tambahkan ilmuku'},
      {s:39, a:9,   l:'Sama saja orang yang tahu & tidak tahu?'},
      {s:58, a:11,  l:'Allah angkat derajat orang berilmu'},
      {s:96, a:1,   l:'Bacalah dengan nama Tuhanmu yang menciptakan'},
      {s:96, a:4,   l:'Yang mengajar dengan pena'},
    ]
  },

  // ── 18. KEADILAN & HAK ASASI ──────────────────────────────
  { label:'Keadilan & Hak Asasi', icon:'⚖️',
    keywords:['adil','keadilan','hak','zalim','kezaliman','opresif',
              'hakim','hukum','tidak adil','penindasan','ketidakadilan',
              'membela hak','hak asasi'],
    ayat:[
      {s:4,  a:135, l:'Jadilah penegak keadilan'},
      {s:5,  a:8,   l:'Kebencian jangan halangi berbuat adil'},
      {s:6,  a:152, l:'Apabila berkata, adillah'},
      {s:16, a:90,  l:'Allah menyuruh adil & berbuat baik'},
      {s:42, a:15,  l:'Aku diperintah berlaku adil diantara kamu'},
      {s:57, a:25,  l:'Tegakkan timbangan dengan adil'},
    ]
  },

  // ── 19. PERSAHABATAN & UKHUWAH ───────────────────────────
  { label:'Persahabatan & Ukhuwah', icon:'🤲',
    keywords:['sahabat','teman','persahabatan','ukhuwah','persaudaraan',
              'saudara','solidaritas','tolong menolong','teman baik',
              'pertemanan','pilih teman','pengaruh teman'],
    ayat:[
      {s:3,  a:103, l:'Berpegang pada tali Allah, jangan bercerai-berai'},
      {s:5,  a:2,   l:'Tolong menolong dalam kebaikan'},
      {s:8,  a:63,  l:'Allah satukan hati mereka'},
      {s:9,  a:71,  l:'Mukmin saling melindungi'},
      {s:49, a:10,  l:'Orang beriman itu bersaudara'},
      {s:49, a:12,  l:'Jangan bergunjing & berburuk sangka'},
    ]
  },

  // ── 20. KEMATIAN & AKHIRAT ────────────────────────────────
  { label:'Kematian & Akhirat', icon:'🌿',
    keywords:['mati','kematian','akhirat','kubur','hari kiamat','surga',
              'neraka','alam barzakh','azab','siksa','sakaratul maut',
              'persiapan mati','ingat kematian','setelah mati'],
    ayat:[
      {s:2,  a:281, l:'Hari dikembalikan kepada Allah'},
      {s:3,  a:185, l:'Setiap jiwa pasti merasakan kematian'},
      {s:6,  a:61,  l:'Allah yang berkuasa atas hamba-Nya'},
      {s:16, a:32,  l:'Orang yang meninggal dalam keadaan baik'},
      {s:23, a:99,  l:'Sehingga maut datang kepada salah seorang'},
      {s:50, a:19,  l:'Sakarat kematian datang dengan sebenarnya'},
      {s:56, a:83,  l:'Mengapa tidak saat nyawa di kerongkongan'},
    ]
  },

  // ── 21. SURGA & KENIKMATAN AKHIRAT ───────────────────────
  { label:'Surga & Kenikmatan Akhirat', icon:'🏡',
    keywords:['surga','syurga','jannah','firdaus','nikmat akhirat',
              'bidadari','abadi','masuk surga','golongan ahli surga',
              'penghuni surga'],
    ayat:[
      {s:3,  a:15,  l:'Bagi yang bertakwa, surga mengalir sungai'},
      {s:9,  a:72,  l:'Ridha Allah lebih besar dari surga'},
      {s:13, a:23,  l:'Surga Adn, masuk bersama keluarga'},
      {s:32, a:17,  l:'Tak tahu jiwa apa yang tersimpan bagi mereka'},
      {s:39, a:73,  l:'Masukkan ke dalamnya dengan sejahtera'},
      {s:55, a:46,  l:'Bagi yang takut kebesaran Tuhannya'},
      {s:76, a:12,  l:'Allah beri sabar itu surga & sutera'},
    ]
  },

  // ── 22. NERAKA & AZAB ─────────────────────────────────────
  { label:'Neraka & Azab', icon:'🔥',
    keywords:['neraka','jahanam','azab','siksa','api neraka',
              'kafir','munafik','sesat','masuk neraka','golongan neraka',
              'takut neraka','azab kubur'],
    ayat:[
      {s:2,  a:24,  l:'Jika tidak bisa, takutlah neraka'},
      {s:3,  a:131, l:'Takutlah neraka yang disediakan untuk orang kafir'},
      {s:4,  a:56,  l:'Orang kafir akan dimasukkan ke neraka'},
      {s:14, a:16,  l:'Di hadapannya Jahanam'},
      {s:66, a:6,   l:'Jaga diri & keluarga dari api neraka'},
      {s:104,a:4,   l:'Ia pasti dilemparkan ke Huthamah'},
    ]
  },

  // ── 23. SABAR ATAS MUSIBAH ────────────────────────────────
  { label:'Sabar atas Musibah', icon:'🌧️',
    keywords:['musibah','bencana','gempa','banjir','kehilangan',
              'cobaan berat','derita','tertimpa musibah','kena musibah',
              'musibah beruntun','kesulitan bertubi'],
    ayat:[
      {s:2,  a:155, l:'Kami uji dengan ketakutan & kelaparan'},
      {s:2,  a:156, l:'Inna lillahi wa inna ilaihi rajiun'},
      {s:2,  a:157, l:'Mereka itulah yang mendapat salawat & rahmat'},
      {s:64, a:11,  l:'Tidak ada musibah kecuali seizin Allah'},
      {s:57, a:22,  l:'Tidak ada musibah kecuali tercatat lebih dulu'},
    ]
  },

  // ── 24. RASA TAKUT & KECEMASAN ───────────────────────────
  { label:'Rasa Takut & Kecemasan', icon:'😰',
    keywords:['takut','cemas','khawatir','gelisah','anxiety',
              'was was','waswas','galau','rasa cemas','serangan panik',
              'panic attack','overthinking','was-was berlebih'],
    ayat:[
      {s:2,  a:38,  l:'Tidak ada rasa takut & sedih bagi petunjuk-Ku'},
      {s:3,  a:175, l:'Jangan takut mereka, takutlah Aku'},
      {s:9,  a:40,  l:'Allah menurunkan ketenangan'},
      {s:13, a:28,  l:'Hati tenang dengan mengingat Allah'},
      {s:41, a:30,  l:'Malaikat: jangan takut & jangan sedih'},
      {s:94, a:5,   l:'Sesungguhnya sesudah kesulitan ada kemudahan'},
    ]
  },

  // ── 25. DEPRESI & KESEDIHAN ───────────────────────────────
  { label:'Depresi & Kesedihan', icon:'💙',
    keywords:['sedih','depresi','putus asa','galau','murung',
              'tidak semangat','hopeless','lelah','merasa sendiri',
              'tidak ada harapan','hati hancur','patah hati',
              'kesedihan mendalam','berduka'],
    ayat:[
      {s:3,  a:139, l:'Jangan lemah & jangan sedih'},
      {s:9,  a:40,  l:'Jangan bersedih, Allah bersama kita'},
      {s:12, a:87,  l:'Jangan putus asa dari rahmat Allah'},
      {s:39, a:53,  l:'Jangan berputus asa dari rahmat-Ku'},
      {s:93, a:3,   l:'Tuhanmu tidak meninggalkanmu'},
      {s:94, a:1,   l:'Bukankah Kami lapangkan dadamu'},
    ]
  },

  // ── 26. KESOMBONGAN & KERENDAHAN HATI ────────────────────
  { label:'Kesombongan & Kerendahan Hati', icon:'🌾',
    keywords:['sombong','arogan','takabur','riya','ujub','rendah hati',
              'tawadu','tawadhu','angkuh','tinggi hati','merendahkan orang',
              'merasa paling benar','narsis'],
    ayat:[
      {s:4,  a:36,  l:'Allah tidak suka orang sombong & membanggakan diri'},
      {s:7,  a:13,  l:'Turunlah, tidak pantas sombong di sini'},
      {s:16, a:23,  l:'Allah tidak cinta orang sombong'},
      {s:17, a:37,  l:'Jangan berjalan di bumi dengan angkuh'},
      {s:31, a:18,  l:'Jangan palingkan muka & jangan sombong'},
      {s:57, a:23,  l:'Allah tidak suka orang sombong & membanggakan diri'},
    ]
  },

  // ── 27. KEJAHATAN & DOSA ──────────────────────────────────
  { label:'Kejahatan & Dosa', icon:'⚠️',
    keywords:['dosa','maksiat','haram','larangan','fasik','munkar',
              'fitnah','ghibah','gosip','perbuatan keji','perbuatan haram',
              'dosa besar','tobat dari dosa','jauhi larangan'],
    ayat:[
      {s:4,  a:31,  l:'Jauhi dosa besar, hapus dosa kecil'},
      {s:6,  a:120, l:'Tinggalkan dosa lahir & batin'},
      {s:7,  a:33,  l:'Allah haramkan perbuatan keji'},
      {s:17, a:32,  l:'Jangan dekati zina'},
      {s:24, a:19,  l:'Orang suka perbuatan keji dihukum berat'},
      {s:49, a:12,  l:'Jauhi banyak prasangka'},
    ]
  },

  // ── 28. JODOH & CINTA ─────────────────────────────────────
  { label:'Jodoh & Cinta', icon:'❤️',
    keywords:['jodoh','cinta','kasih sayang','love','pasangan hidup',
              'mencintai','suka sama suka','belum dapat jodoh',
              'menunggu jodoh','doa cepat dapat jodoh','jatuh cinta'],
    // NOTE: "kasih" sendiri (5 chr) bisa match "kasih sayang" atau tema lain,
    // sudah digabung menjadi frasa "kasih sayang" agar lebih spesifik
    ayat:[
      {s:2,  a:187, l:'Mereka pakaian kamu, kamu pakaian mereka'},
      {s:4,  a:1,   l:'Diciptakan dari satu jiwa, pasangannya'},
      {s:7,  a:189, l:'Diciptakan dari satu jiwa agar tenang'},
      {s:30, a:21,  l:'Dari dirimu sendiri pasangan untuk ketenangan'},
      {s:42, a:11,  l:'Menjadikan pasangan dari jenismu sendiri'},
    ]
  },

  // ── 29. LINGKUNGAN & ALAM ─────────────────────────────────
  { label:'Lingkungan & Alam', icon:'🌿',
    keywords:['alam','lingkungan','bumi','pohon','air','laut','langit',
              'kerusakan','ekosistem','flora','fauna','kerusakan alam',
              'jaga lingkungan','larangan merusak bumi','go green'],
    ayat:[
      {s:2,  a:11,  l:'Jangan buat kerusakan di bumi'},
      {s:6,  a:141, l:'Jangan berlebihan, Allah tidak suka'},
      {s:7,  a:56,  l:'Jangan buat kerusakan setelah diperbaiki'},
      {s:30, a:41,  l:'Kerusakan di darat & laut karena manusia'},
      {s:55, a:10,  l:'Bumi dihamparkan untuk makhluk'},
      {s:67, a:15,  l:'Bumi mudah, berjalanlah di penjurunya'},
    ]
  },

  // ── 30. PERANG & PERDAMAIAN ───────────────────────────────
  { label:'Perang & Perdamaian', icon:'🕊️',
    keywords:['damai','perdamaian','perang','jihad','konflik',
              'pertempuran','gencatan','rekonsiliasi','berdamai',
              'menghentikan pertikaian','islah'],
    ayat:[
      {s:2,  a:190, l:'Perangi di jalan Allah yang memerangi'},
      {s:2,  a:208, l:'Masuk Islam secara menyeluruh'},
      {s:4,  a:90,  l:'Jika mereka berdamai, Allah beri jalan'},
      {s:8,  a:61,  l:'Jika condong damai, condongkan juga'},
      {s:49, a:9,   l:'Damaikan dua golongan yang berselisih'},
    ]
  },

  // ── 31. KEPEMIMPINAN & TANGGUNG JAWAB ────────────────────
  { label:'Kepemimpinan & Tanggung Jawab', icon:'👑',
    keywords:['pemimpin','kepemimpinan','tanggung jawab','amanah',
              'khalifah','musyawarah','pemerintah','kriteria pemimpin',
              'pemimpin adil','memilih pemimpin','hak rakyat'],
    ayat:[
      {s:2,  a:30,  l:'Aku hendak menjadikan khalifah di bumi'},
      {s:3,  a:159, l:'Bermusyawarahlah dalam urusan'},
      {s:4,  a:58,  l:'Tunaikan amanat & adil dalam hukum'},
      {s:4,  a:59,  l:'Taati Allah, Rasul, & ulil amri'},
      {s:5,  a:8,   l:'Jadilah penegak keadilan'},
      {s:38, a:26,  l:'Hukum dengan adil di antara manusia'},
    ]
  },

  // ── 32. AKHLAK & MORAL ────────────────────────────────────
  { label:'Akhlak & Moral', icon:'🌺',
    keywords:['akhlak','moral','sopan','santun','adab','etika',
              'perilaku','budi pekerti','karakter','akhlak mulia',
              'perangai','sikap','tingkah laku'],
    ayat:[
      {s:2,  a:177, l:'Hakikat kebajikan yang sesungguhnya'},
      {s:3,  a:159, l:'Berlaku lemah lembut kepada mereka'},
      {s:16, a:90,  l:'Allah menyuruh adil & berbuat baik'},
      {s:25, a:63,  l:'Hamba Allah yang rendah hati'},
      {s:31, a:18,  l:'Jangan sombong & jalan dengan sederhana'},
      {s:49, a:11,  l:'Jangan menghina & mengejek sesama'},
      {s:68, a:4,   l:'Sungguh kamu berbudi pekerti yang agung'},
    ]
  },

  // ── 33. SABAR DALAM KEMISKINAN ────────────────────────────
  // (digabung dari 2 entri duplikat)
  { label:'Sabar dalam Kemiskinan', icon:'🙏',
    keywords:['miskin','kemiskinan','fakir','kekurangan','bangkrut',
              'hidup sulit','susah uang','krisis keuangan',
              'tidak punya uang','kurang uang','habis uang','susah ekonomi',
              'hidup pas-pasan','tidak ada pemasukan','jatuh miskin'],
    ayat:[
      {s:2,  a:155, l:'Diuji dengan kelaparan & kekurangan harta'},
      {s:2,  a:273, l:'Orang fakir yang tidak bisa usaha di jalan Allah'},
      {s:9,  a:60,  l:'Sedekah untuk para fakir miskin'},
      {s:17, a:28,  l:'Jika berpaling, ucapkan kata yang baik'},
      {s:65, a:7,   l:'Hendaklah yang lapang memberi dari kelapangannya'},
      {s:93, a:8,   l:'Didapati-Mu engkau fakir lalu Ia mencukupkan'},
    ]
  },

  // ── 34. HIJRAH & PERUBAHAN ────────────────────────────────
  // (digabung dari 2 entri duplikat)
  { label:'Hijrah & Perubahan', icon:'🚀',
    keywords:['hijrah','berubah','perubahan','migrasi','pindah',
              'transformasi','insyaf','kembali ke jalan Allah',
              'ingin berubah','mau tobat','mulai hijrah','proses hijrah',
              'lepas masa lalu','tinggalkan keburukan','baru'],
    ayat:[
      {s:2,  a:218, l:'Orang beriman & berhijrah berjuang di jalan Allah'},
      {s:4,  a:97,  l:'Tidak hijrahkah kamu di bumi yang luas?'},
      {s:8,  a:74,  l:'Yang beriman berhijrah & berjihad'},
      {s:13, a:11,  l:'Allah tidak ubah kaum sebelum mereka ubah diri'},
      {s:16, a:41,  l:'Yang hijrah di jalan Allah akan diberi'},
      {s:39, a:10,  l:'Sesungguhnya orang sabar diberi tanpa hitung'},
    ]
  },

  // ── 35. WAKTU & PRODUKTIVITAS ─────────────────────────────
  // (digabung dari 2 entri duplikat)
  { label:'Waktu & Produktivitas', icon:'⏰',
    keywords:['waktu','produktif','produktivitas','manajemen waktu',
              'disiplin','tepat waktu','efisien','procrastination',
              'procrastinate','menunda','malas','mager','buang waktu',
              'sia-sia','tidak produktif','menyia-nyiakan','demi masa',
              'wal ashr','waktu berharga','manfaatkan waktu'],
    ayat:[
      {s:2,  a:148, l:'Berlomba-lombalah dalam kebaikan'},
      {s:23, a:61,  l:'Mereka bersegera dalam kebaikan'},
      {s:51, a:18,  l:'Di waktu sahur mereka beristighfar'},
      {s:76, a:25,  l:'Sebutlah nama Tuhanmu pagi & sore'},
      {s:103,a:1,   l:'Demi masa'},
      {s:103,a:2,   l:'Sesungguhnya manusia benar-benar rugi'},
    ]
  },

  // ── 36. IKHLAS & NIAT ─────────────────────────────────────
  // (digabung dari 2 entri duplikat)
  { label:'Ikhlas & Niat', icon:'✨',
    keywords:['ikhlas','niat','lillah','lillahi taala','tulus','riya',
              'pamrih','murni','niat baik','niat buruk','motivasi',
              'tujuan','ketulusan','tidak ikhlas','mengharap pujian',
              'cari perhatian','cari pengakuan','ingin dipuji',
              'show off amal','pamer ibadah'],
    ayat:[
      {s:2,  a:264, l:'Jangan batalkan sedekahmu dengan riya'},
      {s:4,  a:146, l:'Yang ikhlas, Allah beri pahala besar'},
      {s:6,  a:162, l:'Shalatku, ibadahku, hidupku lillah'},
      {s:7,  a:29,  l:'Ibadahlah dengan ikhlas semata karena-Nya'},
      {s:18, a:110, l:'Ibadah jangan dicampuri syirik'},
      {s:39, a:2,   l:'Sembah Allah dengan ikhlas'},
      {s:98, a:5,   l:'Diperintah menyembah dengan ikhlas'},
    ]
  },

  // ── 37. BERFIKIR & TADABUR ────────────────────────────────
  // (digabung dari 2 entri duplikat)
  { label:'Berfikir & Tadabur', icon:'🧠',
    keywords:['pikir','tadabur','tadabbur','renungkan','kontemplasi',
              'tafakur','refleksi','ulu al albab','merenungkan',
              'berpikir','merefleksi','instropeksi','introspeksi',
              'muhasabah','muhasabah diri','evaluasi diri','mawas diri',
              'renungan','makna hidup','tujuan hidup','arti hidup',
              'hakikat'],
    ayat:[
      {s:2,  a:269, l:'Hanya ulul albab yang mengambil pelajaran'},
      {s:3,  a:190, l:'Tanda-tanda bagi ulul albab'},
      {s:4,  a:82,  l:'Tidakkah mereka tadabur Al-Quran?'},
      {s:12, a:2,   l:'Kami turunkan agar kamu berpikir'},
      {s:23, a:68,  l:'Apakah mereka tidak tadabur firman?'},
      {s:38, a:29,  l:'Kitab diberkahi agar tadabur'},
      {s:47, a:24,  l:'Apakah tidak tadabur Al-Quran?'},
    ]
  },

  // ── 38. RIBA & KEUANGAN ISLAM ─────────────────────────────
  // (digabung dari 2 entri duplikat)
  { label:'Riba & Keuangan Islam', icon:'🏦',
    keywords:['riba','bunga','bunga bank','riba bank','bank konvensional',
              'keuangan','syariah','halal haram uang','investasi haram',
              'investasi halal','mlm','multi level marketing','money game',
              'arisan','saham','crypto','bitcoin','forex','trading',
              'uang haram','harta haram','uang','duit','pinjaman',
              'hutang berbunga'],
    ayat:[
      {s:2,  a:275, l:'Allah halalkan jual beli, haramkan riba'},
      {s:2,  a:276, l:'Allah hapuskan riba & tambah sedekah'},
      {s:2,  a:278, l:'Tinggalkan sisa riba jika beriman'},
      {s:3,  a:130, l:'Jangan makan riba berlipat ganda'},
      {s:4,  a:29,  l:'Jangan makan harta dengan batil'},
    ]
  },

  // ── 39. FITNAH & HOAKS ────────────────────────────────────
  // (digabung dari 2 entri duplikat)
  { label:'Fitnah & Hoaks', icon:'🗣️',
    keywords:['fitnah','hoaks','gosip','ghibah','berita bohong',
              'ujaran kebencian','prasangka','menyebarkan hoax',
              'share berita palsu','adu domba','provokasi','hasutan',
              'buruk sangka','su\'udzon','suudzon','curiga','mencurigai',
              'menghina','menjelekkan','memfitnah','mencela','mengejek',
              'bullying','bully','sebar screenshot','expose','doxxing',
              'share tanpa verifikasi','forward pesan','kabar bohong',
              'mengadu domba'],
    ayat:[
      {s:2,  a:191, l:'Fitnah lebih besar dari pembunuhan'},
      {s:24, a:11,  l:'Orang bawa berita bohong dari kamu'},
      {s:49, a:6,   l:'Orang fasik bawa berita, cek kebenarannya'},
      {s:49, a:12,  l:'Jauhi banyak prasangka'},
      {s:68, a:11,  l:'Yang banyak mencela & mengadu domba'},
    ]
  },

  // ── 40. KEMUNAFIKAN ───────────────────────────────────────
  { label:'Kemunafikan', icon:'🎭',
    keywords:['munafik','kemunafikan','hipokrit','dua muka','pura pura',
              'nifaq','bermuka dua','plinplan','tidak konsisten',
              'lain di mulut lain di hati','berpura-pura','sandiwara',
              'tidak tulus','topeng','fake','palsu','tidak asli'],
    ayat:[
      {s:2,  a:8,   l:'Di antara manusia ada yang bilang beriman padahal tidak'},
      {s:2,  a:14,  l:'Bila bertemu mukmin mereka bilang beriman'},
      {s:4,  a:142, l:'Munafik hendak tipu Allah, Ia balas tipu'},
      {s:9,  a:67,  l:'Orang munafik lelaki & perempuan'},
      {s:63, a:1,   l:'Jika munafik datang, mereka berdusta'},
    ]
  },

  // ── 41. HUTANG & MUAMALAH ─────────────────────────────────
  { label:'Hutang & Muamalah', icon:'📝',
    keywords:['hutang','utang','hutang piutang','utang piutang',
              'bayar hutang','tidak bisa bayar hutang','jeratan hutang',
              'terjerat hutang','hutang menumpuk','terlilit hutang',
              'nunggak','ditagih','debt collector','pailit','gulung tikar',
              'meminjam','dipinjami','meminjamkan','gadai','jaminan',
              'tanggungan','mudayanah','cicilan','cicil','kredit','kpr',
              'paylater','pinjol','pinjaman online','rentenir','lintah darat'],
    ayat:[
      {s:2,  a:280, l:'Jika dalam kesulitan, beri tangguhan — sedekah hutang lebih baik'},
      {s:2,  a:282, l:'Catat hutang secara tertulis & ada saksinya'},
      {s:2,  a:283, l:'Jika tidak ada penulis, boleh dengan gadai & jangan berkhianat'},
      {s:3,  a:130, l:'Jangan makan riba berlipat ganda'},
      {s:4,  a:29,  l:'Jangan makan harta dengan cara batil'},
      {s:2,  a:275, l:'Allah halalkan jual beli & haramkan riba'},
      {s:2,  a:278, l:'Tinggalkan sisa riba jika beriman'},
    ]
  },

  // ── 42. WANITA & PERAN PEREMPUAN ─────────────────────────
  // (digabung dari 2 entri duplikat: "Kesabaran Ibu & Perempuan"
  //  + "Wanita & Peran Perempuan")
  { label:'Wanita & Peran Perempuan', icon:'👩',
    keywords:['perempuan','wanita','muslimah','haid','melahirkan',
              'menyusui','hijab','jilbab','cadar','niqab','aurat',
              'mahram','gender','kesetaraan','emansipasi','hak perempuan',
              'diskriminasi perempuan','kodrat wanita','hak wanita dalam islam'],
    // NOTE: keyword "ibu" dan "hamil" dipindah ke tema Keluarga & Anak
    // untuk menghindari konflik match dengan tema lain
    ayat:[
      {s:2,  a:233, l:'Ibu menyusui dua tahun sempurna'},
      {s:4,  a:1,   l:'Bertakwa kepada Allah & ibu yang melahirkanmu'},
      {s:19, a:23,  l:'Maryam kesakitan saat melahirkan'},
      {s:24, a:31,  l:'Perintah menundukkan pandangan & menutup aurat'},
      {s:31, a:14,  l:'Ibunya mengandung dalam keadaan lemah'},
      {s:33, a:59,  l:'Hendaklah menutupkan jilbab agar dikenal & tidak diganggu'},
      {s:46, a:15,  l:'Ibunya mengandung & melahirkan dengan susah payah'},
    ]
  },

  // ── 43. BUNUH DIRI & KRISIS JIWA ─────────────────────────
  { label:'Bunuh Diri & Krisis Jiwa', icon:'🚨',
    keywords:['bunuh diri','mau mati','tidak mau hidup','capek hidup',
              'tidak sanggup hidup','ingin mengakhiri hidup','tidak kuat lagi',
              'menyakiti diri','self harm','self-harm','nyawa',
              'mengakhiri segalanya','hidup tidak ada gunanya',
              'lebih baik mati','tidak ada alasan hidup','krisis jiwa',
              'hopeless banget','putus asa total','tidak ada harapan lagi',
              'mau pergi selamanya','lelah hidup','bosan hidup'],
    ayat:[
      {s:4,  a:29,  l:'Jangan membunuh dirimu sendiri — Allah Maha Penyayang'},
      {s:2,  a:195, l:'Jangan jatuhkan dirimu ke dalam kebinasaan'},
      {s:39, a:53,  l:'Jangan berputus asa dari rahmat Allah'},
      {s:94, a:5,   l:'Sesungguhnya sesudah kesulitan ada kemudahan'},
      {s:94, a:6,   l:'Sesungguhnya sesudah kesulitan ada kemudahan'},
      {s:93, a:3,   l:'Tuhanmu tidak meninggalkanmu & tidak membencimu'},
      {s:2,  a:286, l:'Allah tidak membebani jiwa melebihi kemampuannya'},
    ]
  },

  // ── 44. IMAN & TAUHID ─────────────────────────────────────
  { label:'Iman & Tauhid', icon:'🤲',
    keywords:['iman','tauhid','syirik','kafir','kufur','aqidah','akidah',
              'rukun iman','percaya Allah','keimanan','murtad','riddah',
              'ragu iman','krisis iman','imanku lemah','goyah imannya',
              'tidak percaya Allah','atheis','agnostik',
              'mempertanyakan Allah','mempertanyakan agama',
              'keberadaan Tuhan','la ilaha illallah','kalimat tauhid',
              'asmaul husna','sifat Allah'],
    ayat:[
      {s:2,  a:255, l:'Ayat Kursi — Allah tidak ada Tuhan selain Dia'},
      {s:3,  a:18,  l:'Allah menyaksikan tidak ada Tuhan selain Dia'},
      {s:112,a:1,   l:'Katakanlah: Dia Allah Yang Maha Esa'},
      {s:112,a:2,   l:'Allah tempat bergantung segala sesuatu'},
      {s:2,  a:285, l:'Rasul & mukmin beriman pada Allah & malaikat'},
      {s:4,  a:48,  l:'Allah tidak ampuni syirik, ampuni yang lain'},
      {s:31, a:13,  l:'Jangan syirik — syirik adalah kezaliman besar'},
    ]
  },

  // ── 45. AL-QURAN & SUNNAH ─────────────────────────────────
  { label:'Al-Quran & Sunnah', icon:'📖',
    keywords:['quran','al quran','alquran','keutamaan quran','baca quran',
              'hafal quran','hafalan','tahfidz','tilawah','tadarus',
              'tartil','sunnah','hadits','nabi muhammad','rasulullah',
              'petunjuk hidup','pedoman','wahyu','firman Allah',
              'kitabullah','mushaf','khatam quran','istiqomah baca quran'],
    ayat:[
      {s:2,  a:2,   l:'Kitab ini tidak ada keraguan — petunjuk bagi yang bertakwa'},
      {s:17, a:9,   l:'Al-Quran memberi petunjuk ke jalan yang lurus'},
      {s:59, a:7,   l:'Apa yang Rasul berikan ambillah'},
      {s:75, a:17,  l:'Kami yang mengumpulkan & membacakannya'},
      {s:56, a:77,  l:'Sesungguhnya ini Al-Quran yang mulia'},
      {s:4,  a:80,  l:'Barang siapa taat Rasul berarti taat Allah'},
      {s:16, a:44,  l:'Kami turunkan kepadamu agar kamu jelaskan'},
    ]
  },

  // ── 46. KISAH NABI & UMAT TERDAHULU ──────────────────────
  { label:'Kisah Nabi & Umat Terdahulu', icon:'📜',
    keywords:['kisah nabi','kisah quran','nabi adam','nabi nuh',
              'nabi ibrahim','nabi musa','nabi isa','nabi yusuf',
              'nabi sulaiman','nabi daud','nabi ayub','nabi yunus',
              'nabi idris','nabi ismail','nabi ishaq','nabi yakub',
              'nabi harun','ashabul kahfi','firaun','kaum aad',
              'kaum tsamud','qisas','ibrah','pelajaran sejarah',
              'umat terdahulu','cerita nabi','sejarah islam'],
    ayat:[
      {s:12, a:111, l:'Dalam kisah mereka ada pelajaran bagi ulul albab'},
      {s:7,  a:176, l:'Kisahkanlah kisah-kisah agar mereka berpikir'},
      {s:11, a:120, l:'Kisah para rasul untuk meneguhkan hatimu'},
      {s:18, a:13,  l:'Kami ceritakan kisah mereka dengan sebenarnya'},
      {s:40, a:21,  l:'Tidakkah mereka berjalan di bumi & lihat akibat'},
      {s:3,  a:137, l:'Berjalanlah di bumi & lihatlah akibat pendusta'},
    ]
  },

  // ── 47. KETENANGAN & KEDAMAIAN BATIN ─────────────────────
  { label:'Ketenangan & Kedamaian Batin', icon:'🧘',
    keywords:['tenang','ketenangan','damai','tenteram','sakinah',
              'tuma\'ninah','tumakninah','peace of mind','hati tenang',
              'jiwa tenang','batin tenang','tidak gelisah lagi',
              'merasa damai','kedamaian','inner peace','hati lapang',
              'lapang dada','tentram','menenangkan hati','cari ketenangan',
              'butuh ketenangan'],
    ayat:[
      {s:13, a:28,  l:'Dengan mengingat Allah hati menjadi tenang'},
      {s:89, a:27,  l:'Wahai jiwa yang tenang (nafsul mutmainnah)'},
      {s:48, a:4,   l:'Allah turunkan ketenangan di hati orang beriman'},
      {s:9,  a:26,  l:'Allah turunkan ketenangan pada Rasul & orang beriman'},
      {s:2,  a:112, l:'Yang menyerahkan diri pada Allah & berbuat baik'},
      {s:3,  a:173, l:'Cukuplah Allah bagi kami, sebaik-baik pelindung'},
    ]
  },

  // ── 48. GODAAN SETAN & PERLINDUNGAN ──────────────────────
  { label:'Godaan Setan & Perlindungan', icon:'🛡️',
    keywords:['setan','syaitan','iblis','godaan','was-was',
              'waswas setan','gangguan setan','gangguan jin','jin',
              'ruqyah','ayat kursi','sihir','santet','pelet',
              'kerasukan','diganggu setan','tergoda','agar tidak digoda',
              'perlindungan','berlindung','ta\'awwudz','taawudz',
              'audzubillah','minta perlindungan Allah'],
    ayat:[
      {s:2,  a:268, l:'Setan menakut-nakuti dengan kemiskinan'},
      {s:7,  a:200, l:'Jika setan mengganggumu minta perlindungan Allah'},
      {s:114,a:1,   l:'Berlindung dari Tuhan manusia'},
      {s:114,a:4,   l:'Dari kejahatan bisikan yang bersembunyi'},
      {s:16, a:98,  l:'Minta perlindungan Allah sebelum baca Quran'},
      {s:35, a:6,   l:'Setan adalah musuh bagimu, jadikan ia musuh'},
    ]
  },

  // ── 49. DAKWAH & AMAR MAKRUF ──────────────────────────────
  { label:'Dakwah & Amar Makruf', icon:'🌍',
    keywords:['dakwah','amar makruf','amar ma\'ruf','nahi munkar',
              'menyeru kebaikan','cegah kemungkaran','mengajak kebaikan',
              'tabligh','ceramah','nasihat','menasihati',
              'saling mengingatkan','sampaikan walau satu ayat',
              'berdakwah','kewajiban dakwah','jihad dakwah',
              'menyampaikan kebenaran','berani tegur','tegur teman',
              'ingatkan saudara'],
    ayat:[
      {s:3,  a:104, l:'Hendaklah ada segolongan yang menyeru kebaikan'},
      {s:3,  a:110, l:'Kamu umat terbaik — amar ma\'ruf nahi munkar'},
      {s:16, a:125, l:'Serulah ke jalan Tuhanmu dengan hikmah'},
      {s:41, a:33,  l:'Siapa lebih baik dari yang menyeru ke Allah'},
      {s:9,  a:71,  l:'Mukmin saling melindungi & amar ma\'ruf'},
      {s:103,a:3,   l:'Saling berwasiat dengan kebenaran & kesabaran'},
    ]
  },

  // ── 50. YATIM & KAUM LEMAH ────────────────────────────────
  { label:'Yatim & Kaum Lemah', icon:'🏛️',
    keywords:['yatim','anak yatim','piatu','yatim piatu','fakir',
              'dhuafa','kaum lemah','janda','ibnu sabil','musafir',
              'gelandangan','terlantar','tidak punya keluarga',
              'tidak ada yang peduli','tidak ada pelindung',
              'perlindungan yatim','merawat yatim','mengasuh yatim'],
    ayat:[
      {s:2,  a:220, l:'Pergaulan yang baik dengan anak yatim'},
      {s:4,  a:2,   l:'Berikanlah harta anak yatim & jangan tukar'},
      {s:4,  a:10,  l:'Yang makan harta anak yatim secara zalim'},
      {s:93, a:9,   l:'Adapun anak yatim jangan dihardik'},
      {s:107,a:2,   l:'Itulah yang menghardik anak yatim'},
      {s:89, a:17,  l:'Sekali-kali tidak, tapi tidak memuliakan anak yatim'},
    ]
  },

  // ── 51. TANDA KIAMAT & HARI HISAB ────────────────────────
  { label:'Tanda Kiamat & Hari Hisab', icon:'⏳',
    keywords:['tanda kiamat','kiamat kubra','kiamat sughra','hari hisab',
              'hisab','mizan','timbangan amal','amal ditimbang',
              'hari pembalasan','yaumul hisab','yaumul mizan',
              'yaumul qiyamah','hari dikumpulkan','mahsyar',
              'padang mahsyar','shirat','sirath','buku catatan amal',
              'catatan amal','malaikat pencatat','kiraman katibin',
              'hari kebangkitan','matahari terbit dari barat'],
    ayat:[
      {s:99, a:7,   l:'Barang siapa kebaikan sebesar dzarrah akan dilihat'},
      {s:99, a:8,   l:'Barang siapa kejahatan sebesar dzarrah akan dilihat'},
      {s:18, a:49,  l:'Kitab amal tidak tinggalkan yang kecil & besar'},
      {s:21, a:47,  l:'Kami pasang timbangan keadilan hari kiamat'},
      {s:81, a:1,   l:'Apabila matahari digulung'},
      {s:82, a:1,   l:'Apabila langit terbelah'},
    ]
  },

  // ── 52. MEMAAFKAN & REKONSILIASI ──────────────────────────
  { label:'Memaafkan & Rekonsiliasi', icon:'🕊️',
    keywords:['memaafkan','maafkan','pemaaf','tidak bisa maafkan',
              'susah maafkan','dendam','sakit hati','masih sakit hati',
              'belum bisa maafkan','luka batin','dikhianati','disakiti',
              'dizalimi','rekonsiliasi','damai dengan masa lalu',
              'move on dari sakit hati','berdamai dengan orang',
              'tidak dendam','lepaskan dendam','ikhlas memaafkan'],
    ayat:[
      {s:3,  a:134, l:'Yang menahan amarah & memaafkan manusia'},
      {s:4,  a:149, l:'Jika kamu memaafkan & berbuat baik, Allah Maha Pemaaf'},
      {s:42, a:40,  l:'Yang memaafkan & berbuat baik, pahalanya dari Allah'},
      {s:64, a:14,  l:'Jika kamu maafkan & ampuni, Allah Maha Pengampun'},
      {s:7,  a:199, l:'Jadilah pemaaf & perintahkan yang baik'},
      {s:24, a:22,  l:'Hendaklah mereka memaafkan & berlapang dada'},
    ]
  },

  // ── 53. AMARAH & PENGENDALIAN EMOSI ──────────────────────
  { label:'Amarah & Pengendalian Emosi', icon:'😤',
    keywords:['marah','amarah','emosi','tidak bisa kontrol marah',
              'gampang marah','mudah marah','temperamental','meledak',
              'ngamuk','impulsif','reaktif','marah-marah',
              'sulit kendalikan emosi','pengendalian diri','kontrol diri',
              'self control','nahan marah','tahan emosi','menahan diri',
              'sabar menahan marah'],
    ayat:[
      {s:3,  a:134, l:'Yang menahan amarah & memaafkan manusia'},
      {s:41, a:34,  l:'Tolaklah dengan cara yang lebih baik'},
      {s:42, a:37,  l:'Yang menjauhi dosa besar & menahan amarah'},
      {s:7,  a:199, l:'Jadilah pemaaf & abaikan orang-orang jahil'},
      {s:16, a:126, l:'Jika kamu bersabar itu lebih baik bagimu'},
      {s:4,  a:128, l:'Perdamaian itu lebih baik, jiwa itu kikir'},
    ]
  },

  // ── 54. ISRAF & GAYA HIDUP SEDERHANA ─────────────────────
  // FIX: Hapus keyword pendek "gaya" yang bisa match "gay"
  // Ganti dengan frasa lengkap yang tidak mengandung substring bermasalah
  { label:'Israf & Gaya Hidup Sederhana', icon:'🌱',
    keywords:['boros','berlebihan','israf','tabdzir','foya-foya',
              'hedonisme','hedonis','konsumtif','konsumtif berlebihan',
              'bermewah-mewahan','hidup mewah','kemewahan','flexing',
              'sederhana','hidup sederhana','zuhud','qanaah',
              'tidak berlebihan','cukup','merasa cukup',
              'tidak pernah cukup','selalu kurang','ambisi berlebihan',
              'pola hidup mewah','pola hidup boros','gaya hidup hedon'],
    // NOTE: "gaya hidup mewah" & "gaya hidup sederhana" SENGAJA DIHAPUS
    // karena mengandung substring "gay" yang memicu false match
    // diganti dengan "pola hidup mewah" dan "gaya hidup hedon" (>5 chr, aman)
    ayat:[
      {s:7,  a:31,  l:'Jangan berlebihan — Allah tidak suka yang berlebihan'},
      {s:17, a:26,  l:'Jangan menghambur-hamburkan secara boros'},
      {s:17, a:27,  l:'Sesungguhnya pemboros adalah saudara setan'},
      {s:6,  a:141, l:'Jangan berlebih-lebihan dalam makan & minum'},
      {s:25, a:67,  l:'Yang berinfak tidak berlebihan & tidak kikir'},
      {s:31, a:19,  l:'Berjalanlah dengan sederhana & lunakkan suaramu'},
    ]
  },

  // ── 55. TEKNOLOGI & ILMU PENGETAHUAN ─────────────────────
  { label:'Teknologi & Ilmu Pengetahuan', icon:'💡',
    keywords:['teknologi','sains','ilmu pengetahuan','riset','penelitian',
              'alam semesta','penciptaan','fisika','kimia','biologi',
              'astronomi','ilmu alam','iptek'],
    ayat:[
      {s:3,  a:190, l:'Dalam penciptaan langit & bumi ada tanda'},
      {s:21, a:30,  l:'Langit & bumi dahulu menyatu, lalu dipisahkan'},
      {s:36, a:40,  l:'Matahari & bulan beredar dalam garis orbitnya'},
      {s:51, a:47,  l:'Langit kami bangun dengan kekuatan & meluaskan'},
      {s:55, a:5,   l:'Matahari & bulan beredar menurut perhitungan'},
    ]
  },

  // ── 56. ZINA & PERGAULAN BEBAS ────────────────────────────
  // Tema ini sudah ada ayatnya di Kejahatan & Dosa (17:32),
  // tapi butuh tema sendiri karena banyak dicari secara spesifik
  { label:'Zina & Pergaulan Bebas', icon:'🚫',
    keywords:['zina','berzina','selingkuh','selingkuhan','perselingkuhan',
              'pacaran','free sex','seks bebas','hubungan haram',
              'khalwat','berkhalwat','ikhtilat','campur baur',
              'mendekati zina','jaga pandangan','hukum zina',
              'hukuman zina','had zina','qadzaf'],
    ayat:[
      {s:17, a:32,  l:'Jangan dekati zina — keji & jalan yang buruk'},
      {s:24, a:2,   l:'Perempuan & laki pezina, deralah masing-masing'},
      {s:24, a:3,   l:'Pezina tidak menikah kecuali dengan pezina pula'},
      {s:24, a:30,  l:'Katakan kepada mukmin laki agar menundukkan pandangan'},
      {s:24, a:31,  l:'Katakan kepada mukmin perempuan agar menundukkan pandangan'},
      {s:4,  a:15,  l:'Perempuan yang berbuat keji, tahan di rumah'},
      {s:6,  a:151, l:'Jangan dekati perbuatan keji yang lahir & batin'},
    ]
  },

  // ── 57. KAUM LUTH & LARANGAN PERBUATAN KEJI ──────────────
  // FIX UTAMA: Tambah tema ini agar keyword "gay", "homo", dll
  // tidak lagi false-match ke tema Israf & Gaya Hidup
  { label:'Kaum Luth & Larangan Perbuatan Keji', icon:'⚡',
    keywords:[
      // Keyword umum yang dicari masyarakat
      'gay','homo','homoseksual','homosexual','lgbt','lesbi','lesbian',
      'biseksual','transgender','suka sesama jenis','laki suka laki',
      'wanita suka wanita','sesama jenis','orientasi seksual menyimpang',
      // Istilah Islam / Arab
      'kaum luth','nabi luth','liwath','liwat','al-fahisyah','fahisyah',
      'faahisyah','fahsya','perbuatan luth','azab sodomi',
      // Nama kota & konteks sejarah
      'sodomi','sodom','kota sodom','azab kaum luth','hancurnya kaum luth',
      'hukum islam lgbt','hukum homoseksual dalam islam',
    ],
    ayat:[
      {s:7,  a:80,  l:'Luth: mengapa kamu kerjakan perbuatan keji yang belum pernah ada'},
      {s:7,  a:81,  l:'Kaum Luth lebih suka kepada lelaki daripada perempuan'},
      {s:7,  a:82,  l:'Kaum Luth: usir mereka karena ingin bersuci'},
      {s:7,  a:83,  l:'Kami selamatkan Luth & keluarganya'},
      {s:7,  a:84,  l:'Kami turunkan hujan atas mereka — lihat azab orang berdosa'},
      {s:11, a:77,  l:'Tatkala utusan datang kepada Luth, ia susah'},
      {s:11, a:78,  l:'Kaumnya datang menyerbu — mereka suka berbuat keji'},
      {s:11, a:79,  l:'Kaum Luth: kamu tahu kami tidak butuh perempuanmu'},
      {s:11, a:80,  l:'Luth: andai aku punya kekuatan atau pelindung kuat'},
      {s:11, a:82,  l:'Kami turunkan batu bersusun atas mereka'},
      {s:15, a:58,  l:'Para malaikat diutus kepada kaum Luth'},
      {s:15, a:67,  l:'Penduduk kota datang dengan gembira'},
      {s:15, a:68,  l:'Luth: sesungguhnya mereka tamuku'},
      {s:15, a:70,  l:'Bukankah kami larang kamu dari semua orang?'},
      {s:21, a:74,  l:'Luth diselamatkan dari kota yang melakukan perbuatan keji'},
      {s:26, a:160, l:'Kaum Luth mendustakan para rasul'},
      {s:26, a:165, l:'Mengapa kamu mendatangi jenis lelaki dari alam semesta?'},
      {s:26, a:166, l:'Kamu tinggalkan pasangan yang dijadikan Tuhanmu bagimu'},
      {s:27, a:54,  l:'Luth: mengapa kamu kerjakan perbuatan keji padahal kamu melihat?'},
      {s:29, a:28,  l:'Sungguh kamu kerjakan perbuatan yang belum pernah ada'},
      {s:29, a:29,  l:'Mendatangi lelaki & memutus jalan'},
      {s:54, a:33,  l:'Kaum Luth mendustakan ancaman'},
      {s:54, a:34,  l:'Kami kirimkan badai batu atas mereka'},
    ]
  },

]; // ── END TEMA_DB ────────────────────────────────────────────
