import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Phone, Clock, Sparkles } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const Footer: React.FC = () => {
  const { t, halls } = useApp();

  return (
    <footer className="bg-[#191619] border-t border-[#2E282F] mt-12 sm:mt-20 pb-20 sm:pb-0 no-print">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 grid grid-cols-1 md:grid-cols-4 gap-8">
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-sm bg-[#641E32] border border-[#C5A16A]/40 flex items-center justify-center">
              <span className="font-editorial text-xl font-bold text-[#F5F0EB]">B</span>
            </div>
            <div>
              <p className="font-editorial text-lg font-semibold tracking-[0.16em] text-[#F5F0EB]">
                BROADWAY
              </p>
              <p className="text-[10px] tracking-[0.28em] text-[#C5A16A] uppercase">
                Bishkek · Kyrgyzstan
              </p>
            </div>
          </div>
          <p className="text-xs text-[#89848A] leading-relaxed">
            A modern luxury cinema concept for Bishkek featuring synchronized 2D/3D auditorium seat previews, curated premieres, and effortless booking.
          </p>
          <div className="inline-flex items-center gap-1.5 text-[11px] text-[#C5A16A] bg-[#111013] px-3 py-1.5 rounded border border-[#2E282F]">
            <Sparkles className="w-3.5 h-3.5" />
            <span>3D Seat Sightline Engine</span>
          </div>
        </div>

        <div>
          <h4 className="font-editorial text-lg text-[#F5F0EB] mb-4">Navigation</h4>
          <ul className="space-y-2.5 text-sm text-[#89848A]">
            <li><Link to="/movies" className="hover:text-[#F5F0EB] transition-colors">{t('nav_movies')}</Link></li>
            <li><Link to="/coming-soon" className="hover:text-[#F5F0EB] transition-colors">{t('nav_coming_soon')}</Link></li>
            <li><Link to="/cinemas" className="hover:text-[#F5F0EB] transition-colors">{t('nav_cinemas')}</Link></li>
            <li><Link to="/food" className="hover:text-[#F5F0EB] transition-colors">{t('nav_food')}</Link></li>
            <li><Link to="/booking" className="hover:text-[#F5F0EB] transition-colors">{t('btn_buy_tickets')}</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-editorial text-lg text-[#F5F0EB] mb-4">{t('section_halls')}</h4>
          <ul className="space-y-2.5 text-sm text-[#89848A]">
            {halls.map((h) => (
              <li key={h.id}>
                <Link to={`/cinemas?hall=${h.id}`} className="hover:text-[#C5A16A] transition-colors">
                  {h.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="space-y-3 text-sm text-[#89848A]">
          <h4 className="font-editorial text-lg text-[#F5F0EB] mb-4">Bishkek Location (Demo)</h4>
          <p className="flex items-start gap-2.5">
            <MapPin className="w-4 h-4 text-[#C5A16A] shrink-0 mt-0.5" />
            <span>Bishkek, Kyrgyzstan (Demo Redesign Showcase)</span>
          </p>
          <p className="flex items-center gap-2.5">
            <Clock className="w-4 h-4 text-[#C5A16A] shrink-0" />
            <span>Daily: 10:00 – 01:00</span>
          </p>
          <p className="flex items-center gap-2.5">
            <Phone className="w-4 h-4 text-[#C5A16A] shrink-0" />
            <span>+996 (312) 000-000 (Demo)</span>
          </p>
        </div>
      </div>

      <div className="border-t border-[#2E282F] py-5 px-4 text-center text-xs text-[#89848A]">
        {t('footer_location')} · Demo bookings are simulated locally and are not real purchases.
      </div>
    </footer>
  );
};
