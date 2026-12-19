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

## Exact first scene from the video
The first page now intentionally uses the reference content verbatim: A N, THE WEDDING OF, ALIA, and, NASSER, SABTU, 20 JANUARI 2027, #weddingHashtag. This follows the later request to copy first-page content exactly; other pages and config values retain the user's existing content. css/video-cover-fonts.css embeds seven outline phrase fonts traced from the actual video lettering. The live words remain real HTML for selection/accessibility. scripts/build_video_cover_fonts.py rebuilds those fonts and their proportional placement from assets/video-cover-reference.png. The crest is a CSS crop of the original gold flower/monogram, and the blank floral frame is the extracted video background. The first-page layout preserves the source 9:16 proportions without stretching its ornaments.

## Page 2 clarity / centering repair
Page 2 now uses a centered flowing layout instead of per-line offsets. Venue, reference QR and contact placeholders were removed from this page as requested; other pages keep their functional venue and contact details. Latin text uses original, scalable Cormorant Garamond and Pinyon Script fonts bundled in css/family-clear-fonts.css, with font files and OFL licenses in assets/fonts/. Only the Arabic greeting retains its source-matched outline. These changes supersede the earlier static phrase-font layout on page 2. Browser tests verify centering, visible real text, locally loaded fonts and containment at six viewport sizes.

