/* =====================================================================
   CONFIG : tukar maklumat pelanggan DI SINI SAHAJA.
   Ubah teks di antara tanda petik " " dan simpan. Jangan buang koma.
   ===================================================================== */
window.WEDDING = {

  language: "en",                       // "ms" = Bahasa Melayu, "en" = English

  couple: {
    bride: "Mia",                       // nama pengantin perempuan (nama pendek)
    groom: "Harris",                    // nama pengantin lelaki (nama pendek)
    groomFirst: false,                  // true = nama lelaki ditulis dahulu
    brideFull: "Mia Zulaikha Hamdan",
    groomFull: "Harris Daniel Rosli"
  },

  hosts: "Hamdan & Zarina and Rosli & Aida",   // nama ibu bapa, kosongkan "" jika tidak mahu

  date: "2027-11-06",                   // TAHUN-BULAN-HARI
  time: "09:30",                        // masa mula (24 jam)
  endTime: "14:00",                     // masa tamat (24 jam)
  timezone: "+08:00",                   // Malaysia = +08:00

  venue: {
    name: "The Rose Garden",
    address: "Perdana Hill, 50480 Kuala Lumpur",
    mapsUrl: "https://www.google.com/maps/search/?api=1&query=3.1430,101.6846",   // tampal link Google Maps di sini
    wazeUrl: ""                         // tampal link Waze, atau kosongkan "" jika tidak mahu
  },

  message: "Somewhere between the roses and the water, two paths became one. Come and share the morning with us, while the flowers are still wet with dew.",

  schedule: [                           // tambah atau buang baris mengikut majlis
    { time: "09:30", title: "Garden gates open", note: "Tea and fresh juice" },
    { time: "10:15", title: "The ceremony", note: "By the lily pond" },
    { time: "11:00", title: "Photographs among the roses" },
    { time: "12:00", title: "Lunch under the trees" },
    { time: "13:30", title: "Petal farewell" }
  ],

  story: [                              // kisah dan gambar pra-perkahwinan. Tambah atau buang ikut suka
    { photo: "assets/img/foto-2.webp", when: "2020", title: "A borrowed umbrella", text: "It rained. He had the umbrella, she had the better jokes." },
    { photo: "assets/img/foto-1.webp", when: "2022", title: "The same bench", text: "Every Sunday, two coffees and one garden bench." },
    { photo: "assets/img/foto-4.webp", when: "2024", title: "Meeting the family", text: "Her mother liked him first. Her father took until dessert." },
    { photo: "assets/img/foto-3.webp", when: "2026", title: "Yes", text: "He asked among the roses, with very shaky hands." }
  ],

  details: [                            // maklumat untuk tetamu. icon: dress, parking, stay, gift, children, camera, weather
    { icon: "dress", title: "What to wear", text: "Garden party dress. Soft colours, and shoes that are happy on grass.", colours: ["#f2c3cb", "#c9bdec", "#b9d3a4", "#f6dfa8"] },
    { icon: "weather", title: "Sun and rain", text: "We have parasols for the sun and a glasshouse ready for the rain." },
    { icon: "parking", title: "Getting here", text: "Park at the north gate. A short path through the trees leads to the pond." },
    { icon: "children", title: "Little guests", text: "Children are welcome. There will be bubbles, a treasure hunt and lemonade." },
    { icon: "gift", title: "Gifts", text: "Bring a flower seed from your garden. We will plant every one of them." }
  ],

  contacts: [                           // orang untuk dihubungi. Kosongkan phone: "" untuk sembunyikan butang
    { name: "Zarina Hamdan", role: "Mother of the bride", phone: "60100000003" },
    { name: "Adam Rosli", role: "Brother of the groom", phone: "60100000004" }
  ],

  closing: { thanks: "Thank you for growing with us." },

  music: { src: "assets/audio/lovely-piano-song.mp3", volume: 0.6 },

  images: {                             // gambar utama. Ganti fail, kekalkan saiz yang sama
    couple: "assets/img/foto-2.webp",   // gambar pengantin di muka nama. Kosongkan "" jika tidak mahu
    room: "assets/img/pond.webp",
    leaf: "assets/img/gate.webp",
    frame: "assets/img/arch.webp"
  }
};
