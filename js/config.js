/*
 * ==========================================================
 *  TETAPAN KAD — ubah maklumat majlis di sini sahaja
 * ==========================================================
 */
window.WEDDING = {
  // Nama pengantin (dipapar di page 2 & page penghargaan)
  groom: "Mohamad Azim",
  groomInitial: "A",
  bride: "Rabia'tul Adawiyah",
  brideInitial: "A",

  // Nama ibu bapa pada halaman jemputan keluarga (page 3)
  fatherName: "Nama Bapa",
  motherName: "Nama Ibu",

  // Tarikh & masa majlis (format: YYYY-MM-DD dan HH:MM, waktu Malaysia)
  date: "2025-05-10",
  startTime: "16:30",
  endTime: "18:00",

  // Bahasa format tarikh: "en-GB" (20 December 2027) atau "ms-MY" (20 Disember 2027)
  locale: "en-GB",

  // Tajuk majlis (page 3)
  eventTitle: "Nikkah",
  eventSubtitle: "Ceremony",

  // Lokasi
  venueName: "Villa di Bellezza",
  venueAddress: "Tuscany, Italy",
  mapsQuery: "Villa di Bellezza, Tuscany, Italy", // teks carian untuk Google Maps & Waze

  // Nombor untuk dihubungi (dibuka melalui WhatsApp)
  contacts: [
    { name: "Ayaan", phone: "+60 12-345 6789" },
    { name: "Hiba", phone: "+60 13-654 0987" },
  ],

  // Tarikh akhir RSVP
  rsvpDeadline: "2027-12-01",

  // Muzik latar — letak fail mp3 dalam folder assets. Kosongkan ("") untuk matikan.
  music: "assets/music.mp3",

  // Supabase — isi selepas buat projek (lihat README.md).
  // Selagi kosong, RSVP & ucapan disimpan dalam browser sahaja (mod demo).
  supabaseUrl: "https://mcncpyqnwdnqgaywqvyo.supabase.co",
  supabaseAnonKey: "sb_publishable_wbb4lYu8ZYanI7CjD4cs9Q_huHY8cKU",
};
