import React, { useState } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { Recycle, Menu, X, Phone, MessageSquare, MapPin, Mail, Clock } from 'lucide-react';
import { useContact } from '../context/ContactContext';

const Layout = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { details } = useContact();
  const location = useLocation();

  const navLinks = [
    { name: 'HOME', path: '/' },
    { name: 'ABOUT', path: '/about' },
    { name: 'MATERIALS', path: '/materials' },
    { name: 'PRICES', path: '/prices' },
    { name: 'GALLERY', path: '/gallery' },
    { name: 'CONTACT', path: '/contact' },
  ];

  const isActive = (path: string) => location.pathname === path;

  return (
    <div className="min-h-screen flex flex-col bg-white">
      {/* Top Bar */}
      <div className="bg-slate-900 text-white py-2 px-4 hidden md:block">
        <div className="max-w-7xl mx-auto flex justify-between items-center text-[10px] font-bold tracking-[0.2em] uppercase">
          <div className="flex items-center space-x-6">
            <span className="flex items-center uppercase"><Phone className="w-3 h-3 mr-2 text-primary" /> {details.phone}</span>
            <span className="flex items-center lowercase"><Mail className="w-3 h-3 mr-2 text-primary" /> {details.email}</span>
          </div>
          <div className="flex items-center space-x-6">
            <span className="flex items-center"><Clock className="w-3 h-3 mr-2 text-primary" /> {details.workingHours}</span>
            <span className="flex items-center"><MapPin className="w-3 h-3 mr-2 text-primary" /> PUDUPET, CHENNAI</span>
          </div>
        </div>
      </div>

      {/* Navbar */}
      <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            <Link to="/" className="flex items-center space-x-3 group">
              <div className="w-12 h-12 bg-primary rounded-xl flex items-center justify-center text-white shadow-lg shadow-primary/20 group-hover:rotate-12 transition-transform">
                <Recycle className="w-7 h-7" />
              </div>
              <div>
                <span className="text-xl font-black tracking-tighter text-slate-900 block leading-none">R. H WASTE</span>
                <span className="text-[10px] font-bold text-primary tracking-[0.2em] uppercase">PAPER MART</span>
              </div>
            </Link>

            {/* Desktop Nav */}
            <div className="hidden md:flex items-center space-x-8">
              {navLinks.map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  className={`text-sm font-bold uppercase tracking-wider transition-colors ${
                    isActive(link.path) ? 'text-primary' : 'text-slate-500 hover:text-primary'
                  }`}
                >
                  {link.name}
                </Link>
              ))}
              <Link
                to="/contact"
                className="px-6 py-3 bg-slate-900 text-white rounded-xl font-bold text-sm hover:bg-slate-800 transition-all shadow-xl uppercase tracking-wider"
              >
                GET QUOTE
              </Link>
            </div>

            {/* Mobile Menu Button */}
            <div className="md:hidden">
              <button
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                className="p-2 rounded-xl text-slate-600 hover:bg-slate-100 transition-colors"
              >
                {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Nav */}
        {isMenuOpen && (
          <div className="md:hidden bg-white border-b border-slate-100 py-6 px-4 space-y-4 animate-in fade-in slide-in-from-top-4 duration-300">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                onClick={() => setIsMenuOpen(false)}
                className={`block px-4 py-3 rounded-xl text-sm font-bold uppercase tracking-wider ${
                  isActive(link.path) ? 'bg-primary/10 text-primary' : 'text-slate-600 hover:bg-slate-50'
                }`}
              >
                {link.name}
              </Link>
            ))}
            <Link
              to="/contact"
              onClick={() => setIsMenuOpen(false)}
              className="block w-full px-4 py-4 bg-primary text-white rounded-xl font-bold text-center uppercase shadow-lg shadow-primary/20"
            >
              GET QUOTE
            </Link>
          </div>
        )}
      </nav>

      {/* Main Content */}
      <main className="flex-grow">
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="bg-slate-900 text-white pt-20 pb-10 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-16 mb-20">
          <div className="space-y-8">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center text-white">
                <Recycle className="w-6 h-6" />
              </div>
              <span className="text-xl font-black uppercase tracking-tighter">R. H WASTE</span>
            </div>
            <p className="text-slate-400 text-sm leading-relaxed uppercase">
              CHENNAI'S PREMIER RECYCLING CENTER. WE BUY ALL KINDS OF SCRAP MATERIALS AT THE BEST MARKET RATES.
            </p>
          </div>

          <div className="space-y-8">
            <h4 className="text-sm font-black uppercase tracking-widest text-primary">QUICK LINKS</h4>
            <ul className="space-y-4">
              {navLinks.map((link) => (
                <li key={link.path}>
                  <Link to={link.path} className="text-slate-400 hover:text-white transition-colors text-sm font-bold uppercase tracking-wider">
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-8">
            <h4 className="text-sm font-black uppercase tracking-widest text-primary">CONTACT INFO</h4>
            <ul className="space-y-6">
              <li className="flex items-start space-x-3 text-slate-400">
                <MapPin className="w-5 h-5 text-primary flex-shrink-0" />
                <span className="text-sm uppercase">{details.address}</span>
              </li>
              <li className="flex items-center space-x-3 text-slate-400">
                <Phone className="w-5 h-5 text-primary flex-shrink-0" />
                <span className="text-sm uppercase">{details.phone}</span>
              </li>
              <li className="flex items-center space-x-3 text-slate-400">
                <Mail className="w-5 h-5 text-primary flex-shrink-0" />
                <span className="text-sm lowercase">{details.email}</span>
              </li>
            </ul>
          </div>

          <div className="space-y-8">
            <h4 className="text-sm font-black uppercase tracking-widest text-primary">ADMIN ACCESS</h4>
            <p className="text-slate-400 text-sm uppercase">AUTHORIZED PERSONNEL ONLY. MANAGE SITE CONTENT AND PRICES.</p>
            <Link
              to="/admin"
              className="inline-flex items-center px-6 py-3 bg-white/5 border border-white/10 rounded-xl text-sm font-bold hover:bg-white/10 transition-all uppercase"
            >
              ADMIN LOGIN
            </Link>
          </div>
        </div>

        <div className="max-w-7xl mx-auto pt-10 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-6 text-slate-500 text-[10px] font-bold uppercase tracking-[0.2em]">
          <p>&copy; 2026 R. H WASTE PAPER MART. ALL RIGHTS RESERVED.</p>
          <div className="flex space-x-8">
            <a href="#" className="hover:text-white transition-colors">PRIVACY POLICY</a>
            <a href="#" className="hover:text-white transition-colors">TERMS OF SERVICE</a>
          </div>
        </div>
      </footer>

      {/* Floating WhatsApp Button */}
      <a
        href={`https://api.whatsapp.com/send?phone=${details.whatsappNumber.replace(/\D/g, '')}`}
        target="_blank"
        rel="noopener noreferrer"
        className="fixed bottom-8 right-8 z-50 p-4 bg-emerald-500 text-white rounded-full shadow-2xl hover:bg-emerald-600 transition-all hover:scale-110 group"
      >
        <MessageSquare className="w-8 h-8" />
        <span className="absolute right-full mr-4 top-1/2 -translate-y-1/2 px-4 py-2 bg-slate-900 text-white text-xs font-bold rounded-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap uppercase">
          CHAT WITH US
        </span>
      </a>
    </div>
  );
};

export default Layout;
