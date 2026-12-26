import React, { useRef } from 'react';
import { ChevronLeft, ChevronRight, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Movie } from '../types/cinema';
import { MovieCard } from './MovieCard';
import { useApp } from '../context/AppContext';

interface MovieCarouselProps {
  title: string;
  movies: Movie[];
  viewAllLink?: string;
}

export const MovieCarousel: React.FC<MovieCarouselProps> = ({ title, movies, viewAllLink }) => {
  const { t } = useApp();
  const scrollRef = useRef<HTMLDivElement>(null);

  const scroll = (dir: 'left' | 'right') => {
    if (!scrollRef.current) return;
    const offset = dir === 'left' ? -520 : 520;
    scrollRef.current.scrollBy({ left: offset, behavior: 'smooth' });
  };

  if (movies.length === 0) return null;

  return (
    <section className="py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between mb-6">
          <div>
            <div className="w-8 h-[2px] bg-[#C5A16A] mb-2" />
            <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#F5F0EB] tracking-tight">
              {title}
            </h2>
          </div>

          <div className="flex items-center gap-2">
            {viewAllLink && (
              <Link
                to={viewAllLink}
                className="inline-flex items-center gap-1 text-xs uppercase tracking-wider text-[#C5A16A] hover:text-[#F5F0EB] mr-2 transition-colors whitespace-nowrap shrink-0"
              >
                {t('btn_view_all')} <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            )}
            <button
              onClick={() => scroll('left')}
              aria-label="Scroll left"
              className="p-2 rounded border border-[#2E282F] bg-[#191619] hover:border-[#C5A16A] text-[#F5F0EB] transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => scroll('right')}
              aria-label="Scroll right"
              className="p-2 rounded border border-[#2E282F] bg-[#191619] hover:border-[#C5A16A] text-[#F5F0EB] transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div
          ref={scrollRef}
          className="flex gap-5 overflow-x-auto no-scrollbar pb-4 scroll-smooth"
        >
          {movies.map((m) => (
            <MovieCard key={m.id} movie={m} compact />
          ))}
        </div>
      </div>
    </section>
  );
};
