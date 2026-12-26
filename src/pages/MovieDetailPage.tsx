import React, { useState, useMemo } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  Play,
  Star,
  Clock,
  Calendar,
  User,
  Film,
  Bookmark,
  Ticket,
  ArrowLeft,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { availableDates } from '../data/sessionsData';

export const MovieDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const {
    movies,
    sessions,
    halls,
    t,
    language,
    getMovieTitle,
    getMovieSynopsis,
    setTrailerMovie,
    currentUser,
    toggleSavedMovie,
  } = useApp();

  const copy = {
    RU: {
      back: 'Назад',
      save: 'В избранное',
      saved: 'Сохранено',
      synopsis: 'О фильме',
      director: 'Режиссёр',
      cast: 'В ролях',
      trailer: 'Трейлер',
      sessions: 'Доступные сеансы (Демо)',
      today: 'Сегодня',
      tomorrow: 'Завтра',
      hallDetails: 'О зале →',
    },
    KG: {
      back: 'Артка',
      save: 'Сактоо',
      saved: 'Сакталды',
      synopsis: 'Тасма жөнүндө',
      director: 'Режиссёр',
      cast: 'Ролдордо',
      trailer: 'Трейлер',
      sessions: 'Сеанстар (Демо)',
      today: 'Бүгүн',
      tomorrow: 'Эртең',
      hallDetails: 'Зал жөнүндө →',
    },
    EN: {
      back: 'Back',
      save: 'Save Movie',
      saved: 'Saved',
      synopsis: 'Synopsis',
      director: 'Director',
      cast: 'Cast',
      trailer: 'Official Trailer',
      sessions: 'Available Sessions (Demo Schedule)',
      today: 'Today',
      tomorrow: 'Tomorrow',
      hallDetails: 'Hall Details →',
    },
  }[language];

  const movie = movies.find((m) => m.id === id);
  const [selectedDate, setSelectedDate] = useState<string>(availableDates[0]);

  const movieSessions = useMemo(() => {
    if (!movie) return [];
    return sessions.filter((s) => s.movieId === movie.id && s.date === selectedDate);
  }, [movie, sessions, selectedDate]);

  // Group sessions by Cinema Hall
  const sessionsByHall = useMemo(() => {
    const map = new Map<string, typeof movieSessions>();
    movieSessions.forEach((s) => {
      const list = map.get(s.hallId) || [];
      list.push(s);
      map.set(s.hallId, list);
    });
    return Array.from(map.entries()).map(([hallId, list]) => ({
      hall: halls.find((h) => h.id === hallId),
      sessions: list.sort((a, b) => a.time.localeCompare(b.time)),
    }));
  }, [movieSessions, halls]);

  if (!movie) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-24 text-center">
        <h1 className="font-editorial text-4xl text-[#F5F0EB]">Movie Not Found</h1>
        <Link to="/movies" className="inline-block mt-4 text-[#C5A16A] hover:underline">
          Back to Movies
        </Link>
      </div>
    );
  }

  const isSaved = currentUser?.savedMovieIds.includes(movie.id);

  return (
    <div className="min-h-screen pb-20">
      {/* Backdrop Hero */}
      <div className="relative min-h-[55vh] flex items-end pb-10 border-b border-[#2E282F] overflow-hidden">
        <img
          src={movie.backdropUrl}
          alt={getMovieTitle(movie)}
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#111013] via-[#111013]/80 to-[#111013]/40" />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full pt-12 hero-dark-zone">
          <button
            onClick={() => navigate(-1)}
            className="inline-flex items-center gap-1.5 text-xs uppercase tracking-wider text-[#C5A16A] hover:text-[#F5F0EB] mb-6"
          >
            <ArrowLeft className="w-4 h-4" /> {copy.back}
          </button>

          <div className="flex flex-col md:flex-row gap-8 items-start md:items-end">
            <img
              src={movie.posterUrl}
              alt={getMovieTitle(movie)}
              className="w-44 sm:w-56 aspect-[2/3] object-cover rounded-md border border-[#C5A16A]/30 shadow-2xl shrink-0"
            />

            <div className="space-y-4 flex-1">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="px-2.5 py-0.5 text-xs font-semibold bg-[#641E32] text-[#F5F0EB] rounded">
                  {movie.ageRating}
                </span>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 text-xs font-semibold bg-[#191619] border border-[#C5A16A]/40 text-[#C5A16A] rounded">
                  <Star className="w-3.5 h-3.5 fill-[#C5A16A]" />
                  {movie.rating.toFixed(1)}
                </span>
                <span className="text-xs text-[#89848A] uppercase tracking-wider">
                  {movie.status === 'now_showing' ? t('section_now_showing') : t('section_coming_soon')}
                </span>
              </div>

              <h1 className="font-editorial text-4xl sm:text-5xl lg:text-6xl font-semibold text-[#F5F0EB] leading-tight">
                {getMovieTitle(movie)}
              </h1>

              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-[#F5F0EB]/85">
                <span>{movie.genre.join(' · ')}</span>
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-[#C5A16A]" />
                  {movie.durationMin} {t('min')}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="w-4 h-4 text-[#C5A16A]" />
                  {movie.releaseDate}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  onClick={() => setTrailerMovie(movie)}
                  className="inline-flex items-center gap-2 bg-[#641E32] hover:bg-[#7E2740] text-[#F5F0EB] px-6 py-3 rounded text-sm font-medium border border-[#C5A16A]/25 transition-colors"
                >
                  <Play className="w-4 h-4 fill-current text-[#C5A16A]" />
                  {t('btn_watch_trailer')}
                </button>
                {currentUser && (
                  <button
                    onClick={() => toggleSavedMovie(movie.id)}
                    className={`inline-flex items-center gap-2 px-5 py-3 rounded text-sm font-medium border transition-colors ${
                      isSaved
                        ? 'bg-[#C5A16A]/15 border-[#C5A16A] text-[#C5A16A]'
                        : 'bg-[#191619] border-[#2E282F] text-[#F5F0EB] hover:border-[#C5A16A]/50'
                    }`}
                  >
                    <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} />
                    {isSaved ? copy.saved : copy.save}
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Details & Sessions */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 grid grid-cols-1 lg:grid-cols-3 gap-10">
        {/* Left: Synopsis, Cast, Embedded Trailer */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-[#191619] border border-[#2E282F] rounded-md p-6 space-y-4">
            <h2 className="font-editorial text-2xl text-[#F5F0EB]">{copy.synopsis}</h2>
            <p className="text-sm text-[#F5F0EB]/80 leading-relaxed">
              {getMovieSynopsis(movie)}
            </p>

            <div className="pt-4 border-t border-[#2E282F] space-y-3 text-sm">
              <div className="flex items-start gap-2.5">
                <Film className="w-4 h-4 text-[#C5A16A] mt-0.5 shrink-0" />
                <div>
                  <span className="text-xs text-[#89848A] block">{copy.director}</span>
                  <span className="text-[#F5F0EB]">{movie.director}</span>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <User className="w-4 h-4 text-[#C5A16A] mt-0.5 shrink-0" />
                <div>
                  <span className="text-xs text-[#89848A] block">{copy.cast}</span>
                  <span className="text-[#F5F0EB]">{movie.cast.join(', ')}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Trailer Preview Card */}
          <div className="bg-[#191619] border border-[#2E282F] rounded-md overflow-hidden">
            <div className="px-4 py-3 border-b border-[#2E282F] flex items-center justify-between">
              <span className="text-xs uppercase tracking-wider text-[#C5A16A] font-medium">
                {copy.trailer}
              </span>
              {!movie.trailerMp4Url && (
                <a
                  href={`https://www.youtube.com/watch?v=${movie.trailerYoutubeId}`}
                  target="_blank"
                  rel="noreferrer"
                  className="text-[11px] text-[#89848A] hover:text-[#C5A16A]"
                >
                  YouTube →
                </a>
              )}
            </div>
            {movie.trailerMp4Url ? (
              <video
                src={movie.trailerMp4Url}
                poster={movie.backdropUrl}
                controls
                playsInline
                preload="metadata"
                className="w-full aspect-video bg-black object-cover"
              />
            ) : (
              <button
                type="button"
                onClick={() => setTrailerMovie(movie)}
                className="relative w-full aspect-video bg-[#111013] group block overflow-hidden"
              >
                <img
                  src={movie.backdropUrl}
                  alt={`${getMovieTitle(movie)} trailer`}
                  className="w-full h-full object-cover opacity-75 group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                  <div className="w-14 h-14 rounded-full bg-[#641E32]/90 border border-[#C5A16A]/60 flex items-center justify-center shadow-xl group-hover:scale-110 transition-transform">
                    <Play className="w-6 h-6 text-[#F5F0EB] fill-[#F5F0EB] ml-0.5" />
                  </div>
                </div>
              </button>
            )}
          </div>
        </div>

        {/* Right: Date Selector & Sessions */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="w-8 h-[2px] bg-[#C5A16A] mb-2" />
              <h2 className="font-editorial text-3xl text-[#F5F0EB]">
                {copy.sessions}
              </h2>
            </div>
          </div>

          {/* Date Selector */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {availableDates.map((d, idx) => {
              const dateObj = new Date(`${d}T12:00:00`);
              const label =
                idx === 0
                  ? copy.today
                  : idx === 1
                  ? copy.tomorrow
                  : dateObj.toLocaleDateString(language === 'RU' ? 'ru-RU' : 'en-US', { weekday: 'short', month: 'short', day: 'numeric' });
              const active = d === selectedDate;
              return (
                <button
                  key={d}
                  onClick={() => setSelectedDate(d)}
                  className={`px-4 py-2.5 rounded text-xs font-medium transition-all border ${
                    active
                      ? 'bg-[#641E32] border-[#C5A16A]/50 text-[#F5F0EB]'
                      : 'bg-[#191619] border-[#2E282F] text-[#89848A] hover:text-[#F5F0EB]'
                  }`}
                >
                  <div>{label}</div>
                  <div className="text-[10px] opacity-75 mt-0.5">{d}</div>
                </button>
              );
            })}
          </div>

          {/* Sessions grouped by hall */}
          {movie.status === 'coming_soon' ? (
            <div className="bg-[#191619] border border-[#2E282F] rounded-md p-10 text-center">
              <p className="font-editorial text-2xl text-[#F5F0EB]">Coming Soon to Bishkek</p>
              <p className="text-sm text-[#89848A] mt-2">
                Scheduled premiere: {movie.releaseDate}. Save this film to your account to track tickets.
              </p>
            </div>
          ) : sessionsByHall.length === 0 ? (
            <div className="bg-[#191619] border border-[#2E282F] rounded-md p-10 text-center text-sm text-[#89848A]">
              No demo sessions scheduled for this date. Please select another date.
            </div>
          ) : (
            <div className="space-y-4">
              {sessionsByHall.map(({ hall, sessions: hallSessions }) => (
                <div
                  key={hall?.id || 'unknown'}
                  className="bg-[#191619] border border-[#2E282F] rounded-md p-5 space-y-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#2E282F] pb-3">
                    <div>
                      <h3 className="font-editorial text-2xl text-[#F5F0EB]">
                        {hall?.name || 'Cinema Hall'}
                      </h3>
                      <p className="text-xs text-[#89848A]">{hall?.tagline}</p>
                    </div>
                    <Link
                      to={`/cinemas?hall=${hall?.id}`}
                      className="text-xs text-[#C5A16A] hover:underline"
                    >
                      {copy.hallDetails}
                    </Link>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                    {hallSessions.map((ses) => (
                      <div
                        key={ses.id}
                        className="bg-[#111013] border border-[#2E282F] hover:border-[#641E32] rounded p-3.5 flex flex-col justify-between gap-3 transition-colors"
                      >
                        <div className="flex items-start justify-between">
                          <div>
                            <span className="text-xl font-semibold text-[#F5F0EB]">{ses.time}</span>
                            <div className="flex items-center gap-1.5 mt-1">
                              <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#641E32]/40 text-[#F5F0EB] border border-[#641E32]">
                                {ses.format}
                              </span>
                              <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#191619] text-[#89848A] border border-[#2E282F]">
                                {ses.language}
                              </span>
                            </div>
                          </div>
                          <div className="text-right">
                            <span className="text-xs text-[#C5A16A] font-semibold block">
                              {ses.priceStandard} {t('currency')}
                            </span>
                            <span className="text-[10px] text-[#89848A]">
                              VIP {ses.priceVip} {t('currency')}
                            </span>
                          </div>
                        </div>

                        <Link
                          to={`/booking?session=${ses.id}`}
                          className="w-full inline-flex items-center justify-center gap-1.5 py-2 rounded bg-[#641E32] hover:bg-[#7E2740] text-[#F5F0EB] text-xs font-medium transition-colors"
                        >
                          <Ticket className="w-3.5 h-3.5 text-[#C5A16A]" />
                          {t('btn_select_seats')}
                        </Link>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
