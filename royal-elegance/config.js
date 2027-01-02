/* =====================================================================
   CONFIG : tukar maklumat pelanggan DI SINI SAHAJA.
   Ubah teks di antara tanda petik " " dan simpan. Jangan buang koma.
   ===================================================================== */
window.WEDDING = {

  language: "en",                       // "ms" = Bahasa Melayu, "en" = English

  couple: {
    bride: "Alana",                     // nama pengantin perempuan (nama pendek)
    groom: "Rayyan",                    // nama pengantin lelaki (nama pendek)
    groomFirst: false,                  // true = nama lelaki ditulis dahulu
    brideFull: "Alana Sofea Azman",
    groomFull: "Rayyan Haris Ismail"
  },

  hosts: "Mr & Mrs Azman Idris and Mr & Mrs Ismail Haris",   // nama ibu bapa, kosongkan "" jika tidak mahu

  date: "2027-10-16",                   // TAHUN-BULAN-HARI
  time: "11:00",                        // masa mula (24 jam)
  endTime: "15:00",                     // masa tamat (24 jam)
  timezone: "+08:00",                   // Malaysia = +08:00

  venue: {
    name: "The Long Gallery",
    address: "Ashbourne Hall, Jalan Taman Duta, 50480 Kuala Lumpur",
    mapsUrl: "https://www.google.com/maps/search/?api=1&query=3.1569,101.6698",   // tampal link Google Maps di sini
    wazeUrl: ""                         // tampal link Waze, atau kosongkan "" jika tidak mahu
  },

  message: "With joyful hearts and the blessing of our families, we invite you to walk with us through the doors, down the long gallery, and into the first morning of our life together.",

  schedule: [                           // tambah atau buang baris mengikut majlis
    { time: "11:00", title: "The doors open" },
    { time: "11:45", title: "The procession", note: "Please be seated" },
    { time: "12:00", title: "The ceremony" },
    { time: "13:00", title: "Wedding luncheon" },
    { time: "14:30", title: "Cake and farewells" }
  ],

  story: [                              // kisah dan gambar pra-perkahwinan. Tambah atau buang ikut suka
    { photo: "assets/img/foto-2.webp", when: "2021", title: "The wrong seat", text: "He sat in her place at a concert in Kuala Lumpur. She let him keep it." },
    { photo: "assets/img/foto-1.webp", when: "2023", title: "The long way home", text: "Nine hours on the road, one playlist, and nobody wanted to arrive." },
    { photo: "assets/img/foto-3.webp", when: "2025", title: "The question", text: "He asked on a quiet staircase. She answered before he finished." },
    { photo: "assets/img/foto-4.webp", when: "2027", title: "The promise", text: "Two rings, two families, and one morning we hope to share with you." }
  ],

  details: [],                          // maklumat tambahan (pakaian, parkir, hadiah). Kosong = bahagian ini tidak dipaparkan.
                                        // contoh: { icon: "dress", title: "What to wear", text: "Formal dress." }
                                        // icon: dress, parking, stay, gift, children, camera, weather

  contacts: [                           // orang untuk dihubungi. Kosongkan phone: "" untuk sembunyikan butang
    { name: "Sofia Azman", role: "Sister of the bride", phone: "60100000001" },
    { name: "Danial Ismail", role: "Brother of the groom", phone: "60100000002" }
  ],

  closing: { thanks: "Your presence is the finest gift of all." },

  music: { src: "assets/audio/canon-in-d.mp3", volume: 0.6 },

  images: {                             // gambar utama. Ganti fail, kekalkan saiz yang sama
    couple: "assets/img/foto-1.webp",   // gambar pengantin di muka nama. Kosongkan "" untuk guna lambang
    room: "assets/img/hall.webp",
    clean: "assets/img/hall-clean.webp",
    mask: "assets/img/hall-mask.webp",
    leaf: "assets/img/door.webp",
    frame: "assets/img/frame.webp"
  }
};
