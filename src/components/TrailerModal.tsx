import React, { useEffect } from 'react';
import { X, ExternalLink } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const TrailerModal: React.FC = () => {
  const { trailerMovie, setTrailerMovie, getMovieTitle } = useApp();

  useEffect(() => {
    if (!trailerMovie) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setTrailerMovie(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [trailerMovie, setTrailerMovie]);

  if (!trailerMovie) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={() => setTrailerMovie(null)}
    >
      <div
        className="w-full max-w-4xl bg-[#191619] border border-[#2E282F] rounded-lg overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#2E282F]">
          <div>
            <h3 className="font-editorial text-xl text-[#F5F0EB]">
              {getMovieTitle(trailerMovie)} — Official Trailer
            </h3>
            <p className="text-xs text-[#89848A]">
              {trailerMovie.director} · {trailerMovie.durationMin} min
            </p>
          </div>
          <div className="flex items-center gap-3">
            {!trailerMovie.trailerMp4Url && (
              <a
                href={`https://www.youtube.com/watch?v=${trailerMovie.trailerYoutubeId}`}
                target="_blank"
                rel="noreferrer"
                className="text-xs text-[#C5A16A] hover:underline inline-flex items-center gap-1"
              >
                YouTube <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}
            <button
              onClick={() => setTrailerMovie(null)}
              aria-label="Close trailer"
              className="p-1.5 rounded hover:bg-[#221E23] text-[#89848A] hover:text-[#F5F0EB]"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>
        <div className="aspect-video bg-black">
          {trailerMovie.trailerMp4Url ? (
            <video
              key={trailerMovie.id}
              src={trailerMovie.trailerMp4Url}
              poster={trailerMovie.backdropUrl}
              controls
              autoPlay
              playsInline
              className="w-full h-full object-contain"
            />
          ) : (
            <iframe
              className="w-full h-full"
              src={`https://www.youtube.com/embed/${trailerMovie.trailerYoutubeId}?autoplay=1`}
              title={trailerMovie.title}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          )}
        </div>
      </div>
    </div>
  );
};
