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
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Movie, Session, FoodItem } from '../types/cinema';
import { availableDates } from '../data/sessionsData';

type AdminTab = 'overview' | 'movies' | 'sessions' | 'halls' | 'bookings' | 'users' | 'food';

export const AdminPage: React.FC = () => {
  const {
    currentUser,
    signInDemo,
    movies,
    addMovie,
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
    t,
    language,
  } = useApp();

  const copy = {
    RU: {
      lockedTitle: 'Панель администратора (Демо)',
      lockedSub: 'Доступ ограничен демо-аккаунтом администратора. Войдите в демо-режим, чтобы управлять фильмами, сеансами, залами и баром.',
      signInAdmin: 'Войти как Демо-Админ',
      center: 'Broadway Cinema Бишкек · Центр управления (Демо)',
      title: 'Админ-панель',
      overview: 'Обзор',
      movies: 'Фильмы',
      sessions: 'Сеансы',
      halls: 'Залы и места',
      bookings: 'Брони',
      users: 'Пользователи',
      food: 'Кино-бар',
      statMovies: 'Всего фильмов',
      statSessions: 'Активные сеансы',
      statBookings: 'Демо-брони',
      statRev: 'Демо-выручка',
      addMovie: 'Добавить фильм',
      addSession: 'Добавить сеанс',
      addItem: 'Добавить позицию',
      noBookings: 'Бронирований пока нет.',
    },
    KG: {
      lockedTitle: 'Админ панели (Демо)',
      lockedSub: 'Бул бөлүм демо-администратор үчүн гана. Тасмаларды жана залдарды башкаруу үчүн кириңиз.',
      signInAdmin: 'Демо-Админ болуп кирүү',
      center: 'Broadway Cinema Бишкек · Башкаруу борбору',
      title: 'Админ панели',
      overview: 'Сереп',
      movies: 'Тасмалар',
      sessions: 'Сеанстар',
      halls: 'Залдар',
      bookings: 'Брондор',
      users: 'Колдонуучулар',
      food: 'Кино-бар',
      statMovies: 'Тасмалар',
      statSessions: 'Сеанстар',
      statBookings: 'Брондор',
      statRev: 'Демо-киреше',
      addMovie: 'Тасма кошуу',
      addSession: 'Сеанс кошуу',
      addItem: 'Позиция кошуу',
      noBookings: 'Брондор азырынча жок.',
    },
    EN: {
      lockedTitle: 'Admin Route Protected (Demo)',
      lockedSub: 'This administrative dashboard is restricted to demo admin accounts. Switch to the Demo Admin account below to manage movies, sessions, halls, and food.',
      signInAdmin: 'Sign In as Demo Admin',
      center: 'Broadway Cinema Bishkek · Demo Control Center',
      title: 'Admin Dashboard',
      overview: 'Overview',
      movies: 'Movies',
      sessions: 'Sessions',
      halls: 'Halls & Seats',
      bookings: 'Bookings',
      users: 'Users',
      food: 'Food Menu',
      statMovies: 'Total Movies',
      statSessions: 'Active Sessions',
      statBookings: 'Demo Bookings',
      statRev: 'Demo Revenue',
      addMovie: 'Add Movie',
      addSession: 'Add Session',
      addItem: 'Add Item',
      noBookings: 'No demo bookings recorded yet.',
    },
  }[language];

  const [tab, setTab] = useState<AdminTab>('overview');

  // New Movie Form state
  const [newTitle, setNewTitle] = useState('');
  const [newGenre, setNewGenre] = useState('Drama');
  const [newDuration, setNewDuration] = useState(135);
  const [newDirector, setNewDirector] = useState('');

  // New Session Form state
  const [sesMovieId, setSesMovieId] = useState(movies[0]?.id || '');
  const [sesHallId, setSesHallId] = useState(halls[0]?.id || '');
  const [sesDate, setSesDate] = useState(availableDates[0]);
  const [sesTime, setSesTime] = useState('20:30');

  // New Food Form state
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

  const handleAddMovie = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    const movie: Movie = {
      id: `mov-${Date.now()}`,
      title: newTitle,
      titleRu: newTitle,
      titleKg: newTitle,
      genre: [newGenre],
      durationMin: Number(newDuration) || 120,
      ageRating: '12+',
      rating: 8.0,
      releaseDate: availableDates[0],
      director: newDirector || 'Guest Director',
      cast: ['Ensemble Cast'],
      synopsis: 'Added via Broadway Cinema Demo Admin Dashboard.',
      synopsisRu: 'Добавлено через демо-панель администратора Broadway Cinema.',
      synopsisKg: 'Broadway Cinema демо админ панели аркылуу кошулду.',
      posterUrl: 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=800&q=80',
      backdropUrl: 'https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?auto=format&fit=crop&w=1600&q=80',
      trailerYoutubeId: 'Way9Dexny3w',
      status: 'now_showing',
      popular: true,
    };
    addMovie(movie);
    setNewTitle('');
    setNewDirector('');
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
      format: hall.id === 'vip-hall' ? 'VIP' : '2D',
      language: 'RU',
      priceStandard: hall.basePriceKgs,
      priceVip: hall.vipPriceKgs,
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

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 min-h-screen space-y-8">
      <div>
        <span className="text-xs uppercase tracking-widest text-[#C5A16A]">{copy.center}</span>
        <h1 className="font-editorial text-4xl text-[#F5F0EB] mt-1">{copy.title}</h1>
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

      {/* MOVIES CRUD */}
      {tab === 'movies' && (
        <div className="space-y-6">
          <form
            onSubmit={handleAddMovie}
            className="bg-[#191619] border border-[#2E282F] rounded-lg p-5 grid grid-cols-1 sm:grid-cols-5 gap-3 items-end"
          >
            <div className="sm:col-span-2">
              <label className="text-xs text-[#89848A] block mb-1">Movie Title</label>
              <input
                type="text"
                required
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="e.g. The Brutalist"
                className="w-full bg-[#111013] border border-[#2E282F] rounded px-3 py-2 text-sm text-[#F5F0EB]"
              />
            </div>
            <div>
              <label className="text-xs text-[#89848A] block mb-1">Genre</label>
              <input
                type="text"
                value={newGenre}
                onChange={(e) => setNewGenre(e.target.value)}
                className="w-full bg-[#111013] border border-[#2E282F] rounded px-3 py-2 text-sm text-[#F5F0EB]"
              />
            </div>
            <div>
              <label className="text-xs text-[#89848A] block mb-1">Duration (min)</label>
              <input
                type="number"
                value={newDuration}
                onChange={(e) => setNewDuration(Number(e.target.value))}
                className="w-full bg-[#111013] border border-[#2E282F] rounded px-3 py-2 text-sm text-[#F5F0EB]"
              />
            </div>
            <button
              type="submit"
              className="bg-[#641E32] hover:bg-[#7E2740] text-[#F5F0EB] px-4 py-2 rounded text-sm font-medium inline-flex items-center justify-center gap-1.5"
            >
              <Plus className="w-4 h-4" /> Add Movie
            </button>
          </form>

          <div className="bg-[#191619] border border-[#2E282F] rounded-lg divide-y divide-[#2E282F]">
            {movies.map((m) => (
              <div key={m.id} className="p-4 flex items-center justify-between gap-4">
                <div>
                  <p className="font-editorial text-xl text-[#F5F0EB]">{m.title}</p>
                  <p className="text-xs text-[#89848A]">
                    {m.genre.join(', ')} · {m.durationMin} min · {m.status}
                  </p>
                </div>
                <button
                  onClick={() => deleteMovie(m.id)}
                  className="p-2 text-[#89848A] hover:text-red-400"
                  title="Delete movie"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SESSIONS */}
      {tab === 'sessions' && (
        <div className="space-y-6">
          <form
            onSubmit={handleAddSession}
            className="bg-[#191619] border border-[#2E282F] rounded-lg p-5 grid grid-cols-1 sm:grid-cols-5 gap-3 items-end"
          >
            <div>
              <label className="text-xs text-[#89848A] block mb-1">Movie</label>
              <select
                value={sesMovieId}
                onChange={(e) => setSesMovieId(e.target.value)}
                className="w-full bg-[#111013] border border-[#2E282F] rounded px-3 py-2 text-sm text-[#F5F0EB]"
              >
                {movies.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.title}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs text-[#89848A] block mb-1">Hall</label>
              <select
                value={sesHallId}
                onChange={(e) => setSesHallId(e.target.value)}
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
              <label className="text-xs text-[#89848A] block mb-1">Date</label>
              <input
                type="date"
                value={sesDate}
                onChange={(e) => setSesDate(e.target.value)}
                className="w-full bg-[#111013] border border-[#2E282F] rounded px-3 py-2 text-sm text-[#F5F0EB]"
              />
            </div>
            <div>
              <label className="text-xs text-[#89848A] block mb-1">Time</label>
              <input
                type="time"
                value={sesTime}
                onChange={(e) => setSesTime(e.target.value)}
                className="w-full bg-[#111013] border border-[#2E282F] rounded px-3 py-2 text-sm text-[#F5F0EB]"
              />
            </div>
            <button
              type="submit"
              className="bg-[#641E32] hover:bg-[#7E2740] text-[#F5F0EB] px-4 py-2 rounded text-sm font-medium inline-flex items-center justify-center gap-1.5"
            >
              <Plus className="w-4 h-4" /> Add Session
            </button>
          </form>

          <div className="bg-[#191619] border border-[#2E282F] rounded-lg divide-y divide-[#2E282F] max-h-[480px] overflow-y-auto">
            {sessions.slice(0, 30).map((s) => {
              const m = movies.find((mv) => mv.id === s.movieId);
              const h = halls.find((hl) => hl.id === s.hallId);
              return (
                <div key={s.id} className="p-3.5 flex items-center justify-between text-sm">
                  <div>
                    <span className="text-[#F5F0EB] font-medium">{m?.title}</span>
                    <span className="text-xs text-[#89848A] ml-3">
                      {h?.name} · {s.date} {s.time} ({s.format})
                    </span>
                  </div>
                  <button
                    onClick={() => deleteSession(s.id)}
                    className="p-1.5 text-[#89848A] hover:text-red-400"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* HALLS & SEATS */}
      {tab === 'halls' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {halls.map((h) => (
            <div key={h.id} className="bg-[#191619] border border-[#2E282F] rounded-lg p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-editorial text-2xl text-[#F5F0EB]">{h.name}</h3>
                <span className="text-xs text-[#C5A16A]">{h.capacity} seats</span>
              </div>
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="text-[#89848A] block mb-1">Standard Price (KGS)</label>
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
                  <label className="text-[#89848A] block mb-1">VIP Price (KGS)</label>
                  <input
                    type="number"
                    value={h.vipPriceKgs}
                    onChange={(e) =>
                      updateHall({ ...h, vipPriceKgs: Number(e.target.value) || 0 })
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
            <div className="p-10 text-center text-sm text-[#89848A]">
              No demo bookings recorded yet.
            </div>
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
                      {b.date} {b.time} · Seats: {b.seats.map((s) => s.id).join(', ')}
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
              <label className="text-xs text-[#89848A] block mb-1">Item Name</label>
              <input
                type="text"
                required
                value={foodName}
                onChange={(e) => setFoodName(e.target.value)}
                placeholder="e.g. Truffle Popcorn"
                className="w-full bg-[#111013] border border-[#2E282F] rounded px-3 py-2 text-sm text-[#F5F0EB]"
              />
            </div>
            <div>
              <label className="text-xs text-[#89848A] block mb-1">Category</label>
              <select
                value={foodCat}
                onChange={(e) => setFoodCat(e.target.value as FoodItem['category'])}
                className="w-full bg-[#111013] border border-[#2E282F] rounded px-3 py-2 text-sm text-[#F5F0EB]"
              >
                <option value="popcorn">Popcorn</option>
                <option value="drinks">Drinks</option>
                <option value="snacks">Snacks</option>
                <option value="combos">Combos</option>
              </select>
            </div>
            <div>
              <label className="text-xs text-[#89848A] block mb-1">Price (KGS)</label>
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
              <Plus className="w-4 h-4" /> Add Item
            </button>
          </form>

          <div className="bg-[#191619] border border-[#2E282F] rounded-lg divide-y divide-[#2E282F]">
            {foodItems.map((f) => (
              <div key={f.id} className="p-4 flex items-center justify-between text-sm">
                <div>
                  <p className="text-[#F5F0EB] font-medium">{f.name}</p>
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
