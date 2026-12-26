import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  User,
  Ticket,
  Bookmark,
  Settings,
  LogOut,
  ShieldCheck,
  QrCode,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { MovieCard } from '../components/MovieCard';

export const AccountPage: React.FC = () => {
  const {
    currentUser,
    signInDemo,
    registerDemo,
    signOut,
    updateProfile,
    bookings,
    movies,
    halls,
    getMovieTitle,
    t,
    language,
  } = useApp();

  const [authTab, setAuthTab] = useState<'signin' | 'register'>('signin');
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [activeTab, setActiveTab] = useState<'tickets' | 'saved' | 'settings'>('tickets');

  const copy = {
    RU: {
      title: 'Личный кабинет',
      demoAuthNote: 'Локальная демо-авторизация — без внешнего сервера.',
      signIn: 'Вход',
      register: 'Регистрация',
      emailPh: 'Email адрес',
      namePh: 'Имя и фамилия',
      phonePh: 'Телефон (+996 ...)',
      signInBtn: 'Войти (Демо)',
      regBtn: 'Создать демо-аккаунт',
      quickDemo: 'Быстрый демо-вход:',
      guestDemo: 'Гость (Демо)',
      adminDemo: 'Админ (Демо)',
      adminDash: 'Админ-панель',
      signOut: 'Выйти',
      tickets: 'Билеты',
      saved: 'Избранное',
      settings: 'Настройки',
      noBookings: 'Демо-бронирований пока нет',
      noBookingsSub: 'Выберите фильм и примерьте кресло в 3D, чтобы получить цифровой билет.',
      bookNow: 'Выбрать места',
      seatsLbl: 'Места',
      viewTicket: 'Открыть билет',
      profileTitle: 'Настройки профиля (Демо)',
      dispName: 'Имя',
      phoneLbl: 'Телефон',
    },
    KG: {
      title: 'Жеке кабинет',
      demoAuthNote: 'Локалдык демо-авторизация.',
      signIn: 'Кирүү',
      register: 'Катталуу',
      emailPh: 'Email дарек',
      namePh: 'Аты-жөнү',
      phonePh: 'Телефон (+996 ...)',
      signInBtn: 'Кирүү (Демо)',
      regBtn: 'Демо-аккаунт түзүү',
      quickDemo: 'Ыкчам демо-кирүү:',
      guestDemo: 'Конок (Демо)',
      adminDemo: 'Админ (Демо)',
      adminDash: 'Админ панели',
      signOut: 'Чыгуу',
      tickets: 'Билеттер',
      saved: 'Сакталган',
      settings: 'Жөндөөлөр',
      noBookings: 'Азырынча брондор жок',
      noBookingsSub: 'Тасма тандап, 3D залдан орун ээлеп көрүңүз.',
      bookNow: 'Орун тандоо',
      seatsLbl: 'Орундар',
      viewTicket: 'Билетти көрүү',
      profileTitle: 'Профиль жөндөөлөрү (Демо)',
      dispName: 'Аты',
      phoneLbl: 'Телефон',
    },
    EN: {
      title: 'Broadway Account',
      demoAuthNote: 'Local demo authentication — no external backend required.',
      signIn: 'Sign In',
      register: 'Register',
      emailPh: 'Email address',
      namePh: 'Full Name',
      phonePh: 'Phone (+996 ...)',
      signInBtn: 'Sign In (Demo)',
      regBtn: 'Create Demo Account',
      quickDemo: 'Quick Demo Accounts:',
      guestDemo: 'Guest Demo',
      adminDemo: 'Admin Demo',
      adminDash: 'Admin Dashboard',
      signOut: 'Sign Out',
      tickets: 'Tickets',
      saved: 'Saved',
      settings: 'Settings',
      noBookings: 'No Demo Bookings Yet',
      noBookingsSub: 'Select a movie and preview seats in 3D to generate your first digital ticket.',
      bookNow: 'Book Seats Now',
      seatsLbl: 'Seats',
      viewTicket: 'View Ticket',
      profileTitle: 'Profile Settings (Demo)',
      dispName: 'Display Name',
      phoneLbl: 'Phone',
    },
  }[language];

  if (!currentUser) {
    return (
      <div className="max-w-md mx-auto px-4 py-16 min-h-screen">
        <div className="bg-[#191619] border border-[#2E282F] rounded-lg p-7 space-y-6">
          <div className="text-center space-y-2">
            <h1 className="font-editorial text-3xl text-[#F5F0EB]">{copy.title}</h1>
            <p className="text-xs text-[#89848A]">{copy.demoAuthNote}</p>
          </div>

          <div className="flex bg-[#111013] p-1 rounded border border-[#2E282F]">
            <button
              onClick={() => setAuthTab('signin')}
              className={`flex-1 py-2 text-xs font-medium rounded ${
                authTab === 'signin' ? 'bg-[#641E32] text-[#F5F0EB]' : 'text-[#89848A]'
              }`}
            >
              {copy.signIn}
            </button>
            <button
              onClick={() => setAuthTab('register')}
              className={`flex-1 py-2 text-xs font-medium rounded ${
                authTab === 'register' ? 'bg-[#641E32] text-[#F5F0EB]' : 'text-[#89848A]'
              }`}
            >
              {copy.register}
            </button>
          </div>

          {authTab === 'signin' ? (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (email) signInDemo(email);
              }}
              className="space-y-4"
            >
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={copy.emailPh}
                className="w-full bg-[#111013] border border-[#2E282F] rounded px-3.5 py-2.5 text-sm text-[#F5F0EB] focus:border-[#C5A16A] focus:outline-none"
              />
              <button
                type="submit"
                className="w-full py-2.5 rounded bg-[#641E32] hover:bg-[#7E2740] text-[#F5F0EB] text-sm font-medium"
              >
                {copy.signInBtn}
              </button>
            </form>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (name && email) registerDemo(name, email, phone || '+996 555 000 000');
              }}
              className="space-y-4"
            >
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={copy.namePh}
                className="w-full bg-[#111013] border border-[#2E282F] rounded px-3.5 py-2.5 text-sm text-[#F5F0EB]"
              />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={copy.emailPh}
                className="w-full bg-[#111013] border border-[#2E282F] rounded px-3.5 py-2.5 text-sm text-[#F5F0EB]"
              />
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder={copy.phonePh}
                className="w-full bg-[#111013] border border-[#2E282F] rounded px-3.5 py-2.5 text-sm text-[#F5F0EB]"
              />
              <button
                type="submit"
                className="w-full py-2.5 rounded bg-[#641E32] hover:bg-[#7E2740] text-[#F5F0EB] text-sm font-medium"
              >
                {copy.regBtn}
              </button>
            </form>
          )}

          <div className="pt-4 border-t border-[#2E282F] space-y-2">
            <p className="text-[11px] text-[#89848A] text-center">{copy.quickDemo}</p>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => signInDemo('aibek@broadway-demo.kg', 'user')}
                className="py-2 px-3 rounded bg-[#111013] border border-[#2E282F] hover:border-[#C5A16A] text-xs text-[#F5F0EB]"
              >
                {copy.guestDemo}
              </button>
              <button
                onClick={() => signInDemo('admin@broadway-demo.kg', 'admin')}
                className="py-2 px-3 rounded bg-[#111013] border border-[#2E282F] hover:border-[#C5A16A] text-xs text-[#C5A16A]"
              >
                {copy.adminDemo}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const savedMovies = movies.filter((m) => currentUser.savedMovieIds.includes(m.id));
  const userBookings = bookings;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 min-h-screen space-y-8">
      {/* Profile Header */}
      <div className="bg-[#191619] border border-[#2E282F] rounded-lg p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-full bg-[#641E32] border border-[#C5A16A]/50 flex items-center justify-center shrink-0">
            <User className="w-7 h-7 text-[#F5F0EB]" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="font-editorial text-3xl text-[#F5F0EB]">{currentUser.name}</h1>
              {currentUser.role === 'admin' && (
                <span className="px-2 py-0.5 text-[10px] uppercase tracking-wider bg-[#C5A16A]/20 text-[#C5A16A] border border-[#C5A16A]/40 rounded">
                  Admin Demo
                </span>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#89848A]">
              <span className="truncate">{currentUser.email}</span>
              <span className="whitespace-nowrap">{currentUser.phone}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {currentUser.role === 'admin' && (
            <Link
              to="/admin"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-[#C5A16A]/15 border border-[#C5A16A]/40 text-[#C5A16A] text-xs font-medium"
            >
              <ShieldCheck className="w-4 h-4" />
              {copy.adminDash}
            </Link>
          )}
          <button
            onClick={signOut}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-[#111013] border border-[#2E282F] hover:border-[#641E32] text-xs text-[#89848A] hover:text-[#F5F0EB]"
          >
            <LogOut className="w-4 h-4" />
            {copy.signOut}
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1.5 sm:gap-2 border-b border-[#2E282F] pb-3 overflow-x-auto no-scrollbar">
        <button
          onClick={() => setActiveTab('tickets')}
          className={`inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-2 rounded text-xs font-medium whitespace-nowrap shrink-0 ${
            activeTab === 'tickets'
              ? 'bg-[#641E32] text-[#F5F0EB]'
              : 'text-[#89848A] hover:text-[#F5F0EB]'
          }`}
        >
          <Ticket className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          {copy.tickets} ({userBookings.length})
        </button>
        <button
          onClick={() => setActiveTab('saved')}
          className={`inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-2 rounded text-xs font-medium whitespace-nowrap shrink-0 ${
            activeTab === 'saved'
              ? 'bg-[#641E32] text-[#F5F0EB]'
              : 'text-[#89848A] hover:text-[#F5F0EB]'
          }`}
        >
          <Bookmark className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          {copy.saved} ({savedMovies.length})
        </button>
        <button
          onClick={() => setActiveTab('settings')}
          className={`inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-2 rounded text-xs font-medium whitespace-nowrap shrink-0 ${
            activeTab === 'settings'
              ? 'bg-[#641E32] text-[#F5F0EB]'
              : 'text-[#89848A] hover:text-[#F5F0EB]'
          }`}
        >
          <Settings className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          {copy.settings}
        </button>
      </div>

      {/* Tab Content */}
      {activeTab === 'tickets' && (
        <div className="space-y-4">
          {userBookings.length === 0 ? (
            <div className="bg-[#191619] border border-[#2E282F] rounded-lg p-12 text-center space-y-3">
              <p className="font-editorial text-2xl text-[#F5F0EB]">{copy.noBookings}</p>
              <p className="text-sm text-[#89848A]">{copy.noBookingsSub}</p>
              <Link
                to="/booking"
                className="inline-block bg-[#641E32] text-[#F5F0EB] px-6 py-2.5 rounded text-xs font-medium"
              >
                {copy.bookNow}
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {userBookings.map((bk) => {
                const movie = movies.find((m) => m.id === bk.movieId);
                const hall = halls.find((h) => h.id === bk.hallId);
                return (
                  <div
                    key={bk.id}
                    className="bg-[#191619] border border-[#2E282F] rounded-lg p-5 flex items-center justify-between gap-4"
                  >
                    <div className="space-y-1.5">
                      <span className="font-mono text-xs text-[#C5A16A]">{bk.referenceCode}</span>
                      <h3 className="font-editorial text-2xl text-[#F5F0EB]">
                        {movie ? getMovieTitle(movie) : 'Screening'}
                      </h3>
                      <p className="text-xs text-[#89848A]">
                        {hall?.name} · {bk.date} · {bk.time}
                      </p>
                      <p className="text-xs text-[#F5F0EB]">
                        {copy.seatsLbl}: {bk.seats.map((s) => `${s.row}-${s.number}`).join(', ')} ·{' '}
                        <span className="text-[#C5A16A] font-semibold">
                          {bk.totalPriceKgs} {t('currency')}
                        </span>
                      </p>
                    </div>
                    <Link
                      to={`/ticket/${bk.id}`}
                      className="shrink-0 inline-flex items-center gap-1.5 px-4 py-2.5 rounded bg-[#641E32] hover:bg-[#7E2740] text-[#F5F0EB] text-xs font-medium"
                    >
                      <QrCode className="w-4 h-4 text-[#C5A16A]" />
                      {copy.viewTicket}
                    </Link>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {activeTab === 'saved' && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5">
          {savedMovies.map((m) => (
            <MovieCard key={m.id} movie={m} />
          ))}
        </div>
      )}

      {activeTab === 'settings' && (
        <div className="max-w-lg bg-[#191619] border border-[#2E282F] rounded-lg p-6 space-y-4">
          <h3 className="font-editorial text-2xl text-[#F5F0EB]">{copy.profileTitle}</h3>
          <div>
            <label className="block text-xs text-[#89848A] mb-1">{copy.dispName}</label>
            <input
              type="text"
              value={currentUser.name}
              onChange={(e) => updateProfile({ name: e.target.value })}
              className="w-full bg-[#111013] border border-[#2E282F] rounded px-3 py-2 text-sm text-[#F5F0EB]"
            />
          </div>
          <div>
            <label className="block text-xs text-[#89848A] mb-1">{copy.phoneLbl}</label>
            <input
              type="text"
              value={currentUser.phone}
              onChange={(e) => updateProfile({ phone: e.target.value })}
              className="w-full bg-[#111013] border border-[#2E282F] rounded px-3 py-2 text-sm text-[#F5F0EB]"
            />
          </div>
        </div>
      )}
    </div>
  );
};
