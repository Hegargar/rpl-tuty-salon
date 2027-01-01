import React, { useEffect, useState } from 'react';
import {
  Scissors,
  Image as ImageIcon,
  Gift,
  MessageSquare,
  Store,
  Users,
  LogOut,
  Plus,
  Trash2,
  ShieldCheck,
  Lock,
} from 'lucide-react';
import { ASSET_BASE, apiRequest } from './services/api';

function formatRp(num) {
  return 'Rp ' + Number(num || 0).toLocaleString('id-ID');
}

export default function App() {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('tuty_cms_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [email, setEmail] = useState('owner@tutysalon.com');
  const [password, setPassword] = useState('owner123');
  const [loginError, setLoginError] = useState('');
  const [activeTab, setActiveTab] = useState('services');
  const [notice, setNotice] = useState('');

  const [dashboard, setDashboard] = useState({
    profile: null,
    categories: [],
    services: [],
    promos: [],
    galleries: [],
    chatbot_kb: [],
  });
  const [users, setUsers] = useState([]);

  // Forms
  const [srvForm, setSrvForm] = useState({ id_category: '1', service_name: '', price: '', price_note: '', description: '' });
  const [galForm, setGalForm] = useState({ id_category: '1', title: '', customer_name: '', customer_testimonial: '', rating: '5', file: null });
  const [promoForm, setPromoForm] = useState({ title: '', description: '', coupon_rules: '', valid_until: '2026-12-31' });
  const [kbForm, setKbForm] = useState({ intent_topic: '', keywords: '', response_answer: '' });
  const [staffForm, setStaffForm] = useState({ name: '', email: '', password: '', role: 'staff' });
  const [profileForm, setProfileForm] = useState({ salon_name: '', opening_hours: '', whatsapp_number: '', address: '', walkin_policy: '' });

  function flash(msg) {
    setNotice(msg);
    setTimeout(() => setNotice(''), 3500);
  }

  async function loadAll(currentUser) {
    try {
      const data = await apiRequest('/admin/dashboard');
      setDashboard(data);
      if (data.profile) {
        setProfileForm({
          salon_name: data.profile.salon_name || '',
          opening_hours: data.profile.opening_hours || '',
          whatsapp_number: data.profile.whatsapp_number || '',
          address: data.profile.address || '',
          walkin_policy: data.profile.walkin_policy || '',
        });
      }
      if ((currentUser || user)?.role === 'owner') {
        const list = await apiRequest('/admin/users');
        setUsers(list);
      }
    } catch (err) {
      flash(err.message);
    }
  }

  useEffect(() => {
    if (user) loadAll(user);
  }, [user]);

  async function handleLogin(e) {
    e.preventDefault();
    setLoginError('');
    try {
      const res = await apiRequest('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      localStorage.setItem('tuty_cms_token', res.token);
      localStorage.setItem('tuty_cms_user', JSON.stringify(res.user));
      setUser(res.user);
      setActiveTab('services');
    } catch (err) {
      setLoginError(err.message);
    }
  }

  function handleLogout() {
    localStorage.removeItem('tuty_cms_token');
    localStorage.removeItem('tuty_cms_user');
    setUser(null);
    setUsers([]);
  }

  async function handleAddService(e) {
    e.preventDefault();
    await apiRequest('/admin/services', {
      method: 'POST',
      body: JSON.stringify({ ...srvForm, id_category: Number(srvForm.id_category), price: Number(srvForm.price) }),
    });
    setSrvForm({ id_category: '1', service_name: '', price: '', price_note: '', description: '' });
    flash('Layanan berhasil ditambahkan & langsung tampil di Website Publik!');
    loadAll();
  }

  async function handleDeleteService(id) {
    await apiRequest(`/admin/services/${id}`, { method: 'DELETE' });
    flash('Layanan dihapus.');
    loadAll();
  }

  async function handleAddGallery(e) {
    e.preventDefault();
    const fd = new FormData();
    fd.append('id_category', galForm.id_category);
    fd.append('title', galForm.title);
    fd.append('customer_name', galForm.customer_name);
    fd.append('customer_testimonial', galForm.customer_testimonial);
    fd.append('rating', galForm.rating);
    if (galForm.file) fd.append('image', galForm.file);

    await apiRequest('/admin/galleries', { method: 'POST', body: fd });
    setGalForm({ id_category: '1', title: '', customer_name: '', customer_testimonial: '', rating: '5', file: null });
    flash('Foto galeri & testimoni berhasil diunggah!');
    loadAll();
  }

  async function handleDeleteGallery(id) {
    await apiRequest(`/admin/galleries/${id}`, { method: 'DELETE' });
    flash('Item galeri dihapus.');
    loadAll();
  }

  async function handleAddPromo(e) {
    e.preventDefault();
    await apiRequest('/admin/promos', { method: 'POST', body: JSON.stringify(promoForm) });
    setPromoForm({ title: '', description: '', coupon_rules: '', valid_until: '2026-12-31' });
    flash('Promo / aturan kupon berhasil ditambahkan!');
    loadAll();
  }

  async function handleDeletePromo(id) {
    await apiRequest(`/admin/promos/${id}`, { method: 'DELETE' });
    flash('Promo dihapus.');
    loadAll();
  }

  async function handleAddKb(e) {
    e.preventDefault();
    await apiRequest('/admin/chatbot-kb', { method: 'POST', body: JSON.stringify(kbForm) });
    setKbForm({ intent_topic: '', keywords: '', response_answer: '' });
    flash('Knowledge Base Chatbot diperbarui!');
    loadAll();
  }

  async function handleDeleteKb(id) {
    await apiRequest(`/admin/chatbot-kb/${id}`, { method: 'DELETE' });
    flash('FAQ Chatbot dihapus.');
    loadAll();
  }

  async function handleSaveProfile(e) {
    e.preventDefault();
    await apiRequest('/admin/profile', { method: 'PUT', body: JSON.stringify(profileForm) });
    flash('Profil & kebijakan Walk-In salon berhasil diperbarui!');
    loadAll();
  }

  async function handleAddStaff(e) {
    e.preventDefault();
    await apiRequest('/admin/users', { method: 'POST', body: JSON.stringify(staffForm) });
    setStaffForm({ name: '', email: '', password: '', role: 'staff' });
    flash('Akun staf baru berhasil dibuat!');
    loadAll();
  }

  async function handleToggleUser(id) {
    await apiRequest(`/admin/users/${id}/toggle`, { method: 'PATCH' });
    flash('Status aktif akun diperbarui.');
    loadAll();
  }

  // ==================== LOGIN SCREEN ====================
  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-plum via-[#5E1A3C] to-[#340C21] flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl p-8 border border-blush">
          <div className="text-center mb-6">
            <img src="/logo-tuty.png" alt="Tuty Salon" className="w-20 h-20 object-contain mx-auto mb-3" />
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider bg-blush text-berry px-3 py-1 rounded-full">
              <Lock className="w-3 h-3" /> Portal CMS Terpisah (Port 5174)
            </span>
            <h1 className="font-serif text-2xl font-bold text-plum mt-3">Login Admin Tuty Salon</h1>
            <p className="text-xs text-[#6E5360] mt-1">Masuk sebagai Owner (Super Admin) atau Admin Staf</p>
          </div>

          {loginError && (
            <div className="mb-4 text-xs bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-2.5">
              {loginError}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-plum mb-1">Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-2.5 text-sm bg-cream border border-blush rounded-xl focus:outline-none focus:border-berry"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-plum mb-1">Kata Sandi</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-2.5 text-sm bg-cream border border-blush rounded-xl focus:outline-none focus:border-berry"
              />
            </div>
            <button
              type="submit"
              className="w-full bg-berry hover:bg-[#990947] text-white text-sm font-semibold py-3 rounded-xl shadow transition"
            >
              Masuk ke Dashboard CMS
            </button>
          </form>

          <div className="mt-6 pt-4 border-t border-blush text-[11px] text-[#6E5360] space-y-1">
            <p className="font-bold text-plum">Akun Default Pengujian (RBAC):</p>
            <p>• Owner: <code className="bg-cream px-1.5 py-0.5 rounded">owner@tutysalon.com</code> / <code className="bg-cream px-1.5 py-0.5 rounded">owner123</code></p>
            <p>• Staf : <code className="bg-cream px-1.5 py-0.5 rounded">staf@tutysalon.com</code> / <code className="bg-cream px-1.5 py-0.5 rounded">staf123</code></p>
          </div>
        </div>
      </div>
    );
  }

  const navItems = [
    { id: 'services', label: 'Layanan & Harga (3 Kat.)', icon: Scissors },
    { id: 'galleries', label: 'Galeri & Testimoni', icon: ImageIcon },
    { id: 'promos', label: 'Promo & Kupon 5 Cap', icon: Gift },
    { id: 'chatbot', label: 'FAQ Chatbot 24/7', icon: MessageSquare },
    { id: 'profile', label: 'Profil & Walk-In', icon: Store },
    ...(user.role === 'owner' ? [{ id: 'users', label: 'Akun Staf (Owner)', icon: Users }] : []),
  ];

  return (
    <div className="min-h-screen flex bg-cream">
      {/* SIDEBAR */}
      <aside className="w-64 bg-plum text-white flex flex-col justify-between p-5 shrink-0">
        <div>
          <div className="flex items-center gap-3 pb-5 border-b border-white/15">
            <img src="/logo-tuty.png" alt="Tuty Salon" className="w-10 h-10 rounded-full bg-white p-0.5 object-contain" />
            <div>
              <p className="font-serif font-bold text-base leading-none">CMS Tuty Salon</p>
              <span className="inline-flex items-center gap-1 text-[10px] mt-1 px-2 py-0.5 rounded-full bg-berry text-white font-semibold uppercase">
                <ShieldCheck className="w-3 h-3" /> {user.role === 'owner' ? 'Owner / Super Admin' : 'Admin Staf'}
              </span>
            </div>
          </div>

          <nav className="mt-5 space-y-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition ${
                    activeTab === item.id ? 'bg-berry text-white' : 'text-[#EBD6DF] hover:bg-white/10'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="pt-4 border-t border-white/15 space-y-3">
          <div className="text-xs">
            <p className="font-bold">{user.name}</p>
            <p className="text-[11px] text-[#E5CBD7] truncate">{user.email}</p>
          </div>
          <button
            onClick={handleLogout}
            className="w-full inline-flex items-center justify-center gap-2 bg-white/10 hover:bg-white/20 text-xs font-semibold py-2.5 rounded-xl transition"
          >
            <LogOut className="w-4 h-4" /> Keluar (Logout)
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="flex-1 p-6 sm:p-8 overflow-y-auto">
        {notice && (
          <div className="mb-5 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold px-4 py-3 rounded-xl">
            {notice}
          </div>
        )}

        {/* TAB 1: LAYANAN & HARGA */}
        {activeTab === 'services' && (
          <div className="space-y-6">
            <h2 className="font-serif text-2xl font-bold text-plum">Kelola Layanan & Harga (3 Kategori Resmi)</h2>
            <form onSubmit={handleAddService} className="bg-white p-5 rounded-2xl border border-blush grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <select
                value={srvForm.id_category}
                onChange={(e) => setSrvForm({ ...srvForm, id_category: e.target.value })}
                className="text-xs bg-cream border border-blush rounded-xl px-3 py-2.5"
              >
                {dashboard.categories.map((c) => (
                  <option key={c.id_category} value={c.id_category}>{c.category_name}</option>
                ))}
              </select>
              <input
                required
                placeholder="Nama Layanan (mis. Smoothing)"
                value={srvForm.service_name}
                onChange={(e) => setSrvForm({ ...srvForm, service_name: e.target.value })}
                className="text-xs bg-cream border border-blush rounded-xl px-3 py-2.5"
              />
              <input
                required
                type="number"
                placeholder="Harga (Rp)"
                value={srvForm.price}
                onChange={(e) => setSrvForm({ ...srvForm, price: e.target.value })}
                className="text-xs bg-cream border border-blush rounded-xl px-3 py-2.5"
              />
              <input
                placeholder="Catatan Harga (opsional)"
                value={srvForm.price_note}
                onChange={(e) => setSrvForm({ ...srvForm, price_note: e.target.value })}
                className="text-xs bg-cream border border-blush rounded-xl px-3 py-2.5"
              />
              <input
                placeholder="Deskripsi singkat perawatan..."
                value={srvForm.description}
                onChange={(e) => setSrvForm({ ...srvForm, description: e.target.value })}
                className="sm:col-span-2 lg:col-span-3 text-xs bg-cream border border-blush rounded-xl px-3 py-2.5"
              />
              <button className="inline-flex items-center justify-center gap-1.5 bg-berry text-white text-xs font-semibold rounded-xl py-2.5 hover:bg-[#990947]">
                <Plus className="w-4 h-4" /> Tambah Layanan
              </button>
            </form>

            <div className="bg-white rounded-2xl border border-blush overflow-hidden">
              <table className="w-full text-left text-xs">
                <thead className="bg-blush/60 text-plum">
                  <tr>
                    <th className="p-3.5">Layanan</th>
                    <th className="p-3.5">Kategori</th>
                    <th className="p-3.5">Harga</th>
                    <th className="p-3.5 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-blush">
                  {dashboard.services.map((s) => (
                    <tr key={s.id_service}>
                      <td className="p-3.5 font-semibold text-plum">{s.service_name}</td>
                      <td className="p-3.5">{s.category_name}</td>
                      <td className="p-3.5 font-bold text-berry">{formatRp(s.price)}</td>
                      <td className="p-3.5 text-right">
                        <button onClick={() => handleDeleteService(s.id_service)} className="text-red-600 hover:text-red-800 p-1">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 2: GALERI & TESTIMONI */}
        {activeTab === 'galleries' && (
          <div className="space-y-6">
            <h2 className="font-serif text-2xl font-bold text-plum">Kelola Galeri Styling & Testimoni (Upload Multer)</h2>
            <form onSubmit={handleAddGallery} className="bg-white p-5 rounded-2xl border border-blush grid sm:grid-cols-2 gap-3">
              <select
                value={galForm.id_category}
                onChange={(e) => setGalForm({ ...galForm, id_category: e.target.value })}
                className="text-xs bg-cream border border-blush rounded-xl px-3 py-2.5"
              >
                {dashboard.categories.map((c) => (
                  <option key={c.id_category} value={c.id_category}>{c.category_name}</option>
                ))}
              </select>
              <input
                required
                placeholder="Judul Hasil Styling"
                value={galForm.title}
                onChange={(e) => setGalForm({ ...galForm, title: e.target.value })}
                className="text-xs bg-cream border border-blush rounded-xl px-3 py-2.5"
              />
              <input
                required
                placeholder="Nama Pelanggan"
                value={galForm.customer_name}
                onChange={(e) => setGalForm({ ...galForm, customer_name: e.target.value })}
                className="text-xs bg-cream border border-blush rounded-xl px-3 py-2.5"
              />
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setGalForm({ ...galForm, file: e.target.files?.[0] || null })}
                className="text-xs bg-cream border border-blush rounded-xl px-3 py-2"
              />
              <textarea
                required
                rows={2}
                placeholder="Kutipan testimoni pelanggan..."
                value={galForm.customer_testimonial}
                onChange={(e) => setGalForm({ ...galForm, customer_testimonial: e.target.value })}
                className="sm:col-span-2 text-xs bg-cream border border-blush rounded-xl px-3 py-2.5"
              />
              <button className="sm:col-span-2 bg-berry text-white text-xs font-semibold py-2.5 rounded-xl hover:bg-[#990947]">
                Unggah Foto & Simpan Testimoni
              </button>
            </form>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {dashboard.galleries.map((g) => (
                <div key={g.id_gallery} className="bg-white rounded-2xl border border-blush p-4 flex flex-col justify-between">
                  <div>
                    {g.image_url && (
                      <img
                        src={`${ASSET_BASE}${g.image_url}`}
                        alt={g.title}
                        className="w-full h-36 object-cover rounded-xl mb-3"
                      />
                    )}
                    <span className="text-[10px] font-bold bg-blush text-berry px-2 py-0.5 rounded-full">{g.category_name}</span>
                    <p className="font-bold text-sm text-plum mt-1.5">{g.title}</p>
                    <p className="text-xs text-[#5E4450] italic mt-1">"{g.customer_testimonial}"</p>
                  </div>
                  <div className="mt-3 pt-2 border-t border-blush flex items-center justify-between text-xs">
                    <span className="font-semibold text-berry">{g.customer_name}</span>
                    <button onClick={() => handleDeleteGallery(g.id_gallery)} className="text-red-600 p-1">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 3: PROMO & KUPON 5 CAP */}
        {activeTab === 'promos' && (
          <div className="space-y-6">
            <h2 className="font-serif text-2xl font-bold text-plum">Kelola Promo & Aturan Kartu Kupon 5 Cap</h2>
            <form onSubmit={handleAddPromo} className="bg-white p-5 rounded-2xl border border-blush space-y-3">
              <input
                required
                placeholder="Judul Promo / Program Kupon"
                value={promoForm.title}
                onChange={(e) => setPromoForm({ ...promoForm, title: e.target.value })}
                className="w-full text-xs bg-cream border border-blush rounded-xl px-3 py-2.5"
              />
              <textarea
                required
                rows={2}
                placeholder="Deskripsi promo..."
                value={promoForm.description}
                onChange={(e) => setPromoForm({ ...promoForm, description: e.target.value })}
                className="w-full text-xs bg-cream border border-blush rounded-xl px-3 py-2.5"
              />
              <textarea
                rows={3}
                placeholder="Syarat & Ketentuan Kartu Kupon..."
                value={promoForm.coupon_rules}
                onChange={(e) => setPromoForm({ ...promoForm, coupon_rules: e.target.value })}
                className="w-full text-xs bg-cream border border-blush rounded-xl px-3 py-2.5"
              />
              <button className="bg-berry text-white text-xs font-semibold px-5 py-2.5 rounded-xl">Simpan Promo Baru</button>
            </form>

            <div className="space-y-3">
              {dashboard.promos.map((p) => (
                <div key={p.id_promo} className="bg-white rounded-2xl border border-blush p-4 flex justify-between gap-4">
                  <div>
                    <p className="font-bold text-sm text-plum">{p.title}</p>
                    <p className="text-xs text-[#5E4450] mt-1">{p.description}</p>
                    {p.coupon_rules && <p className="text-[11px] text-[#7D5A68] mt-2 whitespace-pre-line">{p.coupon_rules}</p>}
                  </div>
                  <button onClick={() => handleDeletePromo(p.id_promo)} className="text-red-600 h-fit p-1">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 4: KNOWLEDGE BASE CHATBOT */}
        {activeTab === 'chatbot' && (
          <div className="space-y-6">
            <h2 className="font-serif text-2xl font-bold text-plum">Kelola Knowledge Base Chatbot (tb_chatbot_kb)</h2>
            <form onSubmit={handleAddKb} className="bg-white p-5 rounded-2xl border border-blush space-y-3">
              <div className="grid sm:grid-cols-2 gap-3">
                <input
                  required
                  placeholder="Topik Intent (mis. promo_ramadhan)"
                  value={kbForm.intent_topic}
                  onChange={(e) => setKbForm({ ...kbForm, intent_topic: e.target.value })}
                  className="text-xs bg-cream border border-blush rounded-xl px-3 py-2.5"
                />
                <input
                  required
                  placeholder="Kata Kunci dipisah koma (mis. ramadhan,lebaran,diskon)"
                  value={kbForm.keywords}
                  onChange={(e) => setKbForm({ ...kbForm, keywords: e.target.value })}
                  className="text-xs bg-cream border border-blush rounded-xl px-3 py-2.5"
                />
              </div>
              <textarea
                required
                rows={3}
                placeholder="Jawaban otomatis Chatbot..."
                value={kbForm.response_answer}
                onChange={(e) => setKbForm({ ...kbForm, response_answer: e.target.value })}
                className="w-full text-xs bg-cream border border-blush rounded-xl px-3 py-2.5"
              />
              <button className="bg-berry text-white text-xs font-semibold px-5 py-2.5 rounded-xl">Tambah FAQ Chatbot</button>
            </form>

            <div className="space-y-3">
              {dashboard.chatbot_kb.map((kb) => (
                <div key={kb.id_kb} className="bg-white rounded-2xl border border-blush p-4 flex justify-between gap-4">
                  <div>
                    <p className="font-bold text-xs text-berry uppercase">{kb.intent_topic}</p>
                    <p className="text-[11px] text-[#7D5A68] mt-0.5">Keywords: {kb.keywords}</p>
                    <p className="text-xs text-plum mt-2 whitespace-pre-line">{kb.response_answer}</p>
                  </div>
                  <button onClick={() => handleDeleteKb(kb.id_kb)} className="text-red-600 h-fit p-1">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 5: PROFIL SALON */}
        {activeTab === 'profile' && (
          <div className="space-y-6 max-w-2xl">
            <h2 className="font-serif text-2xl font-bold text-plum">Profil, Kontak & Kebijakan Walk-In</h2>
            <form onSubmit={handleSaveProfile} className="bg-white p-6 rounded-2xl border border-blush space-y-4">
              <div>
                <label className="block text-xs font-bold text-plum mb-1">Nama Salon</label>
                <input
                  value={profileForm.salon_name}
                  onChange={(e) => setProfileForm({ ...profileForm, salon_name: e.target.value })}
                  className="w-full text-xs bg-cream border border-blush rounded-xl px-3 py-2.5"
                />
              </div>
              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-plum mb-1">Jam Operasional</label>
                  <input
                    value={profileForm.opening_hours}
                    onChange={(e) => setProfileForm({ ...profileForm, opening_hours: e.target.value })}
                    className="w-full text-xs bg-cream border border-blush rounded-xl px-3 py-2.5"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-plum mb-1">Nomor WhatsApp (628...)</label>
                  <input
                    value={profileForm.whatsapp_number}
                    onChange={(e) => setProfileForm({ ...profileForm, whatsapp_number: e.target.value })}
                    className="w-full text-xs bg-cream border border-blush rounded-xl px-3 py-2.5"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-plum mb-1">Alamat Lengkap</label>
                <textarea
                  rows={2}
                  value={profileForm.address}
                  onChange={(e) => setProfileForm({ ...profileForm, address: e.target.value })}
                  className="w-full text-xs bg-cream border border-blush rounded-xl px-3 py-2.5"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-plum mb-1">Teks Kebijakan Walk-In</label>
                <textarea
                  rows={3}
                  value={profileForm.walkin_policy}
                  onChange={(e) => setProfileForm({ ...profileForm, walkin_policy: e.target.value })}
                  className="w-full text-xs bg-cream border border-blush rounded-xl px-3 py-2.5"
                />
              </div>
              <button className="bg-berry text-white text-xs font-semibold px-6 py-2.5 rounded-xl">Simpan Perubahan Profil</button>
            </form>
          </div>
        )}

        {/* TAB 6: MANAJEMEN AKUN STAF (KHUSUS OWNER) */}
        {activeTab === 'users' && user.role === 'owner' && (
          <div className="space-y-6">
            <h2 className="font-serif text-2xl font-bold text-plum">Manajemen Akun Staf (Khusus Owner)</h2>
            <form onSubmit={handleAddStaff} className="bg-white p-5 rounded-2xl border border-blush grid sm:grid-cols-4 gap-3">
              <input
                required
                placeholder="Nama Staf"
                value={staffForm.name}
                onChange={(e) => setStaffForm({ ...staffForm, name: e.target.value })}
                className="text-xs bg-cream border border-blush rounded-xl px-3 py-2.5"
              />
              <input
                required
                type="email"
                placeholder="Email Staf"
                value={staffForm.email}
                onChange={(e) => setStaffForm({ ...staffForm, email: e.target.value })}
                className="text-xs bg-cream border border-blush rounded-xl px-3 py-2.5"
              />
              <input
                required
                type="password"
                placeholder="Password Awal"
                value={staffForm.password}
                onChange={(e) => setStaffForm({ ...staffForm, password: e.target.value })}
                className="text-xs bg-cream border border-blush rounded-xl px-3 py-2.5"
              />
              <button className="bg-berry text-white text-xs font-semibold rounded-xl py-2.5">Tambah Akun Staf</button>
            </form>

            <div className="bg-white rounded-2xl border border-blush overflow-hidden">
              <table className="w-full text-left text-xs">
                <thead className="bg-blush/60 text-plum">
                  <tr>
                    <th className="p-3.5">Nama</th>
                    <th className="p-3.5">Email</th>
                    <th className="p-3.5">Peran</th>
                    <th className="p-3.5">Status</th>
                    <th className="p-3.5 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-blush">
                  {users.map((u) => (
                    <tr key={u.id_user}>
                      <td className="p-3.5 font-semibold text-plum">{u.name}</td>
                      <td className="p-3.5">{u.email}</td>
                      <td className="p-3.5 uppercase font-bold text-berry">{u.role}</td>
                      <td className="p-3.5">
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${u.is_active ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-200 text-gray-600'}`}>
                          {u.is_active ? 'Aktif' : 'Nonaktif'}
                        </span>
                      </td>
                      <td className="p-3.5 text-right">
                        {u.id_user !== user.id_user && (
                          <button
                            onClick={() => handleToggleUser(u.id_user)}
                            className="text-xs font-semibold text-plum hover:text-berry underline"
                          >
                            {u.is_active ? 'Nonaktifkan' : 'Aktifkan'}
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
