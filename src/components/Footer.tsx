import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Phone, Clock, Sparkles } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const Footer: React.FC = () => {
  const { t, halls, language } = useApp();

  const copy = {
    RU: {
      desc: 'Современный кинотеатр в ТРЦ Asia Mall (Бишкек) с синхронизированным 2D/3D-просмотром мест и мгновенным бронированием.',
      badge: '3D-движок обзора мест',
      nav: 'Навигация',
      locTitle: 'Бишкек · Контакты (Демо)',
      addr: 'Бишкек, пр. Чынгыза Айтматова, 3 (ТРЦ Asia Mall)',
      hours: 'Ежедневно: 10:00 – 01:00',
      note: 'Демо-бронирования моделируются локально и не являются реальной покупкой.',
    },
    KG: {
      desc: 'Бишкектеги Asia Mall соода борборундагы 2D/3D орун көрүү жана тез брондоо системасы бар заманбап кинотеатр.',
      badge: '3D орун көрүү системасы',
      nav: 'Навигация',
      locTitle: 'Бишкек · Дарек (Демо)',
      addr: 'Бишкек, Чыңгыз Айтматов пр., 3 (Asia Mall)',
      hours: 'Күн сайын: 10:00 – 01:00',
      note: 'Демо-брондоо локалдык түрдө иштейт жана чыныгы сатып алуу эмес.',
    },
    EN: {
      desc: 'Modern luxury cinema in Asia Mall (Bishkek) featuring synchronized 2D/3D auditorium seat previews and effortless booking.',
      badge: '3D Seat Sightline Engine',
      nav: 'Navigation',
      locTitle: 'Bishkek Location (Demo)',
      addr: 'Bishkek, Ch. Aitmatov Ave 3 (Asia Mall)',
      hours: 'Daily: 10:00 – 01:00',
      note: 'Demo bookings are simulated locally and are not real purchases.',
    },
  }[language];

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
                Asia Mall · Bishkek
              </p>
            </div>
          </div>
          <p className="text-xs text-[#89848A] leading-relaxed">{copy.desc}</p>
          <div className="inline-flex items-center gap-1.5 text-[11px] text-[#C5A16A] bg-[#111013] px-3 py-1.5 rounded border border-[#2E282F]">
            <Sparkles className="w-3.5 h-3.5" />
            <span>{copy.badge}</span>
          </div>
        </div>

        <div>
          <h4 className="font-editorial text-lg text-[#F5F0EB] mb-4">{copy.nav}</h4>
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
          <h4 className="font-editorial text-lg text-[#F5F0EB] mb-4">{copy.locTitle}</h4>
          <p className="flex items-start gap-2.5">
            <MapPin className="w-4 h-4 text-[#C5A16A] shrink-0 mt-0.5" />
            <span>{copy.addr}</span>
          </p>
          <p className="flex items-center gap-2.5">
            <Clock className="w-4 h-4 text-[#C5A16A] shrink-0" />
            <span>{copy.hours}</span>
          </p>
          <p className="flex items-center gap-2.5">
            <Phone className="w-4 h-4 text-[#C5A16A] shrink-0" />
            <span>+996 (312) 000-000 (Demo)</span>
          </p>
        </div>
      </div>

      <div className="border-t border-[#2E282F] py-5 px-4 text-center text-xs text-[#89848A]">
        {t('footer_location')} · {copy.note}
      </div>
    </footer>
  );
};
