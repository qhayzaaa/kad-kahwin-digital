# Kad Kahwin Digital

Kad jemputan perkahwinan digital yang dibina dengan HTML, CSS dan JavaScript biasa. Projek ini tiada proses build, jadi boleh terus di-host.

## Susunan page

1. **Sampul**: Bismillah, ayat Surah An-Naba' 78:8 dan sampul surat dengan wax seal. Tetamu sentuh sampul untuk buka.
2. **Nama**: nama pengantin atas kad lut sinar di dalam sampul, tarikh majlis dan zarah bercahaya.
3. **Butiran majlis**: tarikh, masa, lokasi (Google Maps dan Waze) serta nombor untuk RSVP.
4. **RSVP**: kiraan detik, butang simpan dalam kalendar dan borang kehadiran.
5. **Ucapan**: borang dan senarai ucapan serta doa daripada tetamu.
6. **Penghargaan**: Alhamdulillah dan Jazakallah Khair.

## Struktur fail

```
index.html          semua page
css/style.css       design
js/config.js        ← UBAH MAKLUMAT MAJLIS DI SINI
js/main.js          logik (buka sampul, muzik, RSVP, ucapan)
assets/*.svg        hiasan (bunga, pampas, kain, bayang daun, cat air)
assets/music.mp3    muzik latar (letak sendiri)
supabase/schema.sql jadual database
```

## 1. Ubah maklumat

Buka `js/config.js` dan tukar nama, tarikh, masa, lokasi, nombor telefon dan sebagainya.

Untuk muzik latar, letak fail `music.mp3` dalam folder `assets/`. Kalau tak mahu muzik, tukar `music: ""`.

## 2. Jalankan dalam VS Code

1. Pasang extension **Live Server** (oleh Ritwick Dey).
2. Klik kanan `index.html` dan pilih **Open with Live Server**.
3. Tekan `F12`, kemudian `Ctrl+Shift+M` untuk lihat dalam saiz telefon.

Untuk pratonton satu page sahaja, tambah `?p=` pada URL. Contohnya `index.html?p=names`. Nilai yang boleh guna ialah `cover`, `names`, `details`, `rsvp`, `wishes` dan `thanks`.

Selagi Supabase belum disambung, RSVP dan ucapan disimpan dalam browser sahaja (mod demo).

## 3. Sambung Supabase (database percuma)

1. Daftar di https://supabase.com dan klik **New project**. Pilih region **Southeast Asia (Singapore)**.
2. Pergi ke **SQL Editor**, klik **New query**, salin semua kandungan `supabase/schema.sql` dan tekan **Run**.
3. Pergi ke **Project Settings** dan buka **API**. Salin dua nilai berikut:
   - **Project URL** ke `supabaseUrl`
   - **anon public key** ke `supabaseAnonKey`

   Kedua-dua nilai ini dimasukkan dalam `js/config.js`.

Anon key memang selamat diletak dalam kod frontend. Keselamatan dikawal oleh Row Level Security dalam `schema.sql`:

- Tetamu hanya boleh **hantar** RSVP. Mereka tak boleh baca senarai RSVP.
- Ucapan boleh dihantar dan dibaca oleh semua orang.

**Jangan sekali-kali** letak `service_role` key dalam kod.

Untuk tengok senarai RSVP, buka Supabase dan pergi ke **Table Editor**, kemudian pilih jadual `rsvp`. Senarai ini boleh dieksport ke CSV.

> ⚠️ Projek Supabase percuma akan *pause* kalau tiada aktiviti selama 7 hari. Selagi tetamu masih buka kad, projek kekal aktif. Kalau terpause, log masuk ke dashboard dan klik **Restore**.

## 4. Publish ke Vercel (hosting percuma)

1. Push folder ini ke repo GitHub.
2. Log masuk ke https://vercel.com dengan akaun GitHub, klik **Add New**, pilih **Project** dan import repo tersebut.
3. Untuk Framework Preset, pilih **Other**. Tak perlu build command.
4. Klik **Deploy**. Kad akan live di `nama-projek.vercel.app`.

Setiap kali kau `git push`, Vercel akan kemas kini kad secara automatik.

