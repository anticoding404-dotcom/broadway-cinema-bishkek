import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Play, Ticket, Eye, Sparkles, Clock, Star, ArrowRight } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { MovieCarousel } from '../components/MovieCarousel';

export const HomePage: React.FC = () => {
  const { movies, halls, t, getMovieTitle, getMovieSynopsis, setTrailerMovie } = useApp();

  const featuredMovies = movies.filter((m) => m.featured && m.status === 'now_showing');
  const [heroIdx, setHeroIdx] = useState(0);

  useEffect(() => {
    if (featuredMovies.length <= 1) return;
    const timer = setInterval(() => {
      setHeroIdx((prev) => (prev + 1) % featuredMovies.length);
    }, 8000);
    return () => clearInterval(timer);
  }, [featuredMovies.length]);

  const heroMovie = featuredMovies[heroIdx] || movies[0];
  const nowShowing = movies.filter((m) => m.status === 'now_showing');
  const comingSoon = movies.filter((m) => m.status === 'coming_soon');
  const popular = movies.filter((m) => m.popular);
  const recommended = movies.filter((m) => m.recommended);

  return (
    <div className="min-h-screen">
      {/* HERO SECTION */}
      {heroMovie && (
        <section className="relative min-h-[78vh] sm:min-h-[84vh] flex items-end pb-14 sm:pb-20 overflow-hidden border-b border-[#2E282F]">
          <img
            key={heroMovie.id}
            src={heroMovie.backdropUrl}
            alt={getMovieTitle(heroMovie)}
            className="absolute inset-0 w-full h-full object-cover object-center scale-105 transition-opacity duration-1000"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#111013] via-[#111013]/75 to-[#111013]/35" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#111013] via-[#111013]/65 to-transparent" />

          <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
            <div className="max-w-2xl space-y-5 animate-fade-up">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="px-3 py-1 text-[11px] uppercase tracking-[0.2em] font-semibold bg-[#641E32] text-[#F5F0EB] rounded-sm border border-[#C5A16A]/30">
                  {t('hero_premiere')}
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 text-[11px] uppercase tracking-wider bg-[#191619]/90 text-[#C5A16A] rounded-sm border border-[#C5A16A]/30">
                  <Eye className="w-3.5 h-3.5" />
                  {t('hero_3d_badge')}
                </span>
              </div>

              <h1 className="font-editorial text-5xl sm:text-6xl lg:text-7xl font-semibold text-[#F5F0EB] leading-[1.03] tracking-tight">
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

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <Link
                  to={`/movie/${heroMovie.id}`}
                  className="inline-flex items-center gap-2.5 bg-[#641E32] hover:bg-[#7E2740] text-[#F5F0EB] px-7 py-3.5 rounded text-sm font-medium tracking-wide transition-all shadow-xl shadow-[#641E32]/30 border border-[#C5A16A]/25"
                >
                  <Ticket className="w-4 h-4 text-[#C5A16A]" />
                  {t('btn_buy_tickets')}
                </Link>
                <button
                  onClick={() => setTrailerMovie(heroMovie)}
                  className="inline-flex items-center gap-2.5 bg-[#191619]/90 hover:bg-[#221E23] text-[#F5F0EB] px-6 py-3.5 rounded text-sm font-medium tracking-wide border border-[#2E282F] hover:border-[#C5A16A]/50 transition-all"
                >
                  <Play className="w-4 h-4 text-[#C5A16A] fill-[#C5A16A]" />
                  {t('btn_watch_trailer')}
                </button>
              </div>

              {/* Hero indicators */}
              {featuredMovies.length > 1 && (
                <div className="flex items-center gap-2 pt-4">
                  {featuredMovies.map((m, idx) => (
                    <button
                      key={m.id}
                      onClick={() => setHeroIdx(idx)}
                      aria-label={`Show ${m.title}`}
                      className={`h-1.5 rounded-full transition-all ${
                        idx === heroIdx ? 'w-10 bg-[#C5A16A]' : 'w-4 bg-[#89848A]/40 hover:bg-[#89848A]'
                      }`}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* 3D SEAT PREVIEW SIGNATURE BANNER */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14">
        <div className="relative rounded-lg overflow-hidden bg-[#191619] border border-[#641E32]/60 p-7 sm:p-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
          <div className="max-w-2xl space-y-3">
            <div className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-[#C5A16A]">
              <Sparkles className="w-4 h-4" />
              <span>Broadway Signature Innovation</span>
            </div>
            <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#F5F0EB]">
              {t('section_3d_feature')}
            </h2>
            <p className="text-sm text-[#89848A] leading-relaxed">
              {t('section_3d_subtitle')}
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Link
              to="/booking"
              className="inline-flex items-center gap-2 bg-[#641E32] hover:bg-[#7E2740] text-[#F5F0EB] px-6 py-3.5 rounded text-sm font-medium border border-[#C5A16A]/30 transition-colors"
            >
              <Eye className="w-4 h-4 text-[#C5A16A]" />
              {t('btn_explore_3d')}
            </Link>
          </div>
        </div>
      </section>

      {/* MOVIE CAROUSELS */}
      <MovieCarousel title={t('section_now_showing')} movies={nowShowing} viewAllLink="/movies" />
      <MovieCarousel title={t('section_coming_soon')} movies={comingSoon} viewAllLink="/coming-soon" />
      <MovieCarousel title={t('section_popular')} movies={popular} viewAllLink="/movies" />
      <MovieCarousel title={t('section_recommended')} movies={recommended} viewAllLink="/movies" />

      {/* CINEMA HALLS PREVIEW */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex items-end justify-between mb-6">
          <div>
            <div className="w-8 h-[2px] bg-[#C5A16A] mb-2" />
            <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#F5F0EB]">
              {t('section_halls')}
            </h2>
          </div>
          <Link
            to="/cinemas"
            className="inline-flex items-center gap-1 text-xs uppercase tracking-wider text-[#C5A16A] hover:text-[#F5F0EB]"
          >
            All Halls <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {halls.map((hall) => (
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
