/* =====================================================================
   HALAMAN PAMERAN : tukar jenama, nombor WhatsApp dan ayat DI SINI.
   ===================================================================== */
window.SITE = {

  brand: "Kad Kahwin Digital",          // nama jenama anda
  whatsapp: "",                         // nombor anda, contoh "60123456789". Kosong = butang tempahan disembunyikan

  headline: "Buka pintu ke hari bahagia anda",
  intro: "Taip nama pengantin, kemudian tekan satu reka bentuk.",
  bride: "Sofia",                       // nama contoh yang muncul dahulu
  groom: "Adam",

  designs: [
    {
      id: "royal", folder: "royal-elegance/", clip: "assets/clips/royal.mp4", poster: "assets/clips/royal.webp",
      name: "Royal Elegance", style: "Istana Inggeris",
      about: "Skrol, dan pintu istana biru dan emas terbuka. Tetamu berjalan di sepanjang dewan candelier, melalui gambar dan kisah anda.",
      points: ["Gambar pengantin dalam bingkai emas", "Surat jemputan membuka lipatannya sendiri", "Jam emas berpusing ke waktu majlis"],
      scenes: ["assets/scenes/royal-1.webp", "assets/scenes/royal-2.webp", "assets/scenes/royal-3.webp"]
    },
    {
      id: "garden", folder: "enchanted-garden/", clip: "assets/clips/garden.mp4", poster: "assets/clips/garden.webp",
      name: "Enchanted Garden", style: "Taman Inggeris",
      about: "Gerbang mawar terbuka ke kolam teratai waktu pagi. Kelopak gugur, rama-rama terbang, dan air beralun di bawah nama anda.",
      points: ["Gambar bergantung pada dahan dan berayun ikut skrol", "Mawar kembang untuk menunjukkan tarikh", "Maklumat majlis terapung di atas daun teratai"],
      scenes: ["assets/scenes/garden-1.webp", "assets/scenes/garden-2.webp", "assets/scenes/garden-3.webp"]
    },
    {
      id: "modern", folder: "modern-luxury/", clip: "assets/clips/modern.mp4", poster: "assets/clips/modern.webp",
      name: "Modern Luxury", style: "Moden",
      about: "Sehelai sutera merah menutup skrin dengan nama anda tercetak di atasnya. Skrol, dan kain itu terangkat ke langit biru.",
      points: ["Kain bergerak seperti kain sebenar", "Gambar pengantin memenuhi skrin", "Atur cara berjalan seperti jalur filem"],
      scenes: ["assets/scenes/modern-1.webp", "assets/scenes/modern-2.webp", "assets/scenes/modern-3.webp"]
    }
  ],

  includesTitle: "Semua ini berfungsi dalam setiap kad",
  includes: [
    ["Galeri dan kisah", "Gambar pra-perkahwinan anda, dengan tahun dan cerita di bawahnya. Tekan gambar untuk lihat penuh."],
    ["Kiraan detik", "Hari, jam, minit dan saat hingga majlis bermula."],
    ["Google Maps dan Waze", "Satu tekan, terus ke lokasi majlis."],
    ["Nombor keluarga", "Tetamu boleh terus telefon atau WhatsApp wakil keluarga."],
    ["Muzik", "Setiap kad ada lagu piano bebas hak cipta, dengan butang buka dan tutup."],
    ["Dua bahasa", "Bahasa Melayu atau bahasa Inggeris."]
  ],
  footnote: "Nama, tarikh, lokasi dan nombor telefon dalam kad contoh ini rekaan. Gambar pengantin contoh dijana oleh AI."
};
