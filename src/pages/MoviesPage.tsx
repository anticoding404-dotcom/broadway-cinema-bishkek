import React, { useState, useMemo, useEffect } from 'react';
import { Filter, RotateCcw } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { MovieCard } from '../components/MovieCard';
import { MovieStatus } from '../types/cinema';

interface MoviesPageProps {
  defaultStatus?: MovieStatus | 'all';
}

export const MoviesPage: React.FC<MoviesPageProps> = ({ defaultStatus = 'all' }) => {
  const { movies, t, language } = useApp();
  const [statusFilter, setStatusFilter] = useState<MovieStatus | 'all'>(defaultStatus);

  useEffect(() => {
    setStatusFilter(defaultStatus);
  }, [defaultStatus]);

  const [genreFilter, setGenreFilter] = useState<string>('All');
  const [ageFilter, setAgeFilter] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const copy = {
    RU: {
      sub: 'Актуальные премьеры и специальные показы Broadway Cinema Бишкек.',
      all: 'Все фильмы',
      genre: 'Жанр:',
      age: 'Возраст:',
      allOpt: 'Все',
      empty: 'Фильмы не найдены',
      emptySub: 'Попробуйте сбросить фильтр жанра или возраста.',
    },
    KG: {
      sub: 'Broadway Cinema Бишкек кинотеатрындагы учурдагы тасмалар.',
      all: 'Баары',
      genre: 'Жанр:',
      age: 'Жаш:',
      allOpt: 'Баары',
      empty: 'Тасма табылган жок',
      emptySub: 'Жанр же жаш чектөөсүн тазалап көрүңүз.',
    },
    EN: {
      sub: 'Curated premieres and special screenings at Broadway Cinema Bishkek (Demo Catalog).',
      all: 'All Films',
      genre: 'Genre:',
      age: 'Age:',
      allOpt: 'All',
      empty: 'No movies match your filters',
      emptySub: 'Try clearing a genre or age filter.',
    },
  }[language];

  const allGenres = useMemo(() => {
    const set = new Set<string>();
    movies.forEach((m) => m.genre.forEach((g) => set.add(g)));
    return ['All', ...Array.from(set).sort()];
  }, [movies]);

  const ageRatings = ['All', '0+', '6+', '12+', '16+', '18+'];

  const filtered = useMemo(() => {
    return movies.filter((m) => {
      if (statusFilter !== 'all' && m.status !== statusFilter) return false;
      if (genreFilter !== 'All' && !m.genre.includes(genreFilter)) return false;
      if (ageFilter !== 'All' && m.ageRating !== ageFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const match =
          m.title.toLowerCase().includes(q) ||
          m.titleRu.toLowerCase().includes(q) ||
          m.titleKg.toLowerCase().includes(q) ||
          m.director.toLowerCase().includes(q);
        if (!match) return false;
      }
      return true;
    });
  }, [movies, statusFilter, genreFilter, ageFilter, searchQuery]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 min-h-screen">
      <div className="mb-8">
        <div className="w-8 h-[2px] bg-[#C5A16A] mb-2" />
        <h1 className="font-editorial text-4xl sm:text-5xl font-semibold text-[#F5F0EB]">
          {defaultStatus === 'coming_soon' ? t('nav_coming_soon') : t('nav_movies')}
        </h1>
        <p className="text-sm text-[#89848A] mt-2">{copy.sub}</p>
      </div>

      {/* Filters */}
      <div className="bg-[#191619] border border-[#2E282F] rounded-md p-4 sm:p-5 mb-8 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <Filter className="w-4 h-4 text-[#C5A16A] mr-1" />
            {(['all', 'now_showing', 'coming_soon'] as const).map((st) => (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                className={`px-3.5 py-1.5 rounded text-xs font-medium transition-colors ${
                  statusFilter === st
                    ? 'bg-[#641E32] text-[#F5F0EB] border border-[#C5A16A]/30'
                    : 'bg-[#111013] text-[#89848A] border border-[#2E282F] hover:text-[#F5F0EB]'
                }`}
              >
                {st === 'all' ? copy.all : st === 'now_showing' ? t('section_now_showing') : t('section_coming_soon')}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t('search_placeholder')}
              className="w-full sm:w-64 bg-[#111013] border border-[#2E282F] focus:border-[#C5A16A] rounded px-3 py-1.5 text-sm text-[#F5F0EB] placeholder-[#89848A] focus:outline-none"
            />
            <button
              onClick={() => {
                setStatusFilter('all');
                setGenreFilter('All');
                setAgeFilter('All');
                setSearchQuery('');
              }}
              className="p-2 rounded border border-[#2E282F] text-[#89848A] hover:text-[#F5F0EB] bg-[#111013]"
              aria-label="Reset filters"
              title="Reset filters"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4 pt-2 border-t border-[#2E282F]/70">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs text-[#89848A] mr-1">{copy.genre}</span>
            {allGenres.map((g) => (
              <button
                key={g}
                onClick={() => setGenreFilter(g)}
                className={`px-2.5 py-1 rounded text-xs transition-colors ${
                  genreFilter === g
                    ? 'bg-[#C5A16A]/20 text-[#C5A16A] border border-[#C5A16A]/50'
                    : 'text-[#89848A] hover:text-[#F5F0EB]'
                }`}
              >
                {g === 'All' ? copy.allOpt : g}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-1.5 ml-auto">
            <span className="text-xs text-[#89848A] mr-1">{copy.age}</span>
            {ageRatings.map((a) => (
              <button
                key={a}
                onClick={() => setAgeFilter(a)}
                className={`px-2.5 py-1 rounded text-xs transition-colors ${
                  ageFilter === a
                    ? 'bg-[#641E32] text-[#F5F0EB]'
                    : 'text-[#89848A] hover:text-[#F5F0EB]'
                }`}
              >
                {a === 'All' ? copy.allOpt : a}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <div className="text-center py-20 bg-[#191619] border border-[#2E282F] rounded-md">
          <p className="font-editorial text-2xl text-[#F5F0EB]">{copy.empty}</p>
          <p className="text-sm text-[#89848A] mt-1">{copy.emptySub}</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 sm:gap-5">
          {filtered.map((m) => (
            <MovieCard key={m.id} movie={m} />
          ))}
        </div>
      )}
    </div>
  );
};
