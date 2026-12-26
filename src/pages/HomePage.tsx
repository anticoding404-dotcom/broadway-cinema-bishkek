import React, { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Play,
  Ticket,
  Eye,
  Sparkles,
  Clock,
  Star,
  ArrowRight,
  Volume2,
  VolumeX,
  Popcorn,
  Plus,
  Check,
  Compass,
  Ruler,
  Armchair,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { MovieCarousel } from '../components/MovieCarousel';
import { MovieCard } from '../components/MovieCard';

type MoodKey = 'all' | 'kyrgyz' | 'action' | 'family' | 'drama';

const SEAT_ZONES_MAP = {
  RU: [
    {
      id: 'front',
      label: 'Ряд B · Погружение',
      row: 'B-9',
      distance: '6.8м',
      score: '82 / 100',
      angle: '42° Широкий',
      note: 'Максимальное погружение в экран для экшена и фантастики.',
    },
    {
      id: 'center',
      label: 'Ряд F · Идеал',
      row: 'F-9',
      distance: '11.4м',
      score: '98 / 100',
      angle: '34° Идеал',
      note: 'Сбалансированный угол взгляда и акустический центр Dolby Atmos.',
    },
    {
      id: 'vip',
      label: 'Ряд K · VIP Gold',
      row: 'K-7',
      distance: '15.8м',
      score: '95 / 100',
      angle: '27° Панорама',
      note: 'Приподнятые задние ряды с широким панорамным обзором.',
    },
  ],
  KG: [
    {
      id: 'front',
      label: 'B катар · Жакын',
      row: 'B-9',
      distance: '6.8м',
      score: '82 / 100',
      angle: '42° Кең',
      note: 'Экшн жана фантастика үчүн экранга максималдуу жакындык.',
    },
    {
      id: 'center',
      label: 'F катар · Идеал',
      row: 'F-9',
      distance: '11.4м',
      score: '98 / 100',
      angle: '34° Идеал',
      note: 'Көз деңгээлиндеги тең салмактуу көрүнүш жана Dolby Atmos борбору.',
    },
    {
      id: 'vip',
      label: 'K катар · VIP Gold',
      row: 'K-7',
      distance: '15.8м',
      score: '95 / 100',
      angle: '27° Панорама',
      note: 'Кең панорамалык көрүнүшү бар арткы VIP катарлар.',
    },
  ],
  EN: [
    {
      id: 'front',
      label: 'Row B · Immersion',
      row: 'B-9',
      distance: '6.8m',
      score: '82 / 100',
      angle: '42° Wide',
      note: 'Maximum screen immersion for action & sci-fi blockbusters.',
    },
    {
      id: 'center',
      label: 'Row F · Sweet Spot',
      row: 'F-9',
      distance: '11.4m',
      score: '98 / 100',
      angle: '34° Ideal',
      note: 'Balanced eye-level sightline & Dolby Atmos acoustic center.',
    },
    {
      id: 'vip',
      label: 'Row K · VIP Gold',
      row: 'K-7',
      distance: '15.8m',
      score: '95 / 100',
      angle: '27° Wide',
      note: 'Elevated back-row velvet seating with wide panoramic view.',
    },
  ],
};

export const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const {
    movies,
    halls,
    sessions,
    foodItems,
    foodCart,
    addToFoodCart,
    t,
    language,
    getMovieTitle,
    getMovieSynopsis,
    getFoodName,
    setTrailerMovie,
  } = useApp();

  const SEAT_ZONES = SEAT_ZONES_MAP[language];

  const featuredMovies = useMemo(
    () => movies.filter((m) => m.featured && m.status === 'now_showing'),
    [movies]
  );
  const [heroIdx, setHeroIdx] = useState(0);
  const [heroMuted, setHeroMuted] = useState(true);
  const [mood, setMood] = useState<MoodKey>('all');
  const [activeZoneIdx, setActiveZoneIdx] = useState(1);

  // Quick ticket bar state
  const nowShowing = useMemo(() => movies.filter((m) => m.status === 'now_showing'), [movies]);
  const [quickMovieId, setQuickMovieId] = useState(nowShowing[0]?.id || '');
  const quickSessions = useMemo(
    () => sessions.filter((s) => s.movieId === quickMovieId).slice(0, 6),
    [sessions, quickMovieId]
  );
  const [quickSessionId, setQuickSessionId] = useState('');

  useEffect(() => {
    if (quickSessions.length > 0 && !quickSessions.some((s) => s.id === quickSessionId)) {
      setQuickSessionId(quickSessions[0].id);
    }
  }, [quickSessions, quickSessionId]);

  useEffect(() => {
    if (featuredMovies.length <= 1) return;
    const timer = setInterval(() => {
      setHeroIdx((prev) => (prev + 1) % featuredMovies.length);
    }, 9000);
    return () => clearInterval(timer);
  }, [featuredMovies.length]);

  const heroMovie = featuredMovies[heroIdx] || movies[0];
  const comingSoon = useMemo(() => movies.filter((m) => m.status === 'coming_soon'), [movies]);

  const filteredNowShowing = useMemo(() => {
    if (mood === 'all') return nowShowing;
    if (mood === 'kyrgyz') return nowShowing.filter((m) => m.genre.includes('Kyrgyzstan'));
    if (mood === 'action')
      return nowShowing.filter((m) => m.genre.includes('Action') || m.genre.includes('Thriller'));
    if (mood === 'family')
      return nowShowing.filter((m) => m.genre.includes('Family') || m.genre.includes('Animation'));
    return nowShowing.filter((m) => m.genre.includes('Drama'));
  }, [nowShowing, mood]);

  const topThree = useMemo(() => nowShowing.slice(0, 3), [nowShowing]);
  const activeZone = SEAT_ZONES[activeZoneIdx];

  return (
    <div className="min-h-screen">
      {/* 1. CINEMATIC VIDEO / KEN-BURNS HERO */}
      {heroMovie && (
        <section className="relative min-h-[76vh] sm:min-h-[82vh] flex items-end pb-12 sm:pb-16 overflow-hidden border-b border-[#2E282F]">
          {heroMovie.trailerMp4Url ? (
            <video
              key={heroMovie.id}
              src={heroMovie.trailerMp4Url}
              poster={heroMovie.backdropUrl}
              autoPlay
              loop
              muted={heroMuted}
              playsInline
              className="absolute inset-0 w-full h-full object-cover object-center"
            />
          ) : (
            <img
              key={heroMovie.id}
              src={heroMovie.backdropUrl}
              alt={getMovieTitle(heroMovie)}
              className="absolute inset-0 w-full h-full object-cover object-center"
            />
          )}

          <div className="absolute inset-0 bg-gradient-to-t from-[#111013] via-[#111013]/75 to-[#111013]/35" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#111013] via-[#111013]/65 to-transparent" />

          {/* Mute / Unmute button for video hero */}
          {heroMovie.trailerMp4Url && (
            <button
              type="button"
              onClick={() => setHeroMuted((m) => !m)}
              aria-label={heroMuted ? 'Unmute trailer' : 'Mute trailer'}
              className="absolute top-5 right-5 z-20 p-2.5 rounded-full bg-[#111013]/80 backdrop-blur-md border border-[#2E282F] text-[#F5F0EB] hover:border-[#C5A16A] transition-colors"
            >
              {heroMuted ? <VolumeX className="w-4 h-4 text-[#C5A16A]" /> : <Volume2 className="w-4 h-4 text-[#C5A16A]" />}
            </button>
          )}

          <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full flex flex-col lg:flex-row lg:items-end justify-between gap-8 hero-dark-zone">
            <div className="max-w-2xl space-y-4 animate-fade-up">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-3 py-1 text-[10px] sm:text-[11px] uppercase tracking-[0.2em] font-semibold bg-[#641E32] text-[#F5F0EB] rounded-sm border border-[#C5A16A]/30">
                  {t('hero_premiere')}
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 text-[10px] sm:text-[11px] uppercase tracking-wider bg-[#191619]/90 text-[#C5A16A] rounded-sm border border-[#C5A16A]/30">
                  <Eye className="w-3.5 h-3.5" />
                  {t('hero_3d_badge')}
                </span>
              </div>

              <h1 className="font-editorial text-4xl sm:text-6xl lg:text-7xl font-semibold text-[#F5F0EB] leading-[1.03] tracking-tight">
                {getMovieTitle(heroMovie)}
              </h1>

              <div className="flex flex-wrap items-center gap-2.5 text-xs sm:text-sm text-[#F5F0EB]/90">
                <span className="inline-flex items-center gap-1 text-[#C5A16A] font-semibold">
                  <Star className="w-4 h-4 fill-[#C5A16A]" />
                  {heroMovie.rating.toFixed(1)}
                </span>
                <span className="px-2 py-0.5 rounded bg-[#191619]/80 border border-[#2E282F]">
                  {heroMovie.genre.join(' · ')}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-[#C5A16A]" />
                  {heroMovie.durationMin} {t('min')}
                </span>
                <span className="px-2 py-0.5 text-xs border border-[#89848A]/50 rounded text-[#F5F0EB]">
                  {heroMovie.ageRating}
                </span>
              </div>

              <p className="text-sm sm:text-base text-[#F5F0EB]/80 leading-relaxed line-clamp-3">
                {getMovieSynopsis(heroMovie)}
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link
                  to={`/movie/${heroMovie.id}`}
                  className="inline-flex items-center gap-2 bg-[#641E32] hover:bg-[#7E2740] text-[#F5F0EB] px-6 py-3.5 rounded text-sm font-medium tracking-wide transition-all shadow-xl shadow-[#641E32]/30 border border-[#C5A16A]/25"
                >
                  <Ticket className="w-4 h-4 text-[#C5A16A]" />
                  {t('btn_buy_tickets')}
                </Link>
                <button
                  onClick={() => setTrailerMovie(heroMovie)}
                  className="inline-flex items-center gap-2 bg-[#191619]/90 hover:bg-[#221E23] text-[#F5F0EB] px-5 py-3.5 rounded text-sm font-medium tracking-wide border border-[#2E282F] hover:border-[#C5A16A]/50 transition-all"
                >
                  <Play className="w-4 h-4 text-[#C5A16A] fill-[#C5A16A]" />
                  {t('btn_watch_trailer')}
                </button>
              </div>
            </div>

            {/* Filmstrip Poster Switcher */}
            {featuredMovies.length > 1 && (
              <div className="flex items-center gap-2.5 overflow-x-auto no-scrollbar pb-1">
                {featuredMovies.map((m, idx) => (
                  <button
                    key={m.id}
                    onClick={() => setHeroIdx(idx)}
                    className={`group relative w-14 sm:w-16 aspect-[2/3] rounded overflow-hidden border transition-all shrink-0 ${
                      idx === heroIdx
                        ? 'border-[#C5A16A] scale-105 shadow-lg shadow-[#641E32]/40'
                        : 'border-[#2E282F] opacity-55 hover:opacity-100'
                    }`}
                    title={getMovieTitle(m)}
                  >
                    <img src={m.posterUrl} alt={m.title} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* 2. QUICK TICKET BAR (Instant Jump to 3D Booking) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-6 relative z-20">
        <div className="bg-[#191619]/95 backdrop-blur-md border border-[#641E32]/70 rounded-lg p-3.5 sm:p-4 shadow-2xl grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
          <div className="md:col-span-4">
            <label className="block text-[10px] uppercase tracking-wider text-[#C5A16A] mb-1">
              {t('quick_movie')}
            </label>
            <select
              value={quickMovieId}
              onChange={(e) => setQuickMovieId(e.target.value)}
              className="w-full bg-[#111013] border border-[#2E282F] rounded px-3 py-2 text-xs sm:text-sm text-[#F5F0EB] focus:border-[#C5A16A] focus:outline-none"
            >
              {nowShowing.map((m) => (
                <option key={m.id} value={m.id}>
                  {getMovieTitle(m)} ({m.ageRating})
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-5">
            <label className="block text-[10px] uppercase tracking-wider text-[#C5A16A] mb-1">
              {t('quick_session')}
            </label>
            <select
              value={quickSessionId}
              onChange={(e) => setQuickSessionId(e.target.value)}
              className="w-full bg-[#111013] border border-[#2E282F] rounded px-3 py-2 text-xs sm:text-sm text-[#F5F0EB] focus:border-[#C5A16A] focus:outline-none"
            >
              {quickSessions.map((ses) => {
                const h = halls.find((hl) => hl.id === ses.hallId);
                return (
                  <option key={ses.id} value={ses.id}>
                    {ses.date} · {ses.time} — {h?.name} ({ses.priceStandard} {t('currency')})
                  </option>
                );
              })}
            </select>
          </div>

          <div className="md:col-span-3 pt-1 md:pt-4">
            <button
              type="button"
              onClick={() => navigate(`/booking?session=${quickSessionId}`)}
              className="w-full py-2.5 px-4 rounded bg-[#641E32] hover:bg-[#7E2740] text-[#F5F0EB] text-xs sm:text-sm font-medium flex items-center justify-center gap-2 border border-[#C5A16A]/35 transition-colors shadow-lg"
            >
              <Eye className="w-4 h-4 text-[#C5A16A]" />
              {t('btn_select_seats')}
            </button>
          </div>
        </div>
      </section>

      {/* 3. INTERACTIVE MOOD FILTER + NOW SHOWING */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <div>
            <div className="w-8 h-[2px] bg-[#C5A16A] mb-2" />
            <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#F5F0EB]">
              {t('section_now_showing')}
            </h2>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
            {(
              [
                { id: 'all', label: t('mood_all') },
                { id: 'kyrgyz', label: t('mood_kyrgyz') },
                { id: 'action', label: t('mood_action') },
                { id: 'family', label: t('mood_family') },
                { id: 'drama', label: t('mood_drama') },
              ] as { id: MoodKey; label: string }[]
            ).map((chip) => (
              <button
                key={chip.id}
                onClick={() => setMood(chip.id)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-medium whitespace-nowrap border transition-colors ${
                  mood === chip.id
                    ? 'bg-[#641E32] border-[#C5A16A]/50 text-[#F5F0EB]'
                    : 'bg-[#191619] border-[#2E282F] text-[#89848A] hover:text-[#F5F0EB]'
                }`}
              >
                {chip.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex gap-4 sm:gap-5 overflow-x-auto no-scrollbar pb-4 scroll-smooth">
          {filteredNowShowing.map((m) => (
            <MovieCard key={m.id} movie={m} compact />
          ))}
        </div>
      </section>

      {/* 4. INTERACTIVE 3D SIGHTLINE EXPLORER SHOWCASE */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-[#191619] border border-[#641E32]/60 rounded-lg p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-6 space-y-4">
            <div className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-[#C5A16A]">
              <Sparkles className="w-4 h-4" />
              <span>{t('section_3d_engine')}</span>
            </div>
            <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#F5F0EB]">
              {t('section_3d_feature')}
            </h2>
            <p className="text-sm text-[#89848A] leading-relaxed">
              {t('section_3d_subtitle')}
            </p>

            {/* Zone Tabs */}
            <div className="flex flex-wrap gap-2 pt-1">
              {SEAT_ZONES.map((z, idx) => (
                <button
                  key={z.id}
                  type="button"
                  onClick={() => setActiveZoneIdx(idx)}
                  className={`px-3 py-1.5 rounded text-xs font-medium border transition-colors ${
                    idx === activeZoneIdx
                      ? 'bg-[#641E32] border-[#C5A16A]/60 text-[#F5F0EB]'
                      : 'bg-[#111013] border-[#2E282F] text-[#89848A] hover:text-[#F5F0EB]'
                  }`}
                >
                  {z.label}
                </button>
              ))}
            </div>
          </div>

          <div className="lg:col-span-6 bg-[#111013] border border-[#2E282F] rounded-lg p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-[10px] uppercase tracking-widest text-[#C5A16A]">
                  {t('zone_preview_label')}
                </span>
                <h3 className="font-editorial text-2xl text-[#F5F0EB]">{activeZone.label}</h3>
              </div>
              <span className="px-3 py-1 rounded bg-[#641E32]/40 border border-[#C5A16A]/40 text-xs font-semibold text-[#C5A16A] whitespace-nowrap shrink-0">
                {t('zone_score')} {activeZone.score}
              </span>
            </div>

            <div className="grid grid-cols-3 gap-3 text-xs">
              <div className="bg-[#191619] border border-[#2E282F] rounded p-3">
                <span className="text-[#89848A] flex items-center gap-1">
                  <Armchair className="w-3.5 h-3.5 text-[#C5A16A]" /> {t('zone_seat')}
                </span>
                <p className="text-sm font-semibold text-[#F5F0EB] mt-1">{activeZone.row}</p>
              </div>
              <div className="bg-[#191619] border border-[#2E282F] rounded p-3">
                <span className="text-[#89848A] flex items-center gap-1">
                  <Ruler className="w-3.5 h-3.5 text-[#C5A16A]" /> {t('zone_distance')}
                </span>
                <p className="text-sm font-semibold text-[#F5F0EB] mt-1">{activeZone.distance}</p>
              </div>
              <div className="bg-[#191619] border border-[#2E282F] rounded p-3">
                <span className="text-[#89848A] flex items-center gap-1">
                  <Compass className="w-3.5 h-3.5 text-[#C5A16A]" /> {t('zone_angle')}
                </span>
                <p className="text-sm font-semibold text-[#F5F0EB] mt-1 truncate">{activeZone.angle}</p>
              </div>
            </div>

            <p className="text-xs text-[#89848A]">{activeZone.note}</p>

            <Link
              to="/booking?preview3d=1"
              className="w-full py-3 rounded bg-[#641E32] hover:bg-[#7E2740] text-[#F5F0EB] text-xs sm:text-sm font-medium flex items-center justify-center gap-2 border border-[#C5A16A]/30 transition-colors"
            >
              <Eye className="w-4 h-4 text-[#C5A16A]" />
              {t('btn_explore_3d')}
            </Link>
          </div>
        </div>
      </section>

      {/* 5. EDITORIAL TOP 3 IN BISHKEK */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6">
          <div className="w-8 h-[2px] bg-[#C5A16A] mb-2" />
          <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#F5F0EB]">
            {t('section_top3')}
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {topThree.map((movie, idx) => (
            <div
              key={movie.id}
              className="group bg-[#191619] border border-[#2E282F] hover:border-[#C5A16A]/60 rounded-md p-4 flex gap-4 items-center transition-all"
            >
              <span className="font-editorial text-5xl font-bold text-[#C5A16A]/30 group-hover:text-[#C5A16A] transition-colors shrink-0">
                0{idx + 1}
              </span>
              <img
                src={movie.posterUrl}
                alt={getMovieTitle(movie)}
                className="w-20 aspect-[2/3] object-cover rounded border border-[#2E282F] shrink-0"
              />
              <div className="min-w-0 flex-1 space-y-1.5">
                <h3 className="font-editorial text-xl text-[#F5F0EB] truncate">
                  {getMovieTitle(movie)}
                </h3>
                <p className="text-xs text-[#89848A] truncate">{movie.genre.join(' · ')}</p>
                <div className="flex items-center gap-2 pt-1">
                  <Link
                    to={`/movie/${movie.id}`}
                    className="text-xs px-3 py-1.5 rounded bg-[#641E32] hover:bg-[#7E2740] text-[#F5F0EB]"
                  >
                    {t('btn_watch_tickets_short')}
                  </Link>
                  <button
                    onClick={() => setTrailerMovie(movie)}
                    className="text-xs px-2.5 py-1.5 rounded bg-[#111013] border border-[#2E282F] text-[#C5A16A]"
                  >
                    {t('btn_trailer_short')}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 6. COMING SOON CAROUSEL */}
      <MovieCarousel title={t('section_coming_soon')} movies={comingSoon} viewAllLink="/coming-soon" />

      {/* 7. CONCESSION BAR QUICK COMBOS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-end justify-between mb-6">
          <div>
            <div className="w-8 h-[2px] bg-[#C5A16A] mb-2" />
            <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#F5F0EB] flex items-center gap-2.5">
              <Popcorn className="w-6 h-6 text-[#C5A16A]" />
              {t('section_concession')}
            </h2>
          </div>
          <Link
            to="/food"
            className="inline-flex items-center gap-1 text-xs uppercase tracking-wider text-[#C5A16A] hover:text-[#F5F0EB] whitespace-nowrap"
          >
            {t('btn_full_menu')} <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {foodItems.slice(0, 4).map((item) => {
            const added = foodCart.some((c) => c.item.id === item.id);
            return (
              <div
                key={item.id}
                className="bg-[#191619] border border-[#2E282F] rounded-md overflow-hidden flex flex-col justify-between"
              >
                <div className="aspect-[16/9] bg-[#111013] overflow-hidden relative">
                  <img
                    src={item.imageUrl}
                    alt={getFoodName(item)}
                    className="w-full h-full object-cover"
                  />
                  <span className="absolute bottom-2 right-2 px-2 py-0.5 text-xs font-semibold bg-[#111013]/85 text-[#C5A16A] rounded border border-[#C5A16A]/30">
                    {item.priceKgs} {t('currency')}
                  </span>
                </div>
                <div className="p-4 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="font-editorial text-lg text-[#F5F0EB] truncate">
                      {getFoodName(item)}
                    </h3>
                    <p className="text-[11px] text-[#89848A]">{item.size}</p>
                  </div>
                  <button
                    onClick={() => addToFoodCart(item)}
                    className={`shrink-0 p-2 rounded border transition-colors ${
                      added
                        ? 'bg-[#3A6B4C] border-[#52996C] text-[#F5F0EB]'
                        : 'bg-[#641E32] hover:bg-[#7E2740] border-[#C5A16A]/30 text-[#F5F0EB]'
                    }`}
                    title="Add to order"
                  >
                    {added ? <Check className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 8. CINEMA HALLS PREVIEW */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex items-end justify-between mb-6">
          <div>
            <div className="w-8 h-[2px] bg-[#C5A16A] mb-2" />
            <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#F5F0EB]">
              {t('section_halls')}
            </h2>
          </div>
          <Link
            to="/cinemas"
            className="inline-flex items-center gap-1 text-xs uppercase tracking-wider text-[#C5A16A] hover:text-[#F5F0EB] whitespace-nowrap"
          >
            {t('btn_all_halls')} <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {halls.slice(0, 4).map((hall) => (
            <Link
              key={hall.id}
              to={`/cinemas?hall=${hall.id}`}
              className="group bg-[#191619] border border-[#2E282F] hover:border-[#C5A16A]/60 rounded-md overflow-hidden transition-all"
            >
              <div className="aspect-[16/10] overflow-hidden relative">
                <img
                  src={hall.imageUrl}
                  alt={hall.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#191619] via-transparent to-transparent" />
                <span className="absolute bottom-2 left-3 text-[11px] text-[#C5A16A] font-medium">
                  {hall.capacity} seats
                </span>
              </div>
              <div className="p-4">
                <h3 className="font-editorial text-xl text-[#F5F0EB] group-hover:text-[#C5A16A] transition-colors">
                  {hall.name}
                </h3>
                <p className="text-xs text-[#89848A] mt-1 line-clamp-2">{hall.tagline}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
};