## Page 6 prayer copied from the video
Page 6 (#thanks) now follows the third scene of the supplied video, replacing the previous English closing and names. It keeps the complete Malay prayer, Bismillah, the original line breaks and the closing Aamiin / Ya Rabbal ‘Alamin. css/video-prayer-fonts.css contains five vector outline phrase fonts sampled from the actual video letterforms, rebuilt with scripts/build_video_prayer_fonts.py from assets/video-prayer-reference.png. Actual Arabic and Malay text remain in the HTML for selection/accessibility. The original blank white embossed video frame is retained, with subtle staggered reveals. Verified visually against the reference and fitted at six viewport sizes.

### Prayer animation timing
The prayer now reveals all 13 Latin lines individually with gentle fades, matching the progressive video rhythm. js/prayer-lines.js reuses the exact existing paragraph glyphs through masks placed in the whitespace between lines, so font shapes, spacing and content remain unchanged. The reveal starts when at least 45% of page 6 is visible. The browser test tests/prayer-animation.cjs checks progressive appearance and full visibility, with and without reduced motion.

### Personalized family invitation
Page 2 now names Mohamad Azim, Rabia'tul Adawiyah, Khairul Azwan Mokhthar and Rawiyah Rettuwey exactly as requested. Fonts and spacing are larger to fill the central area while keeping the embossed frame and progressive text animation. Verified centered and contained on all six responsive viewport sizes.

### Original first-page name typography restored
The two replacement names now use EB Garamond Regular, selected by comparing the actual letter silhouettes of ALIA/NASSER in the video against candidate serif fonts. The previous Cormorant name override was removed. Capital height, tracking (approximately .185em), ink baselines and centered placement are calibrated to the original video positions, while displaying Azim and Adawiyah. The bundled font is assets/fonts/video-cover-original-serif.ttf with its OFL license; css/video-cover-name-font.css embeds it for reliable offline rendering. Preview: tests/cover-original-type-fixed.png.

### Updated first-page details
The first page now visibly shows 23 Januari 2027, #AdawiyahAzimsBestChapter and A | A. Date and hashtag use actual text in the matching original serif/italic font styles rather than the former fixed phrase glyphs. The gold flower/stem and the first A are preserved from the video; the second A is copied from that same monogram artwork into the original N position. Name positions and cap heights remain unchanged. Source font license is assets/fonts/ebgaramond-OFL.txt.

### Hashtag original bold italic restored
The hashtag retains #AdawiyahAzimsBestChapter and its original position, but now uses the reference's Times-style bold italic rather than the thinner EB Garamond italic. Original ink height and baseline were measured from the video. Times New Roman Bold Italic is used where installed, with bundled Tinos Bold Italic as the compatible phone fallback (license: assets/fonts/tinos-OFL.txt). Name, date and monogram typography remain unchanged by this repair.

### Audio on opening the e-card
The audio element now declares the local song source immediately with autoplay and inline playback. Playback is retried when media becomes ready and when a pending tab is restored. Sound is enabled at normal volume. Browsers that block audible autoplay still require the first user interaction; manual pause is respected. Startup tests cover both permitted and blocked autoplay, media-ready recovery and successful playback without repeated restarts.

### Slow first-page text popup
Page 1 text now fades and gently grows from 92% to its original size over 1.9 seconds per line. Seven explicit delays stagger the heading, names, connector, weekday, date and hashtag across 5.8 seconds. Font families, final sizes, positions and content remain unchanged. The existing first-view trigger and reduced-motion override are retained.

### Cover wording
First-page heading now reads IJAB & QABUL and its script connector reads dan. Both visible pseudo-elements use editable data attributes instead of the previous fixed English phrase glyphs. The heading uses the bundled cover serif and the connector uses bundled Pinyon Script. Original placement and slow popup timing remain unchanged.

### Cover lettering correction
The dan connector now reuses the actual d and an letter outlines from the original video, reordered into a vector phrase font; Pinyon is no longer used on page 1. IJAB & QABUL uses the reference's bold Times-style serif with a bundled Tinos Bold phone fallback under the existing Tinos license. Text placement and popup animation remain unchanged.

### Cover display repair, 6 November
Fixed two unclosed data-font URL quotes that prevented the cover details stylesheet from parsing. Verified the rendered phone preview now shows A | A, IJAB & QABUL, dan, 23 Januari 2027 and #RabiatulAzimsBestChapter. Local stylesheet URLs have a version suffix to refresh stale cached styles.

### Original serif heading restored
Removed the bold Times substitution from IJAB & QABUL. The heading now uses the same bundled Video Cover Original Serif as the original cover typography at regular weight, with original 14-pixel reference cap height. Source-derived dan letter outlines, names, hashtag and animation stay as they were.

### First-page video animation matched
Replaced the slow staggered scale popup with the reference video's stationary blur-to-focus fades. Measured 41 video frames at 0.2-second intervals (tests/cover-motion-measured.json). Monogram and heading start at 0.3 seconds, both names and dan together at 0.75 seconds, weekday/date together at 1.3 seconds, hashtag at 1.9 seconds; all are clear by 3.05 seconds. The first-page frame stays still as in the video. Fonts, content and final text geometry are unchanged. tests/cover-video-motion.cjs verified group synchronization, no translation/scale, final clarity and reduced-motion behavior on a phone viewport.

### Page 2 video typography restored
Matched uppercase name letter silhouettes against the second video frame: EB Garamond Regular (the existing Video Cover Original Serif) matches the names better than the former Cormorant. Parents use the reference's bold Times-style serif; the invitation paragraph uses its bold italic style, both with bundled Tinos fallbacks. The unchanged connector phrase now renders with the actual vector letterforms sampled from the video (VideoFamily connector U+E214), replacing Pinyon. The original Arabic outline is retained. Current personalized names, invitation wording, centered flow and reveal animation remain intact. Checked at six viewport sizes.

### Family parent and message type corrected
Replaced the mistaken Times substitutions with EB Garamond Semibold 600 in upright and italic styles. Compared BAPA PENGANTIN letter silhouettes across ten serif candidates and multiple EB weights; 600 matched best. Compared the invitation's first line against four EB italic weights and system alternatives; EB 600 italic matched best. Both fonts are embedded in css/video-family-original-type.css with the existing EB Garamond OFL license. Personalized content and sizes are retained. Browser check confirms both styles load and fit on the phone preview.

### Details closing handwriting
Changed only With love & duas to an embedded Mr De Haviland handwriting font, chosen as a closer flowing handwritten style to the reference connector. It is a stylistic match, not the original unidentified video typeface. The text remains live and retains its position and color. The font is bundled with its OFL license. The phone browser check confirms the font loads and the phrase fits its container.

### Page 3 Bahasa Melayu
Translated only the event details page labels, invitation line, date/day/time display and closing phrases into Bahasa Melayu. Arabic calligraphy, venue/contact data, map brand names, CSS, font families and layout remain unchanged. The details page now shows 23 Januari 2027, Sabtu and 11:00 pagi. Startup tests pass and the phone preview confirms the Malay handwriting phrase fits using the same embedded font.

### Greeting and invitation wording
Page 3 now says Anda dijemput ke majlis perkahwinan anak kami. Page 2 adds Assalamualaikum wbt dan Salam Sejahtera immediately under the existing Arabic calligraphy, using the embedded EB Garamond Semibold 600 upright font. Existing typography and design are retained; the new line participates in the text reveal. All six responsive viewport checks pass and both pages were visually checked.

### Smaller family invitation paragraph, 28 November
Reduced only the page 2 invitation paragraph from 4.8cqw to 4.2cqw (12.5%). Its existing EB Garamond Semibold italic family, weight, color and wording are unchanged.

### White floral intro, 29 November
Added a white gatefold intro with a round Azim / dan / Adawiyah BUKA button, matching the supplied composition while reusing the original embossed white floral background. The two panels slide apart over 1.2 seconds. Existing six content pages, their type and copy remain intact. The main card is inert until opening completes; its first-page text reveal starts afterwards to avoid a flash. The song is requested directly inside the BUKA click for mobile playback. The intro works with touch, keyboard, reduced motion and phone/desktop widths. tests/intro.cjs checks fit, actual click opening, audio gesture timing, delayed page-one text and inert-state release. Existing startup/music tests pass.

### Continuous white floral card
The invitation now scrolls as one continuous white card. css/continuous-card.css replaces repeated section backgrounds with one decorative layer belonging to the whole phone container: original embossed white flowers at the start/end and softly masked side accents crossing the sections. Family, details and RSVP sections follow their content height. Cover and prayer outline fonts retain their original portrait coordinate systems. Existing text, font declarations, Supabase settings and RSVP handlers are untouched. tests/continuous-card.cjs compares all text/font properties against the pre-change 390px and 1440px snapshots and checks six viewport layouts. RSVP attendance and popup tests pass using mocked writes only.

### Original text effects after continuous-layout intro
Deferred the existing reveal observers until the intro finishes opening. Compact sections can already intersect the viewport behind the intro; previously their initial notification was ignored and a section could miss its reveal. All original animation keyframes, blur strengths, durations, group delays, font styles and content are retained. The new flow animation check verifies progressive fade-to-focus after opening/scroll, sharp final text, no replay on returning and reduced-motion behavior. Cover timing, 13-line prayer reveals and mocked RSVP popup/retry checks also pass.

### Higher-resolution white floral artwork
Added assets/ivory-embossed-frame-hd.png (941 x 1672, up from the original 576 x 1024) with the same frame composition. The built-in image editor was instructed to enhance the original bitmap only, retaining the existing relief ornament positions, blank center, palette and framing. The continuous backdrop, intro panels and feedback popup now reference this sibling asset; the original PNG remains available. No copy, typography, layout dimensions or RSVP logic were changed. Existing text/font snapshots and six viewport checks pass; a 3x phone render confirms the HD asset loads and attendance controls still work.
