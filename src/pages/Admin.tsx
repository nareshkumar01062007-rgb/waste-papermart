import React, { useState } from 'react';
import { 
  Lock, 
  LayoutDashboard, 
  LogOut, 
  Save, 
  Plus, 
  Trash2, 
  Image as ImageIcon, 
  Settings, 
  FileText, 
  IndianRupee,
  AlertCircle
} from 'lucide-react';
import { useContact } from '../context/ContactContext';

const Admin = () => {
  const { details, updateDetails, isAdmin, setIsAdmin, materials, updateMaterials, gallery, updateGallery } = useContact();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState(false);
  const [activeTab, setActiveTab] = useState<'content' | 'prices' | 'gallery'>('content');

  // Form states
  const [editDetails, setEditDetails] = useState(details);
  const [editMaterials, setEditMaterials] = useState(materials);
  const [editGallery, setEditGallery] = useState(gallery);
  const [newImageUrl, setNewImageUrl] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (email === 'admin@rhwaste.com' && password === 'admin123') {
      setIsAdmin(true);
      setLoginError(false);
    } else {
      setLoginError(true);
    }
  };

  const handleLogout = () => {
    setIsAdmin(false);
    setEmail('');
    setPassword('');
  };

  const handleSaveDetails = () => {
    updateDetails(editDetails);
    alert('SITE CONTENT SAVED SUCCESSFULLY!');
  };

  const handleSaveMaterials = () => {
    updateMaterials(editMaterials);
    alert('PRICES AND MATERIALS UPDATED!');
  };

  const handleAddGalleryImage = () => {
    if (!newImageUrl) return;
    const newImage = {
      id: Date.now().toString(),
      url: newImageUrl,
      caption: 'NEW GALLERY IMAGE'
    };
    const newGallery = [...editGallery, newImage];
    setEditGallery(newGallery);
    updateGallery(newGallery);
    setNewImageUrl('');
  };

  const handleRemoveGalleryImage = (id: string) => {
    const newGallery = editGallery.filter(img => img.id !== id);
    setEditGallery(newGallery);
    updateGallery(newGallery);
  };

  const handleUpdateMaterial = (id: string, field: string, value: any) => {
    const newMaterials = editMaterials.map(m => {
      if (m.id === id) {
        if (field === 'defaultPrice') return { ...m, [field]: parseFloat(value) || 0 };
        if (field === 'image') return { ...m, [field]: value }; // Don't uppercase URLs
        return { ...m, [field]: value.toUpperCase() };
      }
      return m;
    });
    setEditMaterials(newMaterials);
  };

  if (!isAdmin) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center px-4">
        <div className="max-w-md w-full bg-white rounded-[2.5rem] shadow-2xl border border-slate-100 p-10 space-y-8">
          <div className="text-center space-y-2">
            <div className="w-16 h-16 bg-primary/10 text-primary rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Lock className="w-8 h-8" />
            </div>
            <h1 className="text-3xl font-extrabold text-slate-900 uppercase tracking-tight">ADMIN LOGIN</h1>
            <p className="text-slate-500 text-sm font-bold uppercase tracking-wider">ENTER YOUR CREDENTIALS TO MANAGE THE SITE</p>
          </div>
          <form onSubmit={handleLogin} className="space-y-6">
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-500 uppercase ml-1">EMAIL ADDRESS</label>
              <input
                type="email"
                required
                className="w-full px-5 py-4 rounded-2xl border border-slate-200 outline-none focus:ring-2 focus:ring-primary transition-all"
                placeholder="admin@rhwaste.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-500 uppercase ml-1">PASSWORD</label>
              <input
                type="password"
                required
                className="w-full px-5 py-4 rounded-2xl border border-slate-200 outline-none focus:ring-2 focus:ring-primary transition-all"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
            {loginError && (
              <p className="text-red-500 text-xs font-bold text-center uppercase tracking-wider">INVALID EMAIL OR PASSWORD</p>
            )}
            <button
              type="submit"
              className="w-full py-5 bg-slate-900 text-white rounded-2xl font-bold hover:bg-slate-800 transition-all shadow-xl flex items-center justify-center space-x-2 uppercase"
            >
              <LayoutDashboard className="w-5 h-5" />
              <span>SIGN IN</span>
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      {/* Admin Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-slate-900 p-8 rounded-[2.5rem] text-white shadow-2xl">
        <div className="flex items-center space-x-4">
          <div className="p-3 bg-primary rounded-2xl shadow-lg shadow-primary/20">
            <Settings className="w-8 h-8" />
          </div>
          <div>
            <h1 className="text-2xl font-black uppercase tracking-tight">ADMIN DASHBOARD</h1>
            <p className="text-slate-400 text-xs font-bold uppercase tracking-widest">MANAGE YOUR SITE CONTENT AND PRICES</p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="px-6 py-3 bg-white/10 rounded-xl hover:bg-red-500/20 text-sm font-bold uppercase transition-all flex items-center"
        >
          <LogOut className="w-4 h-4 mr-2" />
          LOGOUT
        </button>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'content', label: 'SITE CONTENT', icon: FileText },
          { id: 'prices', label: 'PRICES & MATERIALS', icon: IndianRupee },
          { id: 'gallery', label: 'GALLERY', icon: ImageIcon }
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`px-8 py-4 rounded-2xl font-bold text-sm uppercase transition-all flex items-center space-x-2 border-2 ${
              activeTab === tab.id 
              ? 'bg-primary border-primary text-white shadow-lg shadow-primary/20' 
              : 'bg-white border-slate-100 text-slate-500 hover:border-primary/30'
            }`}
          >
            <tab.icon className="w-4 h-4" />
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="space-y-12">
        {activeTab === 'content' && (
          <div className="space-y-8">
            <div className="bg-white rounded-[2.5rem] p-10 shadow-sm border border-slate-100 space-y-10">
              <div className="space-y-6">
                <h3 className="text-lg font-bold text-slate-900 border-b pb-2 uppercase tracking-wider">HOME PAGE HERO</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-500 uppercase ml-1">HERO TITLE</label>
                    <input
                      className="w-full px-5 py-4 rounded-2xl border border-slate-200 outline-none focus:ring-2 focus:ring-primary uppercase"
                      value={editDetails.homeHeroTitle}
                      onChange={(e) => setEditDetails({ ...editDetails, homeHeroTitle: e.target.value.toUpperCase() })}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-500 uppercase ml-1">HERO SUBTITLE</label>
                    <textarea
                      rows={3}
                      className="w-full px-5 py-4 rounded-2xl border border-slate-200 outline-none focus:ring-2 focus:ring-primary uppercase"
                      value={editDetails.homeHeroSubtitle}
                      onChange={(e) => setEditDetails({ ...editDetails, homeHeroSubtitle: e.target.value.toUpperCase() })}
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-6">
                <h3 className="text-lg font-bold text-slate-900 border-b pb-2 uppercase tracking-wider">ABOUT PAGE</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-500 uppercase ml-1">ABOUT TITLE</label>
                    <input
                      className="w-full px-5 py-4 rounded-2xl border border-slate-200 outline-none focus:ring-2 focus:ring-primary uppercase"
                      value={editDetails.aboutTitle}
                      onChange={(e) => setEditDetails({ ...editDetails, aboutTitle: e.target.value.toUpperCase() })}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-500 uppercase ml-1">ABOUT SUBTITLE</label>
                    <input
                      className="w-full px-5 py-4 rounded-2xl border border-slate-200 outline-none focus:ring-2 focus:ring-primary uppercase"
                      value={editDetails.aboutSubtitle}
                      onChange={(e) => setEditDetails({ ...editDetails, aboutSubtitle: e.target.value.toUpperCase() })}
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-6">
                <h3 className="text-lg font-bold text-slate-900 border-b pb-2 uppercase tracking-wider">CONTACT DETAILS</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-500 uppercase ml-1">PHONE NUMBER</label>
                    <input
                      className="w-full px-5 py-4 rounded-2xl border border-slate-200 outline-none focus:ring-2 focus:ring-primary"
                      value={editDetails.phone}
                      onChange={(e) => setEditDetails({ ...editDetails, phone: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-500 uppercase ml-1">WHATSAPP NUMBER</label>
                    <input
                      className="w-full px-5 py-4 rounded-2xl border border-slate-200 outline-none focus:ring-2 focus:ring-primary"
                      value={editDetails.whatsappNumber}
                      onChange={(e) => setEditDetails({ ...editDetails, whatsappNumber: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-500 uppercase ml-1">EMAIL ADDRESS</label>
                    <input
                      className="w-full px-5 py-4 rounded-2xl border border-slate-200 outline-none focus:ring-2 focus:ring-primary"
                      value={editDetails.email}
                      onChange={(e) => setEditDetails({ ...editDetails, email: e.target.value })}
                    />
                  </div>
                </div>
              </div>

              <div className="flex justify-end pt-6">
                <button
                  onClick={handleSaveDetails}
                  className="px-10 py-5 bg-primary text-white rounded-2xl font-bold hover:bg-primary-dark transition-all shadow-xl shadow-primary/20 flex items-center uppercase"
                >
                  <Save className="w-5 h-5 mr-2" />
                  SAVE ALL SITE CONTENT
                </button>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'prices' && (
          <div className="space-y-8">
            <div className="bg-amber-50 border border-amber-100 rounded-3xl p-6 flex items-start space-x-4">
              <AlertCircle className="w-6 h-6 text-amber-600 flex-shrink-0 mt-1" />
              <p className="text-amber-800 text-sm font-bold uppercase">CHANGES TO PRICES ARE SAVED LOCALLY. CLICK "SAVE ALL UPDATES" TO FINALIZE.</p>
            </div>
            <div className="grid grid-cols-1 gap-6">
              {editMaterials.map((m) => (
                <div key={m.id} className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm flex flex-col lg:flex-row items-center gap-8">
                  <div className="w-32 h-32 rounded-3xl bg-slate-100 overflow-hidden flex-shrink-0 border border-slate-200 group relative">
                    <img 
                      src={m.image || 'https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?auto=format&fit=crop&q=80'} 
                      alt={m.name} 
                      className="w-full h-full object-cover" 
                      referrerPolicy="no-referrer"
                    />
                  </div>
                  <div className="flex-1 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 w-full">
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-400 uppercase">MATERIAL NAME</label>
                      <input
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-primary uppercase font-bold"
                        value={m.name}
                        onChange={(e) => handleUpdateMaterial(m.id, 'name', e.target.value)}
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-400 uppercase">PRICE (₹/KG)</label>
                      <input
                        type="number"
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-primary font-bold text-primary"
                        value={m.defaultPrice}
                        onChange={(e) => handleUpdateMaterial(m.id, 'defaultPrice', e.target.value)}
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-400 uppercase">CATEGORY</label>
                      <input
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-primary uppercase"
                        value={m.category}
                        onChange={(e) => handleUpdateMaterial(m.id, 'category', e.target.value)}
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-400 uppercase">IMAGE URL</label>
                      <input
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-primary text-xs"
                        placeholder="HTTPS://..."
                        value={m.image || ''}
                        onChange={(e) => handleUpdateMaterial(m.id, 'image', e.target.value)}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div className="flex justify-end">
              <button
                onClick={handleSaveMaterials}
                className="px-10 py-5 bg-primary text-white rounded-2xl font-bold hover:bg-primary-dark transition-all shadow-xl shadow-primary/20 flex items-center uppercase"
              >
                <Save className="w-5 h-5 mr-2" />
                SAVE ALL PRICE UPDATES
              </button>
            </div>
          </div>
        )}

        {activeTab === 'gallery' && (
          <div className="space-y-8">
            <div className="bg-white rounded-[2.5rem] p-10 shadow-sm border border-slate-100 space-y-6">
              <h3 className="text-lg font-bold text-slate-900 uppercase tracking-wider">ADD NEW GALLERY IMAGE</h3>
              <div className="flex flex-col md:flex-row gap-4">
                <div className="flex-1 relative">
                  <ImageIcon className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
                  <input
                    className="w-full pl-12 pr-6 py-4 rounded-2xl border border-slate-200 outline-none focus:ring-2 focus:ring-primary"
                    placeholder="PASTE IMAGE URL HERE (HTTPS://...)"
                    value={newImageUrl}
                    onChange={(e) => setNewImageUrl(e.target.value)}
                  />
                </div>
                <button
                  onClick={handleAddGalleryImage}
                  className="px-10 py-4 bg-primary text-white rounded-2xl font-bold hover:bg-primary-dark transition-all shadow-lg shadow-primary/20 flex items-center justify-center uppercase"
                >
                  <Plus className="w-5 h-5 mr-2" />
                  ADD TO GALLERY
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {editGallery.map((img) => (
                <div key={img.id} className="bg-white p-6 rounded-[2.5rem] border border-slate-100 shadow-sm space-y-6 group">
                  <div className="aspect-square rounded-3xl overflow-hidden bg-slate-100 border border-slate-200">
                    <img src={img.url} alt={img.caption} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                  </div>
                  <div className="space-y-4">
                    <input
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-primary uppercase text-xs font-bold"
                      value={img.caption}
                      onChange={(e) => {
                        const newGallery = editGallery.map(g => g.id === img.id ? { ...g, caption: e.target.value.toUpperCase() } : g);
                        setEditGallery(newGallery);
                        updateGallery(newGallery);
                      }}
                    />
                    <button
                      onClick={() => handleRemoveGalleryImage(img.id)}
                      className="w-full py-3 bg-red-50 text-red-500 rounded-xl font-bold text-xs uppercase hover:bg-red-500 hover:text-white transition-all flex items-center justify-center"
                    >
                      <Trash2 className="w-4 h-4 mr-2" />
                      REMOVE IMAGE
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Admin;
