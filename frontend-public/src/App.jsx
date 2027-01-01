import React, { useEffect, useMemo, useState } from 'react';
import {
  Scissors,
  Sparkles,
  Heart,
  MapPin,
  Clock,
  MessageCircle,
  Search,
  Star,
  CheckCircle2,
  Send,
  X,
  PhoneCall,
  Gift,
  Menu,
} from 'lucide-react';
import { ASSET_BASE, fetchPublicData, sendChatbotQuestion } from './services/api';

const FALLBACK_DATA = {
  profile: {
    salon_name: 'Tuty Salon',
    tagline: 'Hair & Beauty • Est. 2014',
    address: 'Perumahan Griya Alam Sentosa Blok X 25 No. 100 (Dekat SD Cinyosog 2), Pasir Angin, Kec. Cileungsi, Kab. Bogor',
    whatsapp_number: '6281288165666',
    instagram_handle: '@TUTY_SALON',
    tiktok_handle: '@Tuty289',
    opening_hours: 'Setiap Hari, 09.00 – 20.00 WIB',
    google_maps_embed: 'https://www.google.com/maps?q=Perumahan+Griya+Alam+Sentosa+Blok+X+25+Cileungsi+Bogor&output=embed',
    google_maps_url: 'https://www.google.com/maps/search/?api=1&query=Perumahan+Griya+Alam+Sentosa+Blok+X+25+No+100+Cileungsi+Bogor',
    about_us:
      'Berdiri sejak tahun 2014 di Cileungsi, Tuty Salon (Tuty Hair & Beauty) hadir sebagai salon khusus wanita usia 16–50 tahun yang mengutamakan hasil rapi, ramah, dan harga bersahabat untuk perawatan Hair Care, Makeup, dan Nail Art.',
    walkin_policy:
      'Kami menerapkan sistem layanan Walk-In (datang langsung tanpa booking slot jam online) agar antrean tetap tertib dan adil. Cek keramaian salon via WhatsApp sebelum berangkat ya Kak!',
  },
  categories: [
    { id_category: 1, category_name: 'Hair Care', slug: 'hair-care', description: 'Potong rambut, blow variasi, creambath, hair mask, smoothing, hingga coloring.' },
    { id_category: 2, category_name: 'Makeup', slug: 'makeup', description: 'Rias wajah flawless/bold untuk wisuda, pesta, lamaran, dan anak lengkap dengan sanggul/hairdo.' },
    { id_category: 3, category_name: 'Nail Art', slug: 'nail-art', description: 'Perawatan manicure, pedicure, kutek gel polish, dan nail art custom estetik.' },
  ],
  services: [
    { id_service: 1, id_category: 1, category_name: 'Hair Care', service_name: 'Potong Rambut + Cuci + Vitamin', price: 35000, price_note: 'Per kunjungan', description: 'Potong rapi sesuai bentuk wajah + cuci + vitamin.', is_featured: true },
    { id_service: 2, id_category: 1, category_name: 'Hair Care', service_name: 'Creambath Tradisional / Buah', price: 65000, price_note: 'Termasuk pijat kepala', description: 'Nutrisi akar rambut dan pijatan relaksasi kepala.', is_featured: true },
    { id_service: 3, id_category: 1, category_name: 'Hair Care', service_name: 'Smoothing Rambut Lurus Natural', price: 250000, price_note: 'Mulai dari', description: 'Pelurusan rambut lembut, alami, dan berkilau.', is_featured: true },
    { id_service: 4, id_category: 2, category_name: 'Makeup', service_name: 'Makeup Flawless / Bold (Dewasa)', price: 150000, price_note: 'Tahan lama', description: 'Rias wajah profesional untuk pesta atau acara resmi.', is_featured: true },
    { id_service: 5, id_category: 2, category_name: 'Makeup', service_name: 'Makeup + Sanggul Modern / Tempel', price: 180000, price_note: 'Favorit Wisuda', description: 'Rias wajah lengkap dengan sanggul rapi dan elegan.', is_featured: true },
    { id_service: 6, id_category: 3, category_name: 'Nail Art', service_name: 'Kutek Gel Polish Polos', price: 85000, price_note: 'Awet 2–3 minggu', description: 'Pilihan warna pastel hingga bold yang mengilap.', is_featured: true },
    { id_service: 7, id_category: 3, category_name: 'Nail Art', service_name: 'Nail Art Custom (Cat Eye / Motif)', price: 130000, price_note: 'Mulai dari', description: 'Desain nail art estetik sesuai selera.', is_featured: true },
  ],
  promos: [
    {
      id_promo: 1,
      title: 'Kartu Kupon Loyalitas 5 Cap Kunjungan',
      description: 'Kumpulkan 5 cap pada Kartu Kupon fisik Tuty Salon, tukarkan dengan Diskon 50% perawatan atau GRATIS 1x Creambath!',
      coupon_rules: '1. Kartu berbentuk kartu fisik resmi di kasir salon.\n2. 1 kunjungan perawatan = 1 cap stempel.\n3. 5 cap = Diskon 50% atau Gratis Creambath.',
    },
  ],
  galleries: [
    { id_gallery: 1, id_category: 1, category_name: 'Hair Care', title: 'Smoothing Natural & Sehat', customer_name: 'Rina Wulandari', customer_testimonial: 'Hasil smoothing halus banget dan harganya ramah di kantong!', rating: 5 },
    { id_gallery: 2, id_category: 2, category_name: 'Makeup', title: 'Makeup Wisuda + Sanggul Modern', customer_name: 'Nadia Putri', customer_testimonial: 'Flawless seharian, sanggulnya rapi dan Ibu Tuty ramah banget.', rating: 5 },
    { id_gallery: 3, id_category: 3, category_name: 'Nail Art', title: 'Nail Art Soft Pink & Cat Eye', customer_name: 'Aulia Azzahra', customer_testimonial: 'Gel polish awet hampir 3 minggu, warna pastelnya cantik!', rating: 5 },
  ],
};

