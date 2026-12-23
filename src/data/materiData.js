/**
 * materiData.js
 * Metadata dan silabus 7 bab Kurikulum Merdeka
 * CodeNexa | Informatika SMA Kelas X
 */

export const SYLLABUS_ITEMS = [
  {
    idx: 0,
    num: '01',
    title: 'Dasar Algoritma & Pemrograman',
    sub: 'Flowchart, pseudocode, variabel, percabangan & perulangan',
    targets: [
      'Memahami definisi algoritma serta 5 kriteria algoritma yang baik dan efektif.',
      'Membaca dan menyusun logika menggunakan <strong>flowchart</strong> dan <strong>pseudocode</strong>.',
      'Menguasai konsep variabel, konstanta, dan tipe data dasar komputer.',
      'Menerapkan struktur kontrol <strong>percabangan</strong> (if-else) dan <strong>perulangan</strong> (looping).',
      'Menerapkan praktik baik penulisan kode yang bersih dan mudah dipelihara.'
    ]
  },
  {
    idx: 1,
    num: '02',
    title: 'Bagaimana Web Bekerja',
    sub: 'Client-server, HTTP/HTTPS, DNS, dan struktur URL',
    targets: [
      'Menjelaskan arsitektur <strong>Client &ndash; Server</strong> dalam interaksi web.',
      'Memahami alur siklus permintaan dan respons (<strong>Request &ndash; Response</strong>).',
      'Menganalisis perbedaan keamanan protokol <strong>HTTP</strong> dan <strong>HTTPS (SSL/TLS)</strong>.',
      'Memahami peran <strong>DNS</strong> dalam memetakan nama domain ke alamat IP.',
      'Membedah anatomi struktur URL (protokol, host, port, path, query, dan hash).'
    ]
  },
  {
    idx: 2,
    num: '03',
    title: 'HTML: Struktur Halaman Web',
    sub: 'Elemen dasar, tag esensial, HTML semantik, dan formulir',
    targets: [
      'Memahami peran HTML sebagai bahasa markah pembangun struktur web.',
      'Menguasai anatomi elemen: tag pembuka, atribut, konten, dan tag penutup.',
      'Menyusun dokumen HTML standar (&lt;!DOCTYPE&gt;, &lt;html&gt;, &lt;head&gt;, &lt;body&gt;).',
      'Menggunakan tag esensial: heading, paragraf, tautan, gambar, list, dan tabel.',
      'Menerapkan <strong>HTML Semantik</strong> untuk aksesibilitas dan SEO.',
      'Membuat formulir input interaktif (&lt;form&gt;, &lt;input&gt;, &lt;select&gt;, &lt;button&gt;).'
    ]
  },
  {
    idx: 3,
    num: '04',
    title: 'CSS: Tampilan & Tata Letak',
    sub: 'Selektor, Box Model, Flexbox, dan desain responsif',
    targets: [
      'Memahami 3 metode penerapan CSS (inline, internal, dan external stylesheet).',
      'Menguasai selektor dasar (element, class, ID) dan hierarki spesifisitas.',
      'Memahami <strong>Box Model</strong>: margin, border, padding, dan content.',
      'Membangun layout fleksibel menggunakan <strong>CSS Flexbox</strong>.',
      'Menerapkan <strong>Responsive Web Design</strong> dengan media queries.'
    ]
  },
  {
    idx: 4,
    num: '05',
    title: 'JavaScript: Interaktivitas Web',
    sub: 'Variabel modern, manipulasi DOM, dan Event Listener',
    targets: [
      'Memahami peran JavaScript sebagai bahasa pemrograman sisi klien.',
      'Mendeklarasikan variabel modern (<code>let</code>, <code>const</code>) dan tipe data JS.',
      'Memanipulasi <strong>DOM</strong> untuk memilih, membaca, dan mengubah elemen HTML.',
      'Menangani aksi pengguna melalui <strong>Event Listener</strong> (<code>click</code>, <code>input</code>, <code>submit</code>).',
      'Membangun mini proyek web interaktif (studi kasus Todo List).'
    ]
  },
  {
    idx: 5,
    num: '06',
    title: 'Dari Web ke Aplikasi',
    sub: 'Spektrum aplikasi, SDLC, REST API, dan Git/GitHub',
    targets: [
      'Membedakan Web Statis, Web App (SPA), PWA, Hybrid, dan Native.',
      'Memahami tahapan <strong>SDLC</strong>: analisis, desain, implementasi, uji, dan rilis.',
      'Memahami konsep <strong>REST API</strong> dan pertukaran data JSON.',
      'Mengenal kendali versi (<strong>Git &amp; GitHub</strong>) untuk kolaborasi tim.'
    ]
  },
  {
    idx: 6,
    num: '07',
    title: 'Etika, Keamanan & Lisensi',
    sub: 'Keamanan web dasar, lisensi Open Source, dan etika digital',
    targets: [
      'Mengenali ancaman keamanan web dasar (XSS, SQL Injection, Credential Stuffing).',
      'Memahami lisensi Open Source (MIT, Apache 2.0, GPL) dan hak cipta.',
      'Menerapkan etika digital, privasi data pengguna, dan pencegahan plagiarisme.',
      'Mengetahui peta jalan pengembangan keahlian pemrograman pasca SMA.'
    ]
  }
];

export const CHAPTER_HASH_MAP = {
  '#tujuan': 'tujuan',
  '#bab1': 0,
  '#bab2': 1,
  '#bab3': 2,
  '#bab4': 3,
  '#bab5': 4,
  '#bab6': 5,
  '#bab7': 6
};
