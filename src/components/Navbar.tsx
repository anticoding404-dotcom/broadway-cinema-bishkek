import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Search,
  User,
  Ticket,
  Menu,
  X,
  ShieldCheck,
  Popcorn,
  Home,
  Film,
  Building2,
  Sun,
  Moon,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Language } from '../types/cinema';

export const Navbar: React.FC = () => {
  const { language, setLanguage, theme, toggleTheme, t, currentUser, setSearchOpen, foodCart } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  const navLinks = [
    { to: '/', label: t('nav_home') },
    { to: '/movies', label: t('nav_movies') },
    { to: '/coming-soon', label: t('nav_coming_soon') },
    { to: '/cinemas', label: t('nav_cinemas') },
    { to: '/food', label: t('nav_food') },
    { to: '/about', label: t('nav_about') },
  ];

  const langs: Language[] = ['RU', 'KG', 'EN'];
  const cartCount = foodCart.reduce((sum, i) => sum + i.quantity, 0);

  return (
    <>
      <header className="sticky top-0 z-50 bg-[#111013]/95 backdrop-blur-md border-b border-[#2E282F] no-print">
        {/* Compact single-line demo banner on mobile */}
        <div className="bg-[#3D101F]/80 border-b border-[#641E32]/50 text-[10px] sm:text-[11px] text-[#F5F0EB]/85 py-1 px-3 text-center tracking-wide truncate">
          {t('demo_disclaimer')}
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 sm:h-20 flex items-center justify-between gap-3">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5 group shrink-0">
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-sm bg-[#641E32] border border-[#C5A16A]/40 flex items-center justify-center shadow-lg group-hover:bg-[#7E2740] transition-colors">
              <span className="font-editorial text-lg sm:text-xl font-bold text-[#F5F0EB] tracking-wider">B</span>
            </div>
            <div className="flex flex-col">
              <span className="font-editorial text-base sm:text-xl font-semibold tracking-[0.16em] text-[#F5F0EB] leading-none">
                BROADWAY
              </span>
              <span className="text-[8px] sm:text-[9px] tracking-[0.28em] text-[#C5A16A] uppercase mt-1 leading-none">
                Asia Mall · Bishkek
              </span>
            </div>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden lg:flex items-center gap-4 xl:gap-6">
            {navLinks.map((link) => {
              const active = location.pathname === link.to;
              return (
                <Link
                  key={link.to}
                  to={link.to}
                  className={`text-sm tracking-wide transition-colors relative py-1 whitespace-nowrap ${
                    active ? 'text-[#F5F0EB] font-medium' : 'text-[#89848A] hover:text-[#F5F0EB]'
                  }`}
                >
                  {link.label}
                  {active && (
                    <span className="absolute bottom-0 left-0 right-0 h-[1.5px] bg-[#C5A16A]" />
                  )}
                </Link>
              );
            })}
            <Link
              to="/admin"
              className={`text-xs tracking-wider uppercase flex items-center gap-1 px-2.5 py-1 rounded border transition-colors ${
                location.pathname.startsWith('/admin')
                  ? 'border-[#C5A16A] text-[#C5A16A] bg-[#C5A16A]/10'
                  : 'border-[#2E282F] text-[#89848A] hover:text-[#F5F0EB] hover:border-[#89848A]'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              {t('nav_admin')}
            </Link>
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-1.5 sm:gap-3">
            {/* Language Switcher */}
            <div className="hidden sm:flex items-center bg-[#191619] border border-[#2E282F] rounded p-0.5">
              {langs.map((l) => (
                <button
                  key={l}
                  onClick={() => setLanguage(l)}
                  className={`px-2 py-1 text-[11px] font-medium rounded transition-colors ${
                    language === l
                      ? 'bg-[#641E32] text-[#F5F0EB]'
                      : 'text-[#89848A] hover:text-[#F5F0EB]'
                  }`}
                >
                  {l}
                </button>
              ))}
            </div>

            {/* Theme Switcher (Light / Dark) */}
            <button
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
              title={theme === 'dark' ? 'Светлая тема' : 'Тёмная тема'}
              className="p-2 text-[#89848A] hover:text-[#F5F0EB] hover:bg-[#641E32]/15 rounded transition-colors"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4 text-[#C5A16A]" /> : <Moon className="w-4 h-4 text-[#641E32]" />}
            </button>

            {/* Search */}
            <button
              onClick={() => setSearchOpen(true)}
              aria-label="Search"
              className="p-2 text-[#89848A] hover:text-[#F5F0EB] hover:bg-[#641E32]/15 rounded transition-colors"
            >
              <Search className="w-5 h-5" />
            </button>

            {/* Food Cart indicator */}
            {cartCount > 0 && (
              <Link
                to="/food"
                className="relative p-2 text-[#C5A16A] hover:bg-[#191619] rounded transition-colors"
                title="Food Order"
              >
                <Popcorn className="w-5 h-5" />
                <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-[#641E32] text-[10px] font-bold flex items-center justify-center text-[#F5F0EB]">
                  {cartCount}
                </span>
              </Link>
            )}

            {/* User Profile */}
            <Link
              to="/account"
              className="hidden sm:flex items-center gap-2 p-2 sm:px-3 sm:py-1.5 rounded border border-[#2E282F] bg-[#191619] hover:border-[#C5A16A]/60 transition-colors text-sm"
            >
              <User className="w-4 h-4 text-[#C5A16A]" />
              <span className="hidden md:inline text-xs text-[#F5F0EB] max-w-[90px] truncate">
                {currentUser ? currentUser.name.split(' ')[0] : t('sign_in')}
              </span>
            </Link>

            {/* Buy Tickets CTA */}
            <Link
              to="/booking"
              className="hidden sm:inline-flex items-center gap-2 bg-[#641E32] hover:bg-[#7E2740] text-[#F5F0EB] text-xs sm:text-sm font-medium px-4 py-2.5 rounded transition-all shadow-lg shadow-[#641E32]/25 border border-[#C5A16A]/20 whitespace-nowrap shrink-0"
            >
              <Ticket className="w-4 h-4 text-[#C5A16A]" />
              {t('btn_buy_tickets')}
            </Link>

            {/* Mobile Menu Toggle */}
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label="Toggle menu"
              className="lg:hidden p-2 text-[#F5F0EB] hover:bg-[#641E32]/15 rounded"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="lg:hidden bg-[#191619] border-t border-[#2E282F] px-4 py-4 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1 bg-[#111013] p-1 rounded border border-[#2E282F]">
                {langs.map((l) => (
                  <button
                    key={l}
                    onClick={() => setLanguage(l)}
                    className={`px-3 py-1 text-xs font-medium rounded ${
                      language === l ? 'bg-[#641E32] text-[#F5F0EB]' : 'text-[#89848A]'
                    }`}
                  >
                    {l}
                  </button>
                ))}
              </div>
              <Link
                to="/booking"
                onClick={() => setMobileOpen(false)}
                className="inline-flex items-center gap-1.5 bg-[#641E32] text-[#F5F0EB] text-xs font-medium px-3.5 py-2 rounded"
              >
                <Ticket className="w-3.5 h-3.5 text-[#C5A16A]" />
                {t('btn_buy_tickets')}
              </Link>
            </div>
            <nav className="grid grid-cols-2 gap-2">
              {navLinks.map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  onClick={() => setMobileOpen(false)}
                  className={`px-3 py-2.5 rounded text-sm ${
                    location.pathname === link.to
                      ? 'bg-[#641E32]/30 text-[#F5F0EB] border border-[#641E32]'
                      : 'text-[#89848A] hover:bg-[#111013] hover:text-[#F5F0EB]'
                  }`}
                >
                  {link.label}
                </Link>
              ))}
              <Link
                to="/admin"
                onClick={() => setMobileOpen(false)}
                className="px-3 py-2.5 rounded text-sm text-[#C5A16A] border border-[#2E282F] flex items-center gap-2"
              >
                <ShieldCheck className="w-4 h-4" />
                {t('nav_admin')}
              </Link>
            </nav>
          </div>
        )}
      </header>

      {/* Native-style Mobile Bottom Tab Bar */}
      <nav
        aria-label="Mobile navigation"
        className="sm:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#111013]/95 backdrop-blur-md border-t border-[#2E282F] grid grid-cols-5 py-1.5 px-1 no-print"
      >
        {[
          { to: '/', icon: Home, label: t('nav_home') },
          { to: '/movies', icon: Film, label: t('nav_movies') },
          { to: '/booking', icon: Ticket, label: t('nav_3d_seats'), highlight: true },
          { to: '/cinemas', icon: Building2, label: t('nav_cinemas') },
          { to: '/account', icon: User, label: t('my_account') },
        ].map((item) => {
          const active = location.pathname === item.to;
          const Icon = item.icon;
          return (
            <Link
              key={item.to}
              to={item.to}
              className={`flex flex-col items-center justify-center gap-0.5 py-1 rounded transition-colors ${
                item.highlight
                  ? 'text-[#C5A16A]'
                  : active
                  ? 'text-[#F5F0EB]'
                  : 'text-[#89848A]'
              }`}
            >
              <div
                className={`p-1 rounded-md ${
                  item.highlight
                    ? 'bg-[#641E32] text-[#F5F0EB] px-2.5'
                    : active
                    ? 'bg-[#191619]'
                    : ''
                }`}
              >
                <Icon className="w-4 h-4" />
              </div>
              <span className="text-[10px] leading-none truncate max-w-[64px]">
                {item.label}
              </span>
            </Link>
          );
        })}
      </nav>
    </>
  );
};