Pilihan lain: **Cloudflare Pages** atau **Netlify**. Untuk Netlify, kau boleh terus drag-and-drop folder ini di app.netlify.com/drop.

## Tema bunga & burung

Tema kad menggunakan kertas krim dan hydrangea merah jambu, putih serta ungu berdasarkan gambar rujukan. Burung SVG mempunyai animasi sayap dan gerakan berlegar; kelopak gugur dan teks muncul perlahan. Tetapan `prefers-reduced-motion` pada peranti mematikan animasi hiasan.

- `assets/hydrangea-paper.png`: latar bunga, disediakan dengan tool imagegen terbina dalam. Prompt: buang dua burung sahaja dan bina semula tekstur krim; kekalkan bunga hydrangea pastel di bawah dan sisi, ruang kosong di atas, tanpa teks atau elemen baharu.
- `assets/hummingbird.svg`: burung berlapis dengan animasi sayap dalam SVG.
- Pelarasan tema berada pada bahagian “Tema hydrangea” di hujung `css/style.css`.

Halaman pembuka terkini menggunakan `assets/letter-enter.jpg`. Selepas klik, animasi lipatan terus mendedahkan halaman nama sebenar tanpa kad statik perantara. Halaman ketiga (`?p=invitation`) memaparkan jemputan keluarga; ubah `fatherName` dan `motherName` dalam `js/config.js`.

## Tema terkini: Dusty Blue & Ivory

Palet: dusty blue `#8FA6B7`, ivory `#F7F4EC`, slate blue `#5F7285` dan emas `#C9AE7D`. Font tajuk: Bodoni Moda; tulisan bersambung: Italianno; isi: Cormorant Garamond. Corak penjuru di `assets/dusty-blue-florals.png`, bingkai di `assets/stationery-frame.svg`.

Hiasan mawar dijana dengan tool imagegen terbina dalam berpandukan option 2.jpg. Prompt: corak bunga di penjuru kanan atas kad biru, mawar ivory dan dusty blue, eucalyptus sage, daun beige emas, watercolor vintage, bentuk L dengan latar telus, tanpa teks. Kandungan majlis kekal dalam js/config.js. Animasi scroll berulang apabila kandungan masuk semula ke skrin.

## Tema semasa: Ivory & Sage Ranunculus

Tema terkini mengikuti option 4.jpg: kertas ivory, sage olive, bunga ranunculus bertangkai, bingkai dua garisan dengan bucu atas potong dan bawah membulat. Nama menggunakan Cormorant Garamond uppercase; monogram menggunakan Bodoni Moda; penyambung dan nama lokasi menggunakan Pinyon Script. Semua kandungan majlis dan fungsi sedia ada dikekalkan.

Aset: `assets/sage-ranunculus-border.png`, `assets/sage-card-frame.svg`, `assets/sage-wreath.svg`. Bunga dihasilkan menggunakan imagegen terbina dalam. Prompt: bina semula susunan ranunculus ivory dan pale sage dalam option 4.jpg, batang panjang di kiri kanan, kudup dan daun halus, bunga bawah tengah, ruang tengah kosong telus, tanpa teks atau bingkai. SVG bingkai dan ranting disediakan terus dalam kod.

### Pembetulan nisbah bunga dan monogram

Bunga kini menggunakan `assets/sage-ranunculus-extracted.png` dengan `background-size: contain` dan nisbah tetap, supaya tidak diregangkan mengikut panjang halaman. Prompt imagegen terbina dalam: asingkan bunga, tangkai dan daun daripada option 4.jpg, kekalkan susunan dan warna sumber, buang kertas, bingkai, tulisan serta monogram, jadikan latar telus. Hasil penjanaan menghampiri corak sumber dan bukan salinan piksel tepat.

Monogram yang digunakan mengambil potongan terus daripada salinan gambar sumber `assets/sage-reference.jpg` melalui CSS. Huruf asal ditutup dan diganti dengan inisial pengantin; ranting asal dikekalkan. `sage-wreath-extracted.png` ialah alternatif yang dijana, bukan hiasan aktif.

### Pembuka fotografik

