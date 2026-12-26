import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Eye, Ticket, Users, Maximize2, CheckCircle2, Info } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const CinemasPage: React.FC = () => {
  const { halls, sessions, movies, t, language, getHallDescription, getMovieTitle } = useApp();

  const copy = {
    RU: {
      sub: `Все ${halls.length} кинозалов Broadway в ТРЦ Asia Mall (Бишкек) с обзором в 3D.`,
      specNote: 'Настраиваемые демо-параметры залов',
      cap: 'Вместимость',
      seatsWord: 'мест',
      screen: 'Демо-экран',
      std: 'Стандарт',
      vip: 'VIP',
      sesTitle: 'Сеансы в зале',
    },
    KG: {
      sub: `Asia Mall (Бишкек) Broadway кинотеатрынын ${halls.length} залын 3D форматта көрүңүз.`,
      specNote: 'Залдардын демо-мүнөздөмөлөрү',
      cap: 'Сыйымдуулугу',
      seatsWord: 'орун',
      screen: 'Демо-экран',
      std: 'Стандарт',
      vip: 'VIP',
      sesTitle: 'Залдагы сеанстар:',
    },
    EN: {
      sub: `Explore all ${halls.length} auditoriums at Broadway Asia Mall (Bishkek) and preview any hall in 3D.`,
      specNote: 'Configurable demo hall specifications',
      cap: 'Capacity',
      seatsWord: 'seats',
      screen: 'Demo Screen',
      std: 'Standard Price',
      vip: 'VIP Price',
      sesTitle: 'Sessions in',
    },
  }[language];
  const [searchParams] = useSearchParams();
  const initialHallId = searchParams.get('hall') || halls[0]?.id;
  const [selectedHallId, setSelectedHallId] = useState<string>(initialHallId);

  useEffect(() => {
    const paramHall = searchParams.get('hall');
    if (paramHall && halls.some((h) => h.id === paramHall)) {
      setSelectedHallId(paramHall);
    }
  }, [searchParams, halls]);

  const activeHall = halls.find((h) => h.id === selectedHallId) || halls[0];
  const hallSessions = sessions.filter((s) => s.hallId === activeHall?.id).slice(0, 6);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 min-h-screen">
      <div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="w-8 h-[2px] bg-[#C5A16A] mb-2" />
          <h1 className="font-editorial text-4xl sm:text-5xl font-semibold text-[#F5F0EB]">
            {t('section_halls')}
          </h1>
          <p className="text-sm text-[#89848A] mt-2">{copy.sub}</p>
        </div>

        <div className="inline-flex items-center gap-2 text-xs text-[#C5A16A] bg-[#191619] border border-[#2E282F] px-3 py-2 rounded">
          <Info className="w-4 h-4 shrink-0" />
          <span>{copy.specNote}</span>
        </div>
      </div>

      {/* Hall Tabs */}
      <div className="flex flex-wrap gap-2.5 mb-8">
        {halls.map((hall) => (
          <button
            key={hall.id}
            onClick={() => setSelectedHallId(hall.id)}
            className={`px-5 py-2.5 rounded text-sm font-medium transition-all border ${
              hall.id === activeHall?.id
                ? 'bg-[#641E32] border-[#C5A16A]/50 text-[#F5F0EB] shadow-lg shadow-[#641E32]/20'
                : 'bg-[#191619] border-[#2E282F] text-[#89848A] hover:text-[#F5F0EB]'
            }`}
          >
            {hall.name}
          </button>
        ))}
      </div>

      {activeHall && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Hall Visual & Specs */}
          <div className="lg:col-span-7 space-y-6">
            <div className="relative aspect-[16/9] rounded-lg overflow-hidden border border-[#2E282F]">
              <img
                src={activeHall.imageUrl}
                alt={activeHall.name}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#111013] via-[#111013]/75 to-black/40" />
              <div className="absolute bottom-5 left-5 right-5 flex flex-wrap items-end justify-between gap-4 hero-dark-zone">
                <div>
                  <span className="text-xs uppercase tracking-widest text-[#C5A16A]">
                    {activeHall.tagline}
                  </span>
                  <h2 className="font-editorial text-4xl text-[#F5F0EB] mt-1">
                    {activeHall.name}
                  </h2>
                </div>
                <Link
                  to={`/booking?hall=${activeHall.id}&preview3d=1`}
                  className="inline-flex items-center gap-2 bg-[#641E32] hover:bg-[#7E2740] text-[#F5F0EB] px-5 py-2.5 rounded text-sm font-medium border border-[#C5A16A]/30 transition-colors"
                >
                  <Eye className="w-4 h-4 text-[#C5A16A]" />
                  {t('btn_explore_3d')}
                </Link>
              </div>
            </div>

            <div className="bg-[#191619] border border-[#2E282F] rounded-md p-6 space-y-5">
              <p className="text-sm text-[#F5F0EB]/85 leading-relaxed">
                {getHallDescription(activeHall)}
              </p>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 border-t border-[#2E282F]">
                <div>
                  <span className="text-xs text-[#89848A] flex items-center gap-1">
                    <Users className="w-3.5 h-3.5 text-[#C5A16A]" /> {copy.cap}
                  </span>
                  <p className="text-lg font-semibold text-[#F5F0EB] mt-1">
                    {activeHall.capacity} {copy.seatsWord}
                  </p>
                </div>
                <div>
                  <span className="text-xs text-[#89848A] flex items-center gap-1">
                    <Maximize2 className="w-3.5 h-3.5 text-[#C5A16A]" /> {copy.screen}
                  </span>
                  <p className="text-lg font-semibold text-[#F5F0EB] mt-1">
                    {activeHall.screenWidthMeters}m × {activeHall.screenHeightMeters}m
                  </p>
                </div>
                <div>
                  <span className="text-xs text-[#89848A]">{copy.std}</span>
                  <p className="text-lg font-semibold text-[#F5F0EB] mt-1">
                    {activeHall.basePriceKgs} {t('currency')}
                  </p>
                </div>
                <div>
                  <span className="text-xs text-[#89848A]">{copy.vip}</span>
                  <p className="text-lg font-semibold text-[#C5A16A] mt-1">
                    {activeHall.vipPriceKgs} {t('currency')}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-2 pt-2">
                {activeHall.features.map((feat) => (
                  <span
                    key={feat}
                    className="inline-flex items-center gap-1.5 text-xs px-3 py-1.5 rounded bg-[#111013] border border-[#2E282F] text-[#F5F0EB]"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#C5A16A]" />
                    {feat}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Available Sessions in this Hall */}
          <div className="lg:col-span-5 space-y-4">
            <div className="bg-[#191619] border border-[#2E282F] rounded-md p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-editorial text-2xl text-[#F5F0EB]">
                  {copy.sesTitle} {activeHall.name}
                </h3>
                <Link
                  to={`/booking?hall=${activeHall.id}`}
                  className="text-xs text-[#C5A16A] hover:underline whitespace-nowrap shrink-0"
                >
                  {t('btn_book_seat')} →
                </Link>
              </div>

              <div className="space-y-3">
                {hallSessions.map((ses) => {
                  const movie = movies.find((m) => m.id === ses.movieId);
                  if (!movie) return null;
                  return (
                    <div
                      key={ses.id}
                      className="p-3.5 rounded bg-[#111013] border border-[#2E282F] flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <Link
                          to={`/movie/${movie.id}`}
                          className="font-editorial text-lg text-[#F5F0EB] hover:text-[#C5A16A] truncate block"
                        >
                          {getMovieTitle(movie)}
                        </Link>
                        <p className="text-xs text-[#89848A]">
                          {ses.date} · <span className="text-[#F5F0EB] font-medium">{ses.time}</span> · {ses.format}
                        </p>
                      </div>
                      <Link
                        to={`/booking?session=${ses.id}`}
                        className="shrink-0 whitespace-nowrap inline-flex items-center gap-1.5 px-3.5 py-2 rounded bg-[#641E32] hover:bg-[#7E2740] text-[#F5F0EB] text-xs font-medium transition-colors"
                      >
                        <Ticket className="w-3.5 h-3.5 text-[#C5A16A]" />
                        {t('btn_book_seat')}
                      </Link>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
