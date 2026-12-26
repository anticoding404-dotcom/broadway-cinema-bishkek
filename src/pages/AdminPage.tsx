import React, { useState } from 'react';
import {
  ShieldCheck,
  Film,
  Calendar,
  Armchair,
  Ticket,
  Users,
  Popcorn,
  Plus,
  Trash2,
  Star,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Movie, Session, FoodItem, MovieStatus } from '../types/cinema';
import { availableDates } from '../data/sessionsData';

type AdminTab = 'overview' | 'movies' | 'sessions' | 'halls' | 'bookings' | 'users' | 'food';

export const AdminPage: React.FC = () => {
  const {
    currentUser,
    signInDemo,
    movies,
    addMovie,
    updateMovie,
    deleteMovie,
    sessions,
    addSession,
    deleteSession,
    halls,
    updateHall,
    bookings,
    allUsers,
    foodItems,
    addFoodItem,
    deleteFoodItem,
    resetDemoData,
    t,
    language,
    getMovieTitle,
  } = useApp();

  const copy = {
    RU: {
      lockedTitle: 'Панель администратора (Демо)',
      lockedSub: 'Доступ ограничен демо-аккаунтом администратора. Войдите в демо-режим, чтобы управлять премьерами, сеансами, залами и баром.',
      signInAdmin: 'Войти как Демо-Админ',
      center: 'Broadway Cinema Бишкек · Центр управления',
      title: 'Админ-панель',
      resetBtn: 'Сбросить демо-данные',
      overview: 'Обзор',
      movies: 'Премьеры и фильмы',
      sessions: 'Сеансы',
      halls: 'Залы и 3D',
      bookings: 'Брони',
      users: 'Пользователи',
      food: 'Кино-бар',
      statMovies: 'Всего фильмов',
      statSessions: 'Активные сеансы',
      statBookings: 'Демо-брони',
      statRev: 'Демо-выручка',
      addMovieTitle: 'Добавить новую премьеру',
      addMovieBtn: 'Добавить фильм',
      addSessionTitle: 'Назначить новый сеанс',
      addSessionBtn: 'Добавить сеанс',
      addItem: 'Добавить в меню',
      noBookings: 'Бронирований пока нет.',
      heroBadge: 'В Hero',
      toggleStatus: 'Сменить статус',
      filterAll: 'Все фильмы',
    },
    KG: {
      lockedTitle: 'Админ панели (Демо)',
      lockedSub: 'Бул бөлүм демо-администратор үчүн гана. Тасмаларды жана сеанстарды башкаруу үчүн кириңиз.',
      signInAdmin: 'Демо-Админ болуп кирүү',
      center: 'Broadway Cinema Бишкек · Башкаруу борбору',
      title: 'Админ панели',
      resetBtn: 'Баштапкы абалга келтирүү',
      overview: 'Сереп',
      movies: 'Тасмалар',
      sessions: 'Сеанстар',
      halls: 'Залдар жана 3D',
      bookings: 'Брондор',
      users: 'Колдонуучулар',
      food: 'Кино-бар',
      statMovies: 'Тасмалар',
      statSessions: 'Сеанстар',
      statBookings: 'Брондор',
      statRev: 'Демо-киреше',
      addMovieTitle: 'Жаңы премьера кошуу',
      addMovieBtn: 'Тасма кошуу',
      addSessionTitle: 'Жаңы сеанс кошуу',
      addSessionBtn: 'Сеанс кошуу',
      addItem: 'Менюга кошуу',
      noBookings: 'Брондор азырынча жок.',
      heroBadge: 'Hero-го',
      toggleStatus: 'Статусту өзгөртүү',
      filterAll: 'Бардык тасмалар',
    },
    EN: {
      lockedTitle: 'Admin Route Protected (Demo)',
      lockedSub: 'Restricted to demo admin accounts. Sign in below to manage premieres, sessions, halls, and food.',
      signInAdmin: 'Sign In as Demo Admin',
      center: 'Broadway Cinema Bishkek · Control Center',
      title: 'Admin Dashboard',
      resetBtn: 'Reset Demo Data',
      overview: 'Overview',
      movies: 'Movies',
      sessions: 'Sessions',
      halls: 'Halls & 3D',
      bookings: 'Bookings',
      users: 'Users',
      food: 'Food Menu',
      statMovies: 'Total Movies',
      statSessions: 'Active Sessions',
      statBookings: 'Demo Bookings',
      statRev: 'Demo Revenue',
      addMovieTitle: 'Add New Premiere',
      addMovieBtn: 'Add Movie',
      addSessionTitle: 'Schedule New Session',
      addSessionBtn: 'Add Session',
      addItem: 'Add Item',
      noBookings: 'No demo bookings recorded yet.',
      heroBadge: 'In Hero',
      toggleStatus: 'Toggle Status',
      filterAll: 'All Movies',
    },
  }[language];

  const [tab, setTab] = useState<AdminTab>('overview');

  // Rich Premiere Form State
  const [newTitleRu, setNewTitleRu] = useState('');
  const [newTitleEn, setNewTitleEn] = useState('');
  const [newGenre, setNewGenre] = useState('Action');
  const [newDuration, setNewDuration] = useState(125);
  const [newAge, setNewAge] = useState<Movie['ageRating']>('12+');
  const [newStatus, setNewStatus] = useState<MovieStatus>('now_showing');
  const [newDirector, setNewDirector] = useState('');
  const [newPosterUrl, setNewPosterUrl] = useState('');
  const [newTrailerYt, setNewTrailerYt] = useState('gNtfTK9uoAo');
  const [newTrailerMp4, setNewTrailerMp4] = useState('');
  const [newSynopsis, setNewSynopsis] = useState('');
  const [newFeatured, setNewFeatured] = useState(true);

  // Rich Session Form State
  const [sesMovieId, setSesMovieId] = useState(movies[0]?.id || '');
  const [sesHallId, setSesHallId] = useState(halls[0]?.id || '');
  const [sesDate, setSesDate] = useState(availableDates[0]);
  const [sesTime, setSesTime] = useState('20:30');
  const [sesFormat, setSesFormat] = useState<Session['format']>('2D');
  const [sesLang, setSesLang] = useState<Session['language']>('RU');
  const [sesPriceStd, setSesPriceStd] = useState(halls[0]?.basePriceKgs || 420);
  const [sesPriceVip, setSesPriceVip] = useState(halls[0]?.vipPriceKgs || 680);
  const [sesFilterMovie, setSesFilterMovie] = useState('all');

  // Food Form State
  const [foodName, setFoodName] = useState('');
  const [foodPrice, setFoodPrice] = useState(250);
  const [foodCat, setFoodCat] = useState<FoodItem['category']>('snacks');

  if (!currentUser || currentUser.role !== 'admin') {
    return (
      <div className="max-w-lg mx-auto px-4 py-20 text-center space-y-5 min-h-screen">
        <div className="w-14 h-14 rounded-full bg-[#641E32]/30 border border-[#C5A16A]/40 flex items-center justify-center mx-auto">
          <ShieldCheck className="w-7 h-7 text-[#C5A16A]" />
        </div>
        <h1 className="font-editorial text-4xl text-[#F5F0EB]">{copy.lockedTitle}</h1>
        <p className="text-sm text-[#89848A]">{copy.lockedSub}</p>
        <button
          onClick={() => signInDemo('admin@broadway-demo.kg', 'admin')}
          className="bg-[#641E32] hover:bg-[#7E2740] text-[#F5F0EB] px-6 py-3 rounded text-sm font-medium border border-[#C5A16A]/30"
        >
          {copy.signInAdmin}
        </button>
      </div>
    );
  }

  const demoRevenue = bookings.reduce((sum, b) => sum + b.totalPriceKgs, 0);

  const handleHallSelectInSession = (hallId: string) => {
    setSesHallId(hallId);
    const h = halls.find((item) => item.id === hallId);
    if (h) {
      setSesPriceStd(h.basePriceKgs);
      setSesPriceVip(h.vipPriceKgs);
      if (h.id === 'vip-hall') setSesFormat('VIP');
    }
  };

  const handleAddMovie = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitleRu.trim()) return;
    const poster =
      newPosterUrl.trim() ||
      'https://cdn.p24.app/r/ps/kg/46/4631b0a7-9407-4bb5-a47f-e03637cce188/783e2cab-e899-4370-a17e-903fa737e0c4.jpg';
    const movie: Movie = {
      id: `mov-${Date.now()}`,
      title: newTitleEn.trim() || newTitleRu.trim(),
      titleRu: newTitleRu.trim(),
      titleKg: newTitleRu.trim(),
      genre: newGenre.split(',').map((g) => g.trim()).filter(Boolean),
      durationMin: Number(newDuration) || 120,
      ageRating: newAge,
      rating: 8.5,
      releaseDate: availableDates[0],
      director: newDirector.trim() || 'Broadway Premiere',
      cast: ['Premiere Cast'],
      synopsis: newSynopsis.trim() || 'Added via Broadway Cinema Admin Dashboard.',
      synopsisRu: newSynopsis.trim() || 'Премьера добавлена через панель администратора Broadway Cinema.',
      synopsisKg: newSynopsis.trim() || 'Broadway Cinema админ панели аркылуу кошулду.',
      posterUrl: poster,
      backdropUrl: poster,
      trailerYoutubeId: newTrailerYt.trim() || 'gNtfTK9uoAo',
      trailerMp4Url: newTrailerMp4.trim() || undefined,
      status: newStatus,
      featured: newFeatured,
      popular: true,
      recommended: true,
    };
    addMovie(movie);
    setNewTitleRu('');
    setNewTitleEn('');
    setNewDirector('');
    setNewPosterUrl('');
    setNewTrailerMp4('');
    setNewSynopsis('');
  };

  const handleAddSession = (e: React.FormEvent) => {
    e.preventDefault();
    const hall = halls.find((h) => h.id === sesHallId) || halls[0];
    const ses: Session = {
      id: `ses-${Date.now()}`,
      movieId: sesMovieId,
      hallId: hall.id,
      date: sesDate,
      time: sesTime,
      format: sesFormat,
      language: sesLang,
      priceStandard: Number(sesPriceStd) || hall.basePriceKgs,
      priceVip: Number(sesPriceVip) || hall.vipPriceKgs,
      occupiedSeats: [],
    };
    addSession(ses);
  };

  const handleAddFood = (e: React.FormEvent) => {
    e.preventDefault();
    if (!foodName.trim()) return;
    addFoodItem({
      id: `food-${Date.now()}`,
      name: foodName,
      nameRu: foodName,
      nameKg: foodName,
      category: foodCat,
      description: 'Added via Demo Admin Dashboard.',
      priceKgs: Number(foodPrice) || 200,
      size: 'Standard',
      imageUrl: 'https://images.unsplash.com/photo-1578849278619-e73505e9610f?auto=format&fit=crop&w=600&q=80',
    });
    setFoodName('');
  };

  const tabs: { id: AdminTab; label: string; icon: React.ReactNode }[] = [
    { id: 'overview', label: copy.overview, icon: <ShieldCheck className="w-4 h-4" /> },
    { id: 'movies', label: copy.movies, icon: <Film className="w-4 h-4" /> },
    { id: 'sessions', label: copy.sessions, icon: <Calendar className="w-4 h-4" /> },
    { id: 'halls', label: copy.halls, icon: <Armchair className="w-4 h-4" /> },
    { id: 'bookings', label: copy.bookings, icon: <Ticket className="w-4 h-4" /> },
    { id: 'users', label: copy.users, icon: <Users className="w-4 h-4" /> },
    { id: 'food', label: copy.food, icon: <Popcorn className="w-4 h-4" /> },
  ];

  const visibleSessions =
    sesFilterMovie === 'all'
      ? sessions
      : sessions.filter((s) => s.movieId === sesFilterMovie);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 min-h-screen space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="text-xs uppercase tracking-widest text-[#C5A16A]">{copy.center}</span>
          <h1 className="font-editorial text-4xl text-[#F5F0EB] mt-1">{copy.title}</h1>
        </div>
        <button
          onClick={resetDemoData}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded bg-[#191619] border border-[#2E282F] hover:border-[#C5A16A] text-xs text-[#89848A] hover:text-[#F5F0EB] transition-colors"
        >
          <RotateCcw className="w-3.5 h-3.5 text-[#C5A16A]" />
          {copy.resetBtn}
        </button>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-[#2E282F] pb-3">
        {tabs.map((tb) => (
          <button
            key={tb.id}
            onClick={() => setTab(tb.id)}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded text-xs font-medium transition-colors ${
              tab === tb.id
                ? 'bg-[#641E32] text-[#F5F0EB]'
                : 'bg-[#191619] text-[#89848A] hover:text-[#F5F0EB] border border-[#2E282F]'
            }`}
          >
            {tb.icon}
            {tb.label}
          </button>
        ))}
      </div>

      {/* OVERVIEW */}
      {tab === 'overview' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <div className="bg-[#191619] border border-[#2E282F] rounded-lg p-6">
            <span className="text-xs text-[#89848A]">{copy.statMovies}</span>
            <p className="text-3xl font-semibold text-[#F5F0EB] mt-2">{movies.length}</p>
          </div>
          <div className="bg-[#191619] border border-[#2E282F] rounded-lg p-6">
            <span className="text-xs text-[#89848A]">{copy.statSessions}</span>
            <p className="text-3xl font-semibold text-[#F5F0EB] mt-2">{sessions.length}</p>
          </div>
          <div className="bg-[#191619] border border-[#2E282F] rounded-lg p-6">
            <span className="text-xs text-[#89848A]">{copy.statBookings}</span>
            <p className="text-3xl font-semibold text-[#C5A16A] mt-2">{bookings.length}</p>
          </div>
          <div className="bg-[#191619] border border-[#2E282F] rounded-lg p-6">
            <span className="text-xs text-[#89848A]">{copy.statRev}</span>
            <p className="text-3xl font-semibold text-[#F5F0EB] mt-2">
              {demoRevenue} {t('currency')}
            </p>
          </div>
        </div>
      )}

      {/* MOVIES & PREMIERES CRUD */}
      {tab === 'movies' && (
        <div className="space-y-6">
          <form
            onSubmit={handleAddMovie}
            className="bg-[#191619] border border-[#2E282F] rounded-lg p-5 space-y-4"
          >
            <h2 className="font-editorial text-2xl text-[#F5F0EB] flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-[#C5A16A]" />
              {copy.addMovieTitle}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div>
                <label className="text-xs text-[#89848A] block mb-1">Название (RU/KG) *</label>
                <input
                  type="text"
                  required
                  value={newTitleRu}
                  onChange={(e) => setNewTitleRu(e.target.value)}
                  placeholder="Напр. Бейиш 2"
                  className="w-full bg-[#111013] border border-[#2E282F] rounded px-3 py-2 text-sm text-[#F5F0EB]"
                />
              </div>
              <div>
                <label className="text-xs text-[#89848A] block mb-1">Title (EN)</label>
                <input
                  type="text"
                  value={newTitleEn}
                  onChange={(e) => setNewTitleEn(e.target.value)}
                  placeholder="Optional English title"
                  className="w-full bg-[#111013] border border-[#2E282F] rounded px-3 py-2 text-sm text-[#F5F0EB]"
                />
              </div>
              <div>
                <label className="text-xs text-[#89848A] block mb-1">Жанр (через запятую)</label>
                <input
                  type="text"
                  value={newGenre}
                  onChange={(e) => setNewGenre(e.target.value)}
                  placeholder="Drama, Action, Kyrgyzstan"
                  className="w-full bg-[#111013] border border-[#2E282F] rounded px-3 py-2 text-sm text-[#F5F0EB]"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-xs text-[#89848A] block mb-1">Мин.</label>
                  <input
                    type="number"
                    value={newDuration}
                    onChange={(e) => setNewDuration(Number(e.target.value))}
                    className="w-full bg-[#111013] border border-[#2E282F] rounded px-3 py-2 text-sm text-[#F5F0EB]"
                  />
                </div>
                <div>
                  <label className="text-xs text-[#89848A] block mb-1">Возраст</label>
                  <select
                    value={newAge}
                    onChange={(e) => setNewAge(e.target.value as Movie['ageRating'])}
                    className="w-full bg-[#111013] border border-[#2E282F] rounded px-2 py-2 text-sm text-[#F5F0EB]"
                  >
                    {['0+', '6+', '12+', '16+', '18+'].map((a) => (
                      <option key={a} value={a}>{a}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="text-xs text-[#89848A] block mb-1">Режиссёр</label>
                <input
                  type="text"
                  value={newDirector}
                  onChange={(e) => setNewDirector(e.target.value)}
                  placeholder="Руслан Акун"
                  className="w-full bg-[#111013] border border-[#2E282F] rounded px-3 py-2 text-sm text-[#F5F0EB]"
                />
              </div>
              <div>
                <label className="text-xs text-[#89848A] block mb-1">Статус</label>
                <select
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value as MovieStatus)}
                  className="w-full bg-[#111013] border border-[#2E282F] rounded px-3 py-2 text-sm text-[#F5F0EB]"
                >
                  <option value="now_showing">Сейчас в кино</option>
                  <option value="coming_soon">Скоро</option>
                </select>
              </div>
              <div>
                <label className="text-xs text-[#89848A] block mb-1">URL постера</label>
                <input
                  type="url"
                  value={newPosterUrl}
                  onChange={(e) => setNewPosterUrl(e.target.value)}
                  placeholder="https://..."
                  className="w-full bg-[#111013] border border-[#2E282F] rounded px-3 py-2 text-sm text-[#F5F0EB]"
                />
              </div>
              <div>
                <label className="text-xs text-[#89848A] block mb-1">YouTube ID / MP4 URL</label>
                <input
                  type="text"
                  value={newTrailerYt}
                  onChange={(e) => setNewTrailerYt(e.target.value)}
                  placeholder="gNtfTK9uoAo"
                  className="w-full bg-[#111013] border border-[#2E282F] rounded px-3 py-2 text-sm text-[#F5F0EB]"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <div className="flex flex-wrap items-center gap-4 text-xs text-[#F5F0EB]">
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={newFeatured}
                    onChange={(e) => setNewFeatured(e.target.checked)}
                    className="accent-[#641E32]"
                  />
                  Показать на главном баннере (Hero)
                </label>
              </div>
              <button
                type="submit"
                className="bg-[#641E32] hover:bg-[#7E2740] text-[#F5F0EB] px-5 py-2.5 rounded text-sm font-medium inline-flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4" /> {copy.addMovieBtn}
              </button>
            </div>
          </form>

          <div className="bg-[#191619] border border-[#2E282F] rounded-lg divide-y divide-[#2E282F]">
            {movies.map((m) => (
              <div key={m.id} className="p-4 flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src={m.posterUrl}
                    alt={m.titleRu}
                    className="w-10 h-14 object-cover rounded border border-[#2E282F] shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="font-editorial text-xl text-[#F5F0EB] truncate">
                      {getMovieTitle(m)}
                    </p>
                    <p className="text-xs text-[#89848A]">
                      {m.genre.join(', ')} · {m.durationMin} {t('min')} · {m.ageRating} ·{' '}
                      <span className={m.status === 'now_showing' ? 'text-[#52996C]' : 'text-[#C5A16A]'}>
                        {m.status === 'now_showing' ? 'В прокате' : 'Скоро'}
                      </span>
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => updateMovie({ ...m, featured: !m.featured })}
                    className={`px-2.5 py-1 rounded text-xs border inline-flex items-center gap-1 ${
                      m.featured
                        ? 'bg-[#C5A16A]/20 border-[#C5A16A] text-[#C5A16A]'
                        : 'bg-[#111013] border-[#2E282F] text-[#89848A]'
                    }`}
                  >
                    <Star className="w-3 h-3 fill-current" />
                    {copy.heroBadge}
                  </button>
                  <button
                    onClick={() =>
                      updateMovie({
                        ...m,
                        status: m.status === 'now_showing' ? 'coming_soon' : 'now_showing',
                      })
                    }
                    className="px-2.5 py-1 rounded text-xs bg-[#111013] border border-[#2E282F] text-[#F5F0EB] hover:border-[#C5A16A]"
                  >
                    {copy.toggleStatus}
                  </button>
                  <button
                    onClick={() => deleteMovie(m.id)}
                    className="p-2 text-[#89848A] hover:text-red-400"
                    title="Удалить фильм"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SESSIONS CRUD */}
      {tab === 'sessions' && (
        <div className="space-y-6">
          <form
            onSubmit={handleAddSession}
            className="bg-[#191619] border border-[#2E282F] rounded-lg p-5 space-y-4"
          >
            <h2 className="font-editorial text-2xl text-[#F5F0EB]">{copy.addSessionTitle}</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 items-end">
              <div>
                <label className="text-xs text-[#89848A] block mb-1">Фильм</label>
                <select
                  value={sesMovieId}
                  onChange={(e) => setSesMovieId(e.target.value)}
                  className="w-full bg-[#111013] border border-[#2E282F] rounded px-3 py-2 text-sm text-[#F5F0EB]"
                >
                  {movies.map((m) => (
                    <option key={m.id} value={m.id}>
                      {getMovieTitle(m)}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs text-[#89848A] block mb-1">Зал</label>
                <select
                  value={sesHallId}
                  onChange={(e) => handleHallSelectInSession(e.target.value)}
                  className="w-full bg-[#111013] border border-[#2E282F] rounded px-3 py-2 text-sm text-[#F5F0EB]"
                >
                  {halls.map((h) => (
                    <option key={h.id} value={h.id}>
                      {h.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs text-[#89848A] block mb-1">Дата</label>
                <input
                  type="date"
                  value={sesDate}
                  onChange={(e) => setSesDate(e.target.value)}
                  className="w-full bg-[#111013] border border-[#2E282F] rounded px-3 py-2 text-sm text-[#F5F0EB]"
                />
              </div>
              <div>
                <label className="text-xs text-[#89848A] block mb-1">Время</label>
                <input
                  type="time"
                  value={sesTime}
                  onChange={(e) => setSesTime(e.target.value)}
                  className="w-full bg-[#111013] border border-[#2E282F] rounded px-3 py-2 text-sm text-[#F5F0EB]"
                />
              </div>
              <div>
                <label className="text-xs text-[#89848A] block mb-1">Формат</label>
                <select
                  value={sesFormat}
                  onChange={(e) => setSesFormat(e.target.value as Session['format'])}
                  className="w-full bg-[#111013] border border-[#2E282F] rounded px-3 py-2 text-sm text-[#F5F0EB]"
                >
                  {['2D', '3D', 'Dolby Atmos', 'VIP', 'IMAX'].map((f) => (
                    <option key={f} value={f}>{f}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs text-[#89848A] block mb-1">Язык показа</label>
                <select
                  value={sesLang}
                  onChange={(e) => setSesLang(e.target.value as Session['language'])}
                  className="w-full bg-[#111013] border border-[#2E282F] rounded px-3 py-2 text-sm text-[#F5F0EB]"
                >
                  <option value="RU">RU</option>
                  <option value="KG">KG</option>
                  <option value="EN / Sub">EN / Sub</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-xs text-[#89848A] block mb-1">Цена (СОМ)</label>
                  <input
                    type="number"
                    value={sesPriceStd}
                    onChange={(e) => setSesPriceStd(Number(e.target.value))}
                    className="w-full bg-[#111013] border border-[#2E282F] rounded px-3 py-2 text-sm text-[#F5F0EB]"
                  />
                </div>
                <div>
                  <label className="text-xs text-[#89848A] block mb-1">VIP (СОМ)</label>
                  <input
                    type="number"
                    value={sesPriceVip}
                    onChange={(e) => setSesPriceVip(Number(e.target.value))}
                    className="w-full bg-[#111013] border border-[#2E282F] rounded px-3 py-2 text-sm text-[#F5F0EB]"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="bg-[#641E32] hover:bg-[#7E2740] text-[#F5F0EB] px-4 py-2 rounded text-sm font-medium inline-flex items-center justify-center gap-1.5"
              >
                <Plus className="w-4 h-4" /> {copy.addSessionBtn}
              </button>
            </div>
          </form>

          <div className="flex items-center gap-3">
            <select
              value={sesFilterMovie}
              onChange={(e) => setSesFilterMovie(e.target.value)}
              className="bg-[#191619] border border-[#2E282F] rounded px-3 py-2 text-xs text-[#F5F0EB]"
            >
              <option value="all">{copy.filterAll} ({sessions.length})</option>
              {movies.map((m) => (
                <option key={m.id} value={m.id}>{getMovieTitle(m)}</option>
              ))}
            </select>
          </div>

          <div className="bg-[#191619] border border-[#2E282F] rounded-lg divide-y divide-[#2E282F] max-h-[480px] overflow-y-auto">
            {visibleSessions.slice(0, 40).map((s) => {
              const m = movies.find((mv) => mv.id === s.movieId);
              const h = halls.find((hl) => hl.id === s.hallId);
              return (
                <div key={s.id} className="p-3.5 flex items-center justify-between text-sm">
                  <div>
                    <span className="text-[#F5F0EB] font-medium">{m ? getMovieTitle(m) : 'Movie'}</span>
                    <span className="text-xs text-[#89848A] ml-3">
                      {h?.name} · {s.date} {s.time} ({s.format}, {s.language}) · {s.priceStandard}/{s.priceVip} {t('currency')}
                    </span>
                  </div>
                  <button
                    onClick={() => deleteSession(s.id)}
                    className="p-1.5 text-[#89848A] hover:text-red-400"
                    title="Удалить сеанс"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* HALLS & 3D GEOMETRY */}
      {tab === 'halls' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {halls.map((h) => (
            <div key={h.id} className="bg-[#191619] border border-[#2E282F] rounded-lg p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-editorial text-2xl text-[#F5F0EB]">{h.name}</h3>
                <span className="text-xs text-[#C5A16A]">{h.capacity} мест</span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <div>
                  <label className="text-[#89848A] block mb-1">Стандарт (СОМ)</label>
                  <input
                    type="number"
                    value={h.basePriceKgs}
                    onChange={(e) =>
                      updateHall({ ...h, basePriceKgs: Number(e.target.value) || 0 })
                    }
                    className="w-full bg-[#111013] border border-[#2E282F] rounded px-3 py-2 text-[#F5F0EB]"
                  />
                </div>
                <div>
                  <label className="text-[#89848A] block mb-1">VIP (СОМ)</label>
                  <input
                    type="number"
                    value={h.vipPriceKgs}
                    onChange={(e) =>
                      updateHall({ ...h, vipPriceKgs: Number(e.target.value) || 0 })
                    }
                    className="w-full bg-[#111013] border border-[#2E282F] rounded px-3 py-2 text-[#F5F0EB]"
                  />
                </div>
                <div>
                  <label className="text-[#89848A] block mb-1">Экран (шир. м)</label>
                  <input
                    type="number"
                    step="0.5"
                    value={h.screenWidthMeters}
                    onChange={(e) =>
                      updateHall({ ...h, screenWidthMeters: Number(e.target.value) || 10 })
                    }
                    className="w-full bg-[#111013] border border-[#2E282F] rounded px-3 py-2 text-[#F5F0EB]"
                  />
                </div>
                <div>
                  <label className="text-[#89848A] block mb-1">Подъём ряда (м)</label>
                  <input
                    type="number"
                    step="0.02"
                    value={h.tierRiseMeters}
                    onChange={(e) =>
                      updateHall({ ...h, tierRiseMeters: Number(e.target.value) || 0.32 })
                    }
                    className="w-full bg-[#111013] border border-[#2E282F] rounded px-3 py-2 text-[#F5F0EB]"
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* BOOKINGS */}
      {tab === 'bookings' && (
        <div className="bg-[#191619] border border-[#2E282F] rounded-lg overflow-hidden">
          {bookings.length === 0 ? (
            <div className="p-10 text-center text-sm text-[#89848A]">{copy.noBookings}</div>
          ) : (
            <div className="divide-y divide-[#2E282F]">
              {bookings.map((b) => (
                <div key={b.id} className="p-4 flex flex-wrap items-center justify-between gap-3 text-sm">
                  <div>
                    <span className="font-mono text-xs text-[#C5A16A]">{b.referenceCode}</span>
                    <p className="text-[#F5F0EB] font-medium">
                      {b.userName} ({b.userEmail})
                    </p>
                    <p className="text-xs text-[#89848A]">
                      {b.date} {b.time} · {b.seats.map((s) => s.id).join(', ')}
                    </p>
                  </div>
                  <span className="text-[#C5A16A] font-semibold">
                    {b.totalPriceKgs} {t('currency')}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* USERS */}
      {tab === 'users' && (
        <div className="bg-[#191619] border border-[#2E282F] rounded-lg divide-y divide-[#2E282F]">
          {allUsers.map((u) => (
            <div key={u.id} className="p-4 flex items-center justify-between text-sm">
              <div>
                <p className="text-[#F5F0EB] font-medium">{u.name}</p>
                <p className="text-xs text-[#89848A]">{u.email}</p>
              </div>
              <span className="px-2.5 py-0.5 rounded text-xs uppercase bg-[#111013] border border-[#2E282F] text-[#C5A16A]">
                {u.role}
              </span>
            </div>
          ))}
        </div>
      )}

      {/* FOOD MENU */}
      {tab === 'food' && (
        <div className="space-y-6">
          <form
            onSubmit={handleAddFood}
            className="bg-[#191619] border border-[#2E282F] rounded-lg p-5 grid grid-cols-1 sm:grid-cols-4 gap-3 items-end"
          >
            <div>
              <label className="text-xs text-[#89848A] block mb-1">Название</label>
              <input
                type="text"
                required
                value={foodName}
                onChange={(e) => setFoodName(e.target.value)}
                placeholder="Напр. Трюфельный попкорн"
                className="w-full bg-[#111013] border border-[#2E282F] rounded px-3 py-2 text-sm text-[#F5F0EB]"
              />
            </div>
            <div>
              <label className="text-xs text-[#89848A] block mb-1">Категория</label>
              <select
                value={foodCat}
                onChange={(e) => setFoodCat(e.target.value as FoodItem['category'])}
                className="w-full bg-[#111013] border border-[#2E282F] rounded px-3 py-2 text-sm text-[#F5F0EB]"
              >
                <option value="popcorn">Попкорн</option>
                <option value="drinks">Напитки</option>
                <option value="snacks">Снэки</option>
                <option value="combos">Комбо</option>
              </select>
            </div>
            <div>
              <label className="text-xs text-[#89848A] block mb-1">Цена ({t('currency')})</label>
              <input
                type="number"
                value={foodPrice}
                onChange={(e) => setFoodPrice(Number(e.target.value))}
                className="w-full bg-[#111013] border border-[#2E282F] rounded px-3 py-2 text-sm text-[#F5F0EB]"
              />
            </div>
            <button
              type="submit"
              className="bg-[#641E32] hover:bg-[#7E2740] text-[#F5F0EB] px-4 py-2 rounded text-sm font-medium inline-flex items-center justify-center gap-1.5"
            >
              <Plus className="w-4 h-4" /> {copy.addItem}
            </button>
          </form>

          <div className="bg-[#191619] border border-[#2E282F] rounded-lg divide-y divide-[#2E282F]">
            {foodItems.map((f) => (
              <div key={f.id} className="p-4 flex items-center justify-between text-sm">
                <div>
                  <p className="text-[#F5F0EB] font-medium">{f.nameRu || f.name}</p>
                  <p className="text-xs text-[#89848A]">
                    {f.category} · {f.priceKgs} {t('currency')}
                  </p>
                </div>
                <button
                  onClick={() => deleteFoodItem(f.id)}
                  className="p-1.5 text-[#89848A] hover:text-red-400"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
