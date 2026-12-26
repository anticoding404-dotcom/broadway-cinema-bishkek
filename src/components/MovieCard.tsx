import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Star, Clock, Bookmark, Play } from 'lucide-react';
import { Movie } from '../types/cinema';
import { useApp } from '../context/AppContext';

interface MovieCardProps {
  movie: Movie;
  compact?: boolean;
}

export const MovieCard: React.FC<MovieCardProps> = ({ movie, compact }) => {
  const { getMovieTitle, t, currentUser, toggleSavedMovie, setTrailerMovie } = useApp();
  const [imgError, setImgError] = useState(false);

  const isSaved = currentUser?.savedMovieIds.includes(movie.id);
  const title = getMovieTitle(movie);

  return (
    <div
      className={`group flex flex-col bg-[#191619] border border-[#2E282F] hover:border-[#641E32] rounded-md overflow-hidden transition-all duration-300 hover:-translate-y-1 shadow-lg hover:shadow-[#641E32]/15 ${
        compact ? 'w-[220px] sm:w-[240px] shrink-0' : 'w-full'
      }`}
    >
      {/* Poster */}
      <div className="relative aspect-[2/3] overflow-hidden bg-[#111013]">
        {!imgError ? (
          <img
            src={movie.posterUrl}
            alt={title}
            onError={() => setImgError(true)}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-[#3D101F] via-[#191619] to-[#111013] flex flex-col items-center justify-center p-4 text-center">
            <span className="font-editorial text-2xl text-[#C5A16A]">{title}</span>
            <span className="text-xs text-[#89848A] mt-2">{movie.genre.join(' · ')}</span>
          </div>
        )}

        <div className="absolute inset-0 bg-gradient-to-t from-[#111013] via-transparent to-black/30 opacity-80" />

        {/* Top badges */}
        <div className="absolute top-3 left-3 right-3 flex items-center justify-between hero-dark-zone">
          <span className="px-2 py-0.5 text-[11px] font-semibold bg-[#111013]/85 backdrop-blur-sm border border-[#2E282F] text-[#F5F0EB] rounded">
            {movie.ageRating}
          </span>
          <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-semibold bg-[#111013]/85 backdrop-blur-sm border border-[#C5A16A]/40 text-[#C5A16A] rounded">
            <Star className="w-3 h-3 fill-[#C5A16A]" />
            {movie.rating.toFixed(1)}
          </span>
        </div>

        {/* Hover Trailer & Bookmark */}
        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          <button
            onClick={(e) => {
              e.preventDefault();
              setTrailerMovie(movie);
            }}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded bg-[#111013]/90 hover:bg-[#641E32] text-[#F5F0EB] text-xs font-medium border border-[#2E282F] transition-colors"
          >
            <Play className="w-3 h-3 fill-current" />
            Trailer
          </button>

          {currentUser && (
            <button
              onClick={(e) => {
                e.preventDefault();
                toggleSavedMovie(movie.id);
              }}
              aria-label="Save movie"
              className={`p-1.5 rounded border transition-colors ${
                isSaved
                  ? 'bg-[#641E32] border-[#C5A16A]/50 text-[#F5F0EB]'
                  : 'bg-[#111013]/90 border-[#2E282F] text-[#89848A] hover:text-[#F5F0EB]'
              }`}
            >
              <Bookmark className={`w-3.5 h-3.5 ${isSaved ? 'fill-current' : ''}`} />
            </button>
          )}
        </div>
      </div>

      {/* Info */}
      <div className="p-3 sm:p-4 flex flex-col flex-1 justify-between gap-2.5">
        <div>
          <h3 className="font-editorial text-lg sm:text-xl font-semibold text-[#F5F0EB] leading-snug line-clamp-2">
            {title}
          </h3>
          <p className="text-[11px] sm:text-xs text-[#89848A] mt-1 line-clamp-1">
            {movie.genre.join(' · ')}
          </p>
          <div className="flex items-center gap-1.5 text-[11px] sm:text-xs text-[#89848A] mt-1.5">
            <Clock className="w-3.5 h-3.5 text-[#C5A16A]" />
            <span>
              {movie.durationMin} {t('min')}
            </span>
          </div>
        </div>

        <Link
          to={`/movie/${movie.id}`}
          className="w-full text-center py-2 rounded text-xs font-medium tracking-wide uppercase border border-[#641E32] text-[#F5F0EB] bg-[#641E32]/20 hover:bg-[#641E32] transition-colors"
        >
          {t('btn_view_movie')}
        </Link>
      </div>
    </div>
  );
};
