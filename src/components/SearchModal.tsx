import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Search, X, ArrowRight } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const SearchModal: React.FC = () => {
  const { searchOpen, setSearchOpen, movies, getMovieTitle, t } = useApp();
  const [query, setQuery] = useState('');
  const location = useLocation();

  useEffect(() => {
    setSearchOpen(false);
  }, [location.pathname, location.search, setSearchOpen]);

  useEffect(() => {
    if (!searchOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSearchOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [searchOpen, setSearchOpen]);

  if (!searchOpen) return null;

  const q = query.trim().toLowerCase();
  const results = movies.filter((m) => {
    if (!q) return true;
    return (
      m.title.toLowerCase().includes(q) ||
      m.titleRu.toLowerCase().includes(q) ||
      m.titleKg.toLowerCase().includes(q) ||
      m.director.toLowerCase().includes(q) ||
      m.genre.some((g) => g.toLowerCase().includes(q))
    );
  });

  return (
    <div
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-start justify-center pt-20 p-4"
      onClick={() => setSearchOpen(false)}
    >
      <div
        className="w-full max-w-2xl bg-[#191619] border border-[#2E282F] rounded-lg overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-[#2E282F]">
          <Search className="w-5 h-5 text-[#C5A16A]" />
          <input
            autoFocus
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('search_placeholder')}
            className="w-full bg-transparent text-[#F5F0EB] placeholder-[#89848A] text-sm focus:outline-none"
          />
          <button
            onClick={() => setSearchOpen(false)}
            aria-label="Close search"
            className="p-1 text-[#89848A] hover:text-[#F5F0EB]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto divide-y divide-[#2E282F]">
          {results.length === 0 ? (
            <div className="p-8 text-center text-sm text-[#89848A]">
              No matching films found.
            </div>
          ) : (
            results.map((movie) => (
              <Link
                key={movie.id}
                to={`/movie/${movie.id}`}
                onClick={() => setSearchOpen(false)}
                className="flex items-center justify-between p-4 hover:bg-[#221E23] transition-colors group"
              >
                <div className="flex items-center gap-4">
                  <img
                    src={movie.posterUrl}
                    alt={movie.title}
                    className="w-11 h-16 object-cover rounded border border-[#2E282F]"
                  />
                  <div>
                    <h4 className="font-editorial text-lg text-[#F5F0EB] group-hover:text-[#C5A16A] transition-colors">
                      {getMovieTitle(movie)}
                    </h4>
                    <p className="text-xs text-[#89848A]">
                      {movie.genre.join(', ')} · {movie.durationMin} {t('min')} · {movie.ageRating}
                    </p>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-[#89848A] group-hover:text-[#C5A16A] transition-colors" />
              </Link>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