Halaman pertama menggunakan `assets/real-ivory-ribbon-cover.png`, foto rujukan yang diedit dengan imagegen terbina dalam. Prompt: buang semua tulisan sahaja, pulihkan tekstur kertas ivory, kekalkan kad berlapis, reben sage sebenar, meterai emas, bunga kering merah jambu, posisi objek dan pencahayaan foto. Nama serta tarikh diletakkan sebagai teks HTML. Lapisan foto untuk reben dan meterai dianimasikan secara berasingan; nisbah foto 2:3 dikekalkan.

### Bismillah font khusus

Bismillah menggunakan font outline `assets/fonts/basmala-reference.ttf`, dibina daripada bentuk kaligrafi yang diberikan pengguna. Font dipetakan pada aksara Unicode Basmala U+FDFD, dengan teks Arab penuh untuk pembaca skrin. Warna glyph `#878C68` sama seperti nama pengantin. Font turut dibenamkan dalam CSS supaya boleh dimuatkan tanpa rangkaian dan apabila kad dibuka melalui file://. Skrip binaan berada dalam `scripts/build_basmala_font.py`. Pratonton render disimpan di `tests/basmala-preview.png`.

## Tema pantai semasa

Tema berdasarkan rujukan pantai yang diberikan pengguna: kertas ivory, navy, bingkai dua garisan biru, cangkerang, laut turquoise, pasir dan bunga pastel di bawah. Tajuk dan nama menggunakan Bodoni Moda; tulisan bersambung menggunakan Allura. Kandungan majlis, monogram AA, Bismillah font khusus, timeline satu lajur dan fungsi fit-to-page dikekalkan.

Aset `assets/coastal-paper.png` dijana dengan imagegen terbina dalam. Prompt: asingkan kad bercetak sahaja daripada foto rujukan, luruskan kepada nisbah 2:3; buang semua tulisan dan ikon atas, kekalkan kertas ivory bertekstur, bingkai powder blue dan pantai berbunga di 24% bahagian bawah; tanpa kain atau meja luar. Ikon dan bingkai kod berada di `assets/coastal-shell.svg` dan `assets/coastal-frame.svg`.

### Halaman ketiga: boho pantai

Halaman ketiga (`#names`) sahaja menggunakan `assets/boho-beach-third-page.png`. Semua teks jemputan keluarga dikekalkan. Latar dihasilkan melalui imagegen terbina dalam dengan prompt: buang tulisan asal daripada foto yang dibekalkan; kekalkan kad gerbang ivory, daun palma kering dan orkid di kiri atas, pokok kelapa di kanan bawah, laut dan pasir serta tekstur dan bayang asal. Nisbah aset dikekalkan dan kandungan diletakkan di ruang kosong tengah.

## Reka bentuk pantai halaman 4–7

Keempat-empat latar disediakan dengan imagegen terbina dalam. Semua kandungan, timeline butiran, borang, fungsi menu dan pelarasan saiz telefon dikekalkan. Nisbah imej diambil daripada dimensi fail sebenar.

- Halaman 4: `assets/coastal-details.png` — prompt: helaian ivory pantai 2:3 dengan bingkai powder blue dua garisan, rumput pantai tinggi dan ranting coral halus di sisi luar, laut turquoise dan ombak putih di 19% bahagian bawah; tengah kosong untuk timeline, tanpa teks, tiada shell atau bunga pink padat.
- Halaman 5: `assets/coastal-rsvp-shells.png` — prompt: buang semua tulisan daripada gambar shell pengguna; kekalkan bentuk, lokasi dan warna cangkerang serta tapak sulaiman di kiri atas dan tepi atas, latar ivory, air turquoise dan pasir watercolor, ranting palma ivory kanan bawah. Panel ivory nipis meningkatkan kebolehbacaan borang.
- Halaman 6: `assets/coastal-wishes.png` — prompt: stationery ivory pantai 2:3 dengan bingkai biru tiga garisan, bunga ivory dan blush hanya di kiri atas dan kanan bawah, golden grasses pada penjuru, kabus biru pucat dan garis ombak turquoise nipis di bawah 15%; ruang tengah kosong 80%, tanpa teks, arch, shell atau reben.
- Halaman 7: `assets/coastal-thanks.png` — prompt: stationery ivory pantai 2:3 dengan bingkai cameo bujur powder blue, laut turquoise waktu senja ivory-peach di 20% bawah, ombak lembut, shell ivory kecil di pasir, rumput emas dan bunga putih jarang di penjuru bawah; tengah kosong 75%, tanpa langit gelap/oren kuat, teks atau bingkai segi empat.

