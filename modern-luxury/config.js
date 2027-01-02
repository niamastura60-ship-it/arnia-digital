/* =====================================================================
   CONFIG : tukar maklumat pelanggan DI SINI SAHAJA.
   Ubah teks di antara tanda petik " " dan simpan. Jangan buang koma.
   ===================================================================== */
window.WEDDING = {

  language: "en",                       // "ms" = Bahasa Melayu, "en" = English

  couple: {
    bride: "Hana",                      // nama pengantin perempuan (nama pendek)
    groom: "Idris",                     // nama pengantin lelaki (nama pendek)
    groomFirst: false,                  // true = nama lelaki ditulis dahulu
    brideFull: "Hana Kamal",
    groomFull: "Idris Zahar"
  },

  hosts: "Kamal & Suraya, Zahar & Melissa",   // nama ibu bapa, kosongkan "" jika tidak mahu

  date: "2027-09-18",                   // TAHUN-BULAN-HARI
  time: "10:30",                        // masa mula (24 jam)
  endTime: "15:30",                     // masa tamat (24 jam)
  timezone: "+08:00",                   // Malaysia = +08:00

  venue: {
    name: "The White Court",
    address: "Jalan Damai 8, 55000 Kuala Lumpur",
    mapsUrl: "https://www.google.com/maps/search/?api=1&query=3.1601,101.7205",   // tampal link Google Maps di sini
    wazeUrl: ""                         // tampal link Waze, atau kosongkan "" jika tidak mahu
  },

  message: "We kept it small, chose a clear blue morning, and left one seat with your name on it. Come and stand with us while we say yes.",

  schedule: [                           // tambah atau buang baris mengikut majlis
    { time: "10:30", title: "Arrivals", note: "Iced tea on the terrace" },
    { time: "11:15", title: "The vows", note: "On the white stairs" },
    { time: "12:15", title: "Photographs", note: "Under the white arches" },
    { time: "13:00", title: "Lunch", note: "One long table" },
    { time: "15:00", title: "Last dance" }
  ],

  story: [                              // kisah dan gambar pra-perkahwinan. Tambah atau buang ikut suka
    { photo: "assets/img/foto-4.webp", when: "2019", title: "Hello.", text: "Two strangers on one bench, laughing at the same thing." },
    { photo: "assets/img/foto-2.webp", when: "2021", title: "Stay.", text: "He leaned in, and nobody has moved since." },
    { photo: "assets/img/foto-6.webp", when: "2025", title: "Marry me.", text: "Two words, two rings, and no speech at all." },
    { photo: "assets/img/foto-5.webp", when: "2026", title: "Yes.", text: "We have been celebrating ever since." },
    { photo: "assets/img/foto-3.webp", when: "2027", title: "Come with us.", text: "Up the white stairs, on a clear blue morning." }
  ],

  details: [                            // maklumat untuk tetamu. icon: dress, parking, stay, gift, children, camera, weather
    { icon: "dress", title: "What to wear", text: "Black tie, made light for the sun. White is for the bride, and red is for the silk.", colours: ["#16090b", "#1f5fa8", "#8fbfe4", "#d9d4cc"] },
    { icon: "parking", title: "Getting here", text: "Parking is free from 9:30 am in the basement. Take lift B up to the courtyard." },
    { icon: "camera", title: "Photographs", text: "Leave your phone in your pocket for the vows. After that, take as many as you like." },
    { icon: "children", title: "Little ones", text: "Children are family. There is a shaded corner with snacks and someone to play with." },
    { icon: "gift", title: "Gifts", text: "Your company is the gift. If you insist, there is a white box beside the stairs." }
  ],

  contacts: [                           // orang untuk dihubungi. Kosongkan phone: "" untuk sembunyikan butang
    { name: "Nadia Kamal", role: "Sister of the bride", phone: "60100000005" },
    { name: "Reza Zahar", role: "Brother of the groom", phone: "60100000006" }
  ],

  closing: { thanks: "Thank you for being in our story." },

  music: { src: "assets/audio/romantic-inspiration.mp3", volume: 0.6 },

  images: {                             // gambar utama. Ganti fail, kekalkan saiz yang sama
    arch: "assets/img/arch.webp",       // gambar pembuka (latar langit lutsinar)
    clouds: "assets/img/clouds.webp",
    couple: "assets/img/foto-1.webp",   // gambar pengantin selepas gerbang
    venue: "assets/img/arch-day.webp",
    programme: ["assets/img/table.webp", "assets/img/stairs.webp", "assets/img/foto-1.webp", "assets/img/rings.webp", "assets/img/foto-5.webp"]
  }
};
