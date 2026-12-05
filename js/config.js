/*
 * ==========================================================
 *  TETAPAN KAD — ubah maklumat majlis di sini sahaja
 * ==========================================================
 */
window.WEDDING = {
  // Nama pengantin (dipapar di page 2 & page penghargaan)
  groom: "Mohamad Azim",
  groomInitial: "M",
  bride: "Rabia'tul Adawiyah",
  brideInitial: "R",

  // Nama ibu bapa pada halaman jemputan keluarga (page 3)
  fatherName: "Khairul Azwan Bin Mokhthar",
  motherName: "Rawiyah Binti Rettuwey",

  // Tarikh & masa majlis (format: YYYY-MM-DD dan HH:MM, waktu Malaysia)
  date: "2027-01-23",
  startTime: "11:00am",
  endTime: "02:00pm",

  // Bahasa format tarikh: "en-GB" (20 December 2027) atau "ms-MY" (20 Disember 2027)
  locale: "en-GB",

  // Tajuk majlis (page 3)
  eventTitle: "إِنْ شَاءَ اللَّهُ",
  eventSubtitle: "IJAB & QABUL",

  // Lokasi
  venueName: "Rumah Abang Jamil",
  venueAddress: "Pantai Balok, Kuantan",
  mapsQuery: "Rumah Abang Jamil, Pantai Balok Kuantan", // teks carian untuk Google Maps & Waze

  // Nombor untuk dihubungi (dibuka melalui WhatsApp)
  contacts: [
    { name: "En. Khairul Azwan", phone: "+60 19-9717276" },
    { name: "Nur Diyana", phone: "+60 11-33012600" },
  ],

  // Tarikh akhir RSVP
  rsvpDeadline: "2027-01-10",

  // Muzik latar — letak fail mp3 dalam folder assets. Kosongkan ("") untuk matikan.
  music: "assets/music.mp3",

  // Supabase — isi selepas buat projek (lihat README.md).
  // Selagi kosong, RSVP & ucapan disimpan dalam browser sahaja (mod demo).
  supabaseUrl: "https://mcncpyqnwdnqgaywqvyo.supabase.co",
  supabaseAnonKey: "sb_publishable_wbb4lYu8ZYanI7CjD4cs9Q_huHY8cKU",
};