### Halaman 6 — pasir dengan cangkerang penuh

Latar aktif `assets/coastal-wishes-sand-shells.png` diedit melalui imagegen terbina dalam. Prompt: gantikan seluruh air dan buih laut dengan pasir ivory yang sepadan; kekalkan cangkerang, batu karang putih, serpihan kaca laut dan ranting halus daripada sumber; susun cangkerang penuh di kanan atas, kanan bawah serta sedikit kiri bawah; tengah 65% lapang untuk borang; tiada laut, teks atau bingkai. Paparan menggunakan contain tanpa zoom/crop 330%.

### Kapal kecil halaman terakhir

`assets/coastal-sailboat.png` dihasilkan dengan imagegen terbina dalam. Prompt: kapal layar kecil dari sisi menghadap kanan, layar ivory, tiang kayu halus, badan driftwood dengan garis navy, gaya cat air halus untuk kad pantai, sedikit buih tepat di bawah kapal, tanpa laut/langit/teks/orang, latar telus. Kapal ditambah pada lapisan laut halaman `#thanks` sahaja dan berbuai perlahan; animasi dihentikan untuk prefers-reduced-motion.

Soft pink orchid variant: assets/boho-beach-soft-pink.png. Imagegen edit of boho-beach-third-page.png: recolor only the two orchid petals pastel blush pink, retaining the ivory arch, dried foliage, palm, beach and blank text area. Applied to the family invitation page (original page 3).

InshaAllah calligraphy: assets/fonts/inshaallah-reference.ttf is a vector-outline phrase font traced from the user-supplied calligraphy reference (no bitmap table). Rebuild via scripts/build_inshaallah_font.py source.png destination.ttf. CSS displays the custom U+E001 glyph while the real Arabic title stays in the DOM for selection and accessibility. This preserves the supplied lettering instead of substituting a different Arabic typeface.

Page-two Bismillah: assets/fonts/bismillah-page-two-reference.ttf uses the supplied a14d6e79 calligraphy as vector contours (U+E002). Built with scripts/build_bismillah_page_two_font.py. No bitmap is embedded; the real Arabic remains in the paragraph for copying and accessibility.

RSVP olive palm design: assets/rsvp-olive-palms.png, edited from the user-supplied 5082e676 reference. Prompt: keep realistic olive coconut palm top-right and palm foliage bottom-left, remove all printed text/monogram and gray edge shading, leave pure white blank center. Live RSVP fields and submission logic retained; scoped olive serif styling applied only to RSVP.

Guest message banners: assets/guest-wish-ocean-banners.png. Imagegen edit of the user's ef21982c reference into six equal-height rows on a 1024x1536 RGBA sprite. Pale blue watercolor swashes with shells, starfish, jellyfish, seahorses, coral and dolphin; center kept free for live message text. CSS cycles through all six rows on #wishes .wish elements; guest data and submission behavior unchanged.

## White embossed design — November 2026
The active design is css/ivory-embossed.css, loaded after the existing stylesheet. It matches the supplied WhatsApp video: white Baroque embossed botanicals, warm brown spaced serif type, script connectors, and staggered text reveals. assets/ivory-embossed-frame.png is a text-free frame extracted directly from the supplied video. assets/ivory-embossed-open-frame.png is a precise text-removal edit of the video's middle scene; prompt: remove all printed ink, preserve all white sculpted flowers and acanthus curls, keep the center blank.

All original visible page text, config values, RSVP fields, guestbook behavior and navigation targets are retained. Original HTML and main script are kept in backups/pre-video-design/. Responsive browser checks cover six viewport sizes, including 320x568 and landscape. Test screenshots use offline fallback fonts when external font requests are blocked. The real website loads the existing Google Fonts when online.