function formatRp(num) {
  return 'Rp ' + Number(num || 0).toLocaleString('id-ID');
}

export default function App() {
  const [data, setData] = useState(FALLBACK_DATA);
  const [backendConnected, setBackendConnected] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);

  // Filter states
  const [selectedPriceCat, setSelectedPriceCat] = useState('Semua');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGalleryCat, setSelectedGalleryCat] = useState('Semua');
  const [demoStamps, setDemoStamps] = useState(2);

  // Chatbot states
  const [chatOpen, setChatOpen] = useState(false);
  const [chatInput, setChatInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const [messages, setMessages] = useState([
    {
      sender: 'bot',
      text: 'Halo Kak! Selamat datang di Asisten Virtual Tuty Salon. Ada yang bisa dibantu soal harga Hair Care, Makeup, Nail Art, aturan Walk-In, atau Kartu Kupon 5 Cap?',
    },
  ]);

  useEffect(() => {
    fetchPublicData()
      .then((res) => {
        if (res && res.categories?.length) {
          setData(res);
          setBackendConnected(true);
        }
      })
      .catch(() => setBackendConnected(false));
  }, []);

  const profile = data.profile || FALLBACK_DATA.profile;
  const waBase = `https://wa.me/${profile.whatsapp_number || '6281288165666'}`;
  const waLink = (text) => `${waBase}?text=${encodeURIComponent(text)}`;

  const filteredServices = useMemo(() => {
    return (data.services || []).filter((s) => {
      const catOk = selectedPriceCat === 'Semua' || s.category_name === selectedPriceCat;
      const q = searchQuery.trim().toLowerCase();
      const qOk =
        !q ||
        s.service_name.toLowerCase().includes(q) ||
        (s.description || '').toLowerCase().includes(q) ||
        s.category_name.toLowerCase().includes(q);
      return catOk && qOk;
    });
  }, [data.services, selectedPriceCat, searchQuery]);

  const filteredGalleries = useMemo(() => {
    return (data.galleries || []).filter(
      (g) => selectedGalleryCat === 'Semua' || g.category_name === selectedGalleryCat
    );
  }, [data.galleries, selectedGalleryCat]);

  const couponPromo = data.promos?.[0] || FALLBACK_DATA.promos[0];

  async function handleSendChat(customText) {
    const q = (customText ?? chatInput).trim();
    if (!q || chatLoading) return;
    setMessages((prev) => [...prev, { sender: 'user', text: q }]);
    setChatInput('');
    setChatLoading(true);

    try {
      const res = await sendChatbotQuestion(q);
      setMessages((prev) => [
        ...prev,
        {
          sender: 'bot',
          text: res.answer,
          waUrl: res.whatsapp_url,
          isFallback: !res.matched,
        },
      ]);
    } catch {
      // Offline fallback jika backend belum dinyalakan
      setMessages((prev) => [
        ...prev,
        {
          sender: 'bot',
          text: 'Server Chatbot sedang offline. Kakak bisa langsung menghubungi Admin Tuty Salon via WhatsApp di bawah ini ya!',
          waUrl: waLink(`Halo Tuty Salon, saya ingin bertanya: ${q}`),
          isFallback: true,
        },
      ]);
    } finally {
      setChatLoading(false);
    }
  }

  const catIcon = (name) => {
    if (name === 'Hair Care') return <Scissors className="w-5 h-5 text-berry" />;
    if (name === 'Makeup') return <Sparkles className="w-5 h-5 text-berry" />;
    return <Heart className="w-5 h-5 text-berry" />;
  };

  return (
    <div className="min-h-screen bg-cream text-[#2D1B24]">
      {/* NAVBAR (Bersih tanpa tombol login admin sesuai arsitektur terpisah) */}
      <header className="sticky top-0 z-40 bg-cream/95 backdrop-blur border-b border-blush">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <a href="#beranda" className="flex items-center gap-3">
            <img
              src="/logo-tuty.png"
              alt="Tuty Hair & Beauty"
              className="w-10 h-10 object-contain rounded-full bg-white p-0.5 border border-blush"
            />
            <div>
              <p className="font-serif font-bold text-lg leading-none text-plum">{profile.salon_name}</p>
              <p className="text-[11px] text-[#7D5A68] tracking-wide mt-0.5">{profile.tagline}</p>
            </div>
          </a>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#5A3D49]">
            <a href="#beranda" className="hover:text-berry transition">Beranda</a>
            <a href="#layanan" className="hover:text-berry transition">Layanan</a>
            <a href="#harga" className="hover:text-berry transition">Daftar Harga</a>
            <a href="#kupon" className="hover:text-berry transition">Kupon 5 Cap</a>
            <a href="#galeri" className="hover:text-berry transition">Galeri</a>
            <a href="#kontak" className="hover:text-berry transition">Kontak</a>
          </nav>

          <div className="hidden md:flex items-center gap-3">
            <a
              href={waLink('Halo Tuty Salon, saya ingin menanyakan kondisi antrean walk-in hari ini.')}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 bg-berry hover:bg-[#990947] text-white text-xs font-semibold px-4 py-2.5 rounded-full shadow-sm transition"
            >
              <MessageCircle className="w-4 h-4" />
              Cek Antrean via WhatsApp
            </a>
          </div>

          <button
            onClick={() => setMobileMenu((v) => !v)}
            className="md:hidden p-2 rounded-lg text-plum hover:bg-blush/60"
            aria-label="Toggle Menu"
          >
            <Menu className="w-5 h-5" />
          </button>
        </div>

        {mobileMenu && (
          <div className="md:hidden bg-white border-t border-blush px-4 py-3 space-y-2 text-sm">
            {['beranda', 'layanan', 'harga', 'kupon', 'galeri', 'kontak'].map((id) => (
              <a
                key={id}
                href={`#${id}`}
                onClick={() => setMobileMenu(false)}
                className="block py-1.5 capitalize text-plum font-medium"
              >
                {id === 'kupon' ? 'Kupon 5 Cap' : id === 'harga' ? 'Daftar Harga' : id}
              </a>
            ))}
            <a
              href={waLink('Halo Tuty Salon, saya ingin cek antrean walk-in hari ini.')}
              target="_blank"
              rel="noreferrer"
              className="mt-2 w-full inline-flex justify-center items-center gap-2 bg-berry text-white text-xs font-semibold px-4 py-2.5 rounded-full"
            >
              <MessageCircle className="w-4 h-4" /> Cek Antrean via WhatsApp
            </a>
          </div>
        )}
      </header>

      {/* HERO SECTION */}
      <section id="beranda" className="max-w-6xl mx-auto px-4 sm:px-6 pt-10 pb-12">
        <div className="grid lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-5">
            <div className="inline-flex items-center gap-2 bg-blush text-berry text-xs font-semibold px-3.5 py-1.5 rounded-full">
              <Sparkles className="w-3.5 h-3.5" />
              Salon Khusus Wanita • Cileungsi Sejak 2014
            </div>

            <h1 className="font-serif text-4xl sm:text-5xl font-bold text-plum leading-tight">
              Cantik & Percaya Diri, Mulai dari Sini
            </h1>

            <p className="text-sm sm:text-base text-[#5E4450] leading-relaxed max-w-xl">
              {profile.about_us}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <a
                href={waLink('Halo Tuty Salon, saya ingin tanya kondisi keramaian salon hari ini.')}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 bg-berry hover:bg-[#990947] text-white text-sm font-semibold px-6 py-3 rounded-full shadow transition"
              >
                <MessageCircle className="w-4 h-4" />
                Hubungi via WhatsApp
              </a>
              <a
                href="#harga"
                className="inline-flex items-center gap-2 bg-white hover:bg-blush/50 text-plum border border-[#DEC5D0] text-sm font-semibold px-6 py-3 rounded-full transition"
              >
                Lihat Daftar Harga
              </a>
            </div>

            <div className="grid grid-cols-3 gap-4 pt-4 border-t border-blush max-w-md">
              <div>
                <p className="font-serif text-2xl font-bold text-berry">10+</p>
                <p className="text-xs text-[#6E5360]">Tahun Melayani</p>
              </div>
              <div>
                <p className="font-serif text-2xl font-bold text-berry">3</p>
                <p className="text-xs text-[#6E5360]">Kategori Resmi</p>
              </div>
              <div>
                <p className="font-serif text-2xl font-bold text-berry">5 Cap</p>
                <p className="text-xs text-[#6E5360]">Kupon Loyalitas</p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="relative rounded-3xl bg-gradient-to-br from-[#FBE8EF] via-[#FDF3F6] to-[#F6E2EA] border border-blush p-8 flex flex-col items-center justify-center shadow-sm">
              <img
                src="/logo-tuty.png"
                alt="Logo Tuty Hair & Beauty"
                className="w-60 h-60 object-contain drop-shadow-sm"
              />
              <div className="mt-5 w-full bg-white/90 backdrop-blur rounded-2xl p-4 border border-blush flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-blush flex items-center justify-center shrink-0">
                  <CheckCircle2 className="w-5 h-5 text-berry" />
                </div>
                <div>
                  <p className="text-xs font-bold text-plum">Kebijakan Walk-In (Datang Langsung)</p>
                  <p className="text-[11px] text-[#6E5360]">Tanpa booking slot online — antrean lebih adil & tertib.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* INFO STRIP (ALAMAT, JAM BUKA, WALK-IN) */}
      <section className="bg-blush/55 border-y border-blush py-6">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 grid md:grid-cols-3 gap-4">
          <div className="bg-white rounded-2xl p-4 border border-blush flex items-start gap-3">
            <MapPin className="w-5 h-5 text-berry shrink-0 mt-0.5" />
            <div>
              <p className="text-xs font-bold text-plum uppercase tracking-wider">Lokasi Salon</p>
              <p className="text-xs text-[#5E4450] mt-1">Griya Alam Sentosa Blok X 25 No. 100, Cileungsi, Bogor</p>
            </div>
          </div>
          <div className="bg-white rounded-2xl p-4 border border-blush flex items-start gap-3">
            <Clock className="w-5 h-5 text-berry shrink-0 mt-0.5" />
            <div>
              <p className="text-xs font-bold text-plum uppercase tracking-wider">Jam Operasional</p>
              <p className="text-xs text-[#5E4450] mt-1">{profile.opening_hours}</p>
            </div>
          </div>
          <div className="bg-white rounded-2xl p-4 border border-blush flex items-start gap-3">
            <PhoneCall className="w-5 h-5 text-berry shrink-0 mt-0.5" />
            <div>
              <p className="text-xs font-bold text-plum uppercase tracking-wider">WhatsApp Resmi</p>
              <p className="text-xs text-[#5E4450] mt-1">0812-8816-5666 • {profile.instagram_handle}</p>
            </div>
          </div>
        </div>
      </section>

      {/* LAYANAN KAMI (3 KATEGORI RESMI) */}
      <section id="layanan" className="max-w-6xl mx-auto px-4 sm:px-6 py-16">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <p className="text-xs font-bold tracking-widest uppercase text-berry">3 Kategori Resmi</p>
          <h2 className="font-serif text-3xl font-bold text-plum mt-1">Layanan Kami</h2>
          <p className="text-sm text-[#6E5360] mt-2">
            Perawatan rambut, rias wajah, dan seni kuku khusus wanita usia 16–50 tahun dengan pelayanan ramah & harga terjangkau.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {(data.categories || []).map((cat) => {
            const count = (data.services || []).filter((s) => s.id_category === cat.id_category).length;
            return (
              <div
                key={cat.id_category}
                className="bg-white rounded-3xl p-6 border border-blush hover:shadow-md transition flex flex-col justify-between"
              >
                <div>
                  <div className="w-12 h-12 rounded-2xl bg-blush flex items-center justify-center mb-4">
                    {catIcon(cat.category_name)}
                  </div>
                  <h3 className="font-serif text-xl font-bold text-plum">{cat.category_name}</h3>
                  <p className="text-sm text-[#6E5360] mt-2 leading-relaxed">{cat.description}</p>
                </div>
                <div className="mt-6 pt-4 border-t border-blush/70 flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#7D5A68]">{count} pilihan layanan</span>
                  <a
                    href="#harga"
                    onClick={() => setSelectedPriceCat(cat.category_name)}
                    className="text-xs font-bold text-berry hover:underline"
                  >
                    Lihat Harga →
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* DAFTAR HARGA (FILTER 3 KATEGORI + PENCARIAN + KARTU HIGHLIGHT PLUM) */}
      <section id="harga" className="bg-white border-y border-blush py-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-xs font-bold tracking-widest uppercase text-berry">Transparan & Terjangkau</p>
              <h2 className="font-serif text-3xl font-bold text-plum mt-1">Daftar Harga Layanan</h2>
            </div>

            <div className="relative w-full md:w-72">
              <Search className="w-4 h-4 text-[#8E6A79] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari layanan (mis. smoothing, makeup)..."
                className="w-full pl-10 pr-4 py-2.5 text-xs bg-cream border border-blush rounded-full focus:outline-none focus:border-berry"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-2 mb-6">
            {['Semua', ...(data.categories || []).map((c) => c.category_name)].map((catName) => (
              <button
                key={catName}
                onClick={() => setSelectedPriceCat(catName)}
                className={`px-4 py-2 rounded-full text-xs font-semibold transition ${
                  selectedPriceCat === catName
                    ? 'bg-plum text-white shadow-sm'
                    : 'bg-cream text-plum border border-blush hover:bg-blush/60'
                }`}
              >
                {catName}
              </button>
            ))}
          </div>

          <div className="grid lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-8 bg-cream rounded-3xl border border-blush p-5 sm:p-6">
              {filteredServices.length === 0 ? (
                <div className="text-center py-10">
                  <p className="text-sm text-[#6E5360]">Layanan "{searchQuery}" tidak ditemukan di daftar saat ini.</p>
                  <a
                    href={waLink(`Halo Tuty Salon, apakah tersedia layanan "${searchQuery}"?`)}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-3 inline-flex items-center gap-2 text-xs font-semibold text-berry hover:underline"
                  >
                    Tanyakan langsung ke Admin via WhatsApp →
                  </a>
                </div>
              ) : (
                <div className="divide-y divide-blush">
                  {filteredServices.map((srv) => (
                    <div key={srv.id_service} className="py-3.5 flex items-start justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="text-sm font-bold text-plum">{srv.service_name}</h3>
                          <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-blush text-berry">
                            {srv.category_name}
                          </span>
                        </div>
                        {srv.description && (
                          <p className="text-xs text-[#6E5360] mt-1">{srv.description}</p>
                        )}
                      </div>
                      <div className="text-right shrink-0">
                        <p className="text-sm font-bold text-berry">{formatRp(srv.price)}</p>
                        {srv.price_note && (
                          <p className="text-[10px] text-[#8E6A79]">{srv.price_note}</p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Highlight Card Deep Plum (sesuai mockup) */}
            <div className="lg:col-span-4 bg-plum text-white rounded-3xl p-6 shadow-md space-y-5">
              <div>
                <span className="text-[11px] uppercase tracking-widest text-[#F5BDD4] font-semibold">
                  Favorit Pelanggan
                </span>
                <h3 className="font-serif text-2xl font-bold mt-1">Tampil Memukau di Hari Spesial</h3>
                <p className="text-xs text-[#EBD6DF] mt-2 leading-relaxed">
                  Tersedia paket Makeup Flawless, Sanggul Modern, Smoothing Natural, hingga Nail Art Custom dengan harga bersahabat.
                </p>
              </div>
              <div className="space-y-2.5 text-xs border-t border-white/15 pt-4">
                <div className="flex justify-between">
                  <span className="text-[#EBD6DF]">Makeup + Sanggul Modern</span>
                  <span className="font-bold">Rp 180.000</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#EBD6DF]">Smoothing Natural</span>
                  <span className="font-bold">Rp 250.000</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#EBD6DF]">Nail Art Custom</span>
                  <span className="font-bold">Rp 130.000</span>
                </div>
              </div>
              <a
                href={waLink('Halo Tuty Salon, saya ingin tanya kondisi antrean untuk perawatan hari ini.')}
                target="_blank"
                rel="noreferrer"
                className="w-full inline-flex justify-center items-center gap-2 bg-berry hover:bg-[#d11567] text-white text-xs font-semibold py-3 rounded-full transition"
              >
                <MessageCircle className="w-4 h-4" />
                Tanya Keramaian via WhatsApp
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* KARTU KUPON LOYALITAS 5 CAP (DEEP PLUM BANNER SESUAI MOCKUP) */}
      <section id="kupon" className="bg-plum text-white py-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 grid lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-6 space-y-4">
            <div className="inline-flex items-center gap-2 bg-white/10 text-[#F8C8DC] text-xs font-semibold px-3.5 py-1.5 rounded-full">
              <Gift className="w-3.5 h-3.5" /> Program Loyalitas Pelanggan
            </div>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold leading-tight">
              Kumpulkan 5 Cap, Dapat Treatment Gratis!
            </h2>
            <p className="text-sm text-[#EAD2DC] leading-relaxed">{couponPromo.description}</p>
            <div className="bg-white/10 rounded-2xl p-4 text-xs text-[#F4E2EA] whitespace-pre-line leading-relaxed">
              {couponPromo.coupon_rules}
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="bg-white text-plum rounded-3xl p-6 sm:p-7 shadow-xl">
              <div className="flex items-center justify-between mb-5">
                <div>
                  <p className="font-serif font-bold text-lg text-plum">Kartu Kupon Tuty Salon</p>
                  <p className="text-xs text-[#7D5A68]">Simulasi 5 Cap Kunjungan (Kartu Fisik di Kasir)</p>
                </div>
                <span className="text-xs font-bold bg-blush text-berry px-3 py-1 rounded-full">
                  {demoStamps} / 5 Cap
                </span>
              </div>

              <div className="grid grid-cols-5 gap-3">
                {[1, 2, 3, 4, 5].map((num) => {
                  const active = num <= demoStamps;
                  return (
                    <button
                      key={num}
                      type="button"
                      onClick={() => setDemoStamps(num)}
                      className={`aspect-square rounded-2xl flex flex-col items-center justify-center border-2 transition ${
                        active
                          ? 'bg-berry border-berry text-white shadow-sm'
                          : 'bg-cream border-dashed border-[#DFC2CE] text-[#9E7A89] hover:border-berry'
                      }`}
                    >
                      <span className="text-lg font-bold">{num === 5 ? '🎁' : num}</span>
                      <span className="text-[10px] font-semibold mt-0.5">{num === 5 ? 'Reward' : `Cap ${num}`}</span>
                    </button>
                  );
                })}
              </div>

              <p className="text-[11px] text-[#7D5A68] mt-4 text-center">
                {demoStamps === 5
                  ? 'Selamat! Dengan 5 cap di kartu fisik, Kakak berhak klaim Diskon 50% atau GRATIS Creambath di kasir salon.'
                  : 'Klik angka cap di atas untuk simulasi. Kartu kupon resmi diberikan & dicap langsung di kasir Tuty Salon.'}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* GALERI HASIL STYLING & TESTIMONI */}
      <section id="galeri" className="max-w-6xl mx-auto px-4 sm:px-6 py-16">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-bold tracking-widest uppercase text-berry">Portofolio & Ulasan</p>
            <h2 className="font-serif text-3xl font-bold text-plum mt-1">Galeri Hasil Styling & Testimoni</h2>
          </div>

          <div className="flex flex-wrap gap-2">
            {['Semua', ...(data.categories || []).map((c) => c.category_name)].map((catName) => (
              <button
                key={catName}
                onClick={() => setSelectedGalleryCat(catName)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition ${
                  selectedGalleryCat === catName
                    ? 'bg-plum text-white'
                    : 'bg-white text-plum border border-blush hover:bg-blush/50'
                }`}
              >
                {catName}
              </button>
            ))}
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {filteredGalleries.map((item) => (
            <div key={item.id_gallery} className="bg-white rounded-3xl border border-blush overflow-hidden shadow-sm flex flex-col">
              <div className="h-48 bg-gradient-to-br from-[#FBE8EF] to-[#F4DCE6] relative flex items-center justify-center">
                {item.image_url ? (
                  <img
                    src={item.image_url.startsWith('http') ? item.image_url : `${ASSET_BASE}${item.image_url}`}
                    alt={item.title}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="text-center px-6">
                    <Sparkles className="w-8 h-8 text-berry/60 mx-auto mb-2" />
                    <p className="text-xs font-semibold text-plum/80">{item.title}</p>
                    <p className="text-[10px] text-[#7D5A68] mt-0.5">Unggah foto asli lewat Portal CMS Admin</p>
                  </div>
                )}
                <span className="absolute top-3 left-3 bg-plum text-white text-[10px] font-semibold px-2.5 py-1 rounded-full">
                  {item.category_name}
                </span>
              </div>
              <div className="p-5 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex gap-0.5 text-amber-400 mb-2">
                    {Array.from({ length: item.rating || 5 }).map((_, i) => (
                      <Star key={i} className="w-3.5 h-3.5 fill-amber-400" />
                    ))}
                  </div>
                  <h3 className="font-serif font-bold text-base text-plum">{item.title}</h3>
                  <p className="text-xs text-[#5E4450] italic mt-2 leading-relaxed">"{item.customer_testimonial}"</p>
                </div>
                <p className="text-xs font-bold text-berry mt-4 pt-3 border-t border-blush/60">
                  — {item.customer_name}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* KONTAK, GOOGLE MAPS & KEBIJAKAN WALK-IN */}
      <section id="kontak" className="bg-white border-t border-blush py-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 grid lg:grid-cols-12 gap-8 items-stretch">
          <div className="lg:col-span-6 rounded-3xl overflow-hidden border border-blush min-h-[300px] bg-cream">
            <iframe
              title="Lokasi Tuty Salon Cileungsi"
              src={profile.google_maps_embed}
              className="w-full h-full min-h-[300px] border-0"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>

          <div className="lg:col-span-6 bg-blush/45 border border-blush rounded-3xl p-6 sm:p-8 flex flex-col justify-between">
            <div className="space-y-4">
              <p className="text-xs font-bold uppercase tracking-widest text-berry">Kunjungi Kami Langsung</p>
              <h2 className="font-serif text-3xl font-bold text-plum">Walk-In & Konfirmasi WhatsApp</h2>
              <p className="text-sm text-[#5E4450] leading-relaxed">{profile.walkin_policy}</p>

              <ul className="space-y-2.5 text-xs text-plum pt-2">
                <li className="flex items-start gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-berry text-white flex items-center justify-center text-[10px] font-bold shrink-0">1</span>
                  <span>Datang langsung (Walk-In) sesuai jam operasional: <strong>{profile.opening_hours}</strong>.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-berry text-white flex items-center justify-center text-[10px] font-bold shrink-0">2</span>
                  <span>Ingin tahu kondisi keramaian salon saat ini? Klik tombol WhatsApp untuk cek antrean.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-berry text-white flex items-center justify-center text-[10px] font-bold shrink-0">3</span>
                  <span>Pembayaran dilakukan langsung di kasir salon (tanpa DP atau pembayaran online).</span>
                </li>
              </ul>
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href={waLink('Halo Tuty Salon, saya berencana datang hari ini. Apakah antrean sedang ramai?')}
                target="_blank"
                rel="noreferrer"
                className="flex-1 inline-flex justify-center items-center gap-2 bg-berry hover:bg-[#990947] text-white text-xs font-semibold px-5 py-3 rounded-full shadow-sm transition"
              >
                <MessageCircle className="w-4 h-4" /> Chat WhatsApp Sekarang
              </a>
              <a
                href={profile.google_maps_url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex justify-center items-center gap-2 bg-white text-plum border border-[#DEC5D0] text-xs font-semibold px-5 py-3 rounded-full hover:bg-cream transition"
              >
                <MapPin className="w-4 h-4 text-berry" /> Buka Google Maps
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-plum text-white py-8">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
          <div className="flex items-center gap-3">
            <img src="/logo-tuty.png" alt="Tuty Salon" className="w-9 h-9 rounded-full bg-white p-0.5 object-contain" />
            <div>
              <p className="font-serif font-bold text-sm">{profile.salon_name} — Hair & Beauty</p>
              <p className="text-[#E5CBD7]">Perum Griya Alam Sentosa Blok X 25 No. 100, Cileungsi</p>
            </div>
          </div>
          <div className="text-center sm:text-right text-[#E5CBD7]">
            <p>© 2026 Tuty Salon • Dikembangkan oleh Kelompok 2 (Universitas Gunadarma)</p>
            <p className="text-[10px] mt-0.5 opacity-75">
              Status API: {backendConnected ? 'Terhubung ke PostgreSQL (Port 5000)' : 'Mode Fallback Lokal'}
            </p>
          </div>
        </div>
      </footer>

      {/* FLOATING CHATBOT 24/7 WIDGET */}
      <div className="fixed bottom-5 right-5 z-50">
        {chatOpen ? (
          <div className="w-[340px] sm:w-[370px] bg-white rounded-3xl shadow-2xl border border-blush overflow-hidden flex flex-col max-h-[520px]">
            <div className="bg-plum text-white px-5 py-4 flex items-center justify-between">
              <div>
                <p className="font-serif font-bold text-base">Asisten Virtual Tuty Salon</p>
                <p className="text-[11px] text-[#F5BDD4]">Otomatis berbasis Database • Fallback WhatsApp</p>
              </div>
              <button onClick={() => setChatOpen(false)} className="p-1.5 rounded-full hover:bg-white/10">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 space-y-3 overflow-y-auto flex-1 bg-cream/60 text-xs">
              {messages.map((m, i) => (
                <div key={i} className={`flex flex-col ${m.sender === 'user' ? 'items-end' : 'items-start'}`}>
                  <div
                    className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 whitespace-pre-line leading-relaxed ${
                      m.sender === 'user'
                        ? 'bg-berry text-white rounded-br-sm'
                        : 'bg-white border border-blush text-plum rounded-bl-sm'
                    }`}
                  >
                    {m.text}
                  </div>
                  {m.waUrl && (
                    <a
                      href={m.waUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-1.5 inline-flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-semibold px-3 py-1.5 rounded-full"
                    >
                      <MessageCircle className="w-3.5 h-3.5" /> Hubungi Admin via WhatsApp
                    </a>
                  )}
                </div>
              ))}
              {chatLoading && <p className="text-[11px] text-[#7D5A68] italic">Sedang mencari jawaban...</p>}
            </div>

            <div className="px-3 py-2 bg-white border-t border-blush flex flex-wrap gap-1.5">
              {['Harga Makeup', 'Aturan Kupon 5 Cap', 'Bisa Booking?', 'Alamat & Jam Buka'].map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => handleSendChat(chip)}
                  className="text-[10px] font-semibold px-2.5 py-1 rounded-full bg-blush/70 text-plum hover:bg-blush"
                >
                  {chip}
                </button>
              ))}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendChat();
              }}
              className="p-3 bg-white border-t border-blush flex items-center gap-2"
            >
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder="Ketik pertanyaan Kakak..."
                className="flex-1 text-xs bg-cream border border-blush rounded-full px-4 py-2 focus:outline-none focus:border-berry"
              />
              <button
                type="submit"
                className="w-9 h-9 rounded-full bg-berry hover:bg-[#990947] text-white flex items-center justify-center shrink-0"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        ) : (
          <button
            onClick={() => setChatOpen(true)}
            className="inline-flex items-center gap-2.5 bg-berry hover:bg-[#990947] text-white text-xs font-bold px-5 py-3.5 rounded-full shadow-xl transition"
          >
            <MessageCircle className="w-5 h-5" />
            Tanya Asisten Tuty Salon
          </button>
        )}
      </div>
    </div>
  );
}
