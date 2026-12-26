import React from 'react';
import { Link } from 'react-router-dom';
import { Eye, Sparkles, ShieldCheck, MapPin } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const AboutPage: React.FC = () => {
  const { language } = useApp();

  const copy = {
    RU: {
      title: 'Broadway Cinema — Концепт цифрового редизайна (Бишкек)',
      sub: 'Этот проект — современный редизайн цифровой платформы кинотеатра Broadway в ТРЦ Asia Mall (Бишкек, Кыргызстан) с интерактивным 3D-просмотром мест.',
      c1Title: '3D-обзор с кресла',
      c1Desc: 'На базе Three.js зритель может виртуально сесть на любое место на уровне глаз и оценить перспективу экрана до покупки билета.',
      c2Title: 'Премиальный интерфейс',
      c2Desc: 'Фирменный бордовый цвет (#641E32), тёплая типографика и тёмные кинотеатральные поверхности для максимального комфорта на ПК и телефоне.',
      c3Title: 'Прозрачное демо',
      c3Desc: 'Расписание, геометрия залов, наличие мест и электронные билеты моделируются локально в браузере как рабочий прототип.',
      ctaTitle: 'Попробуйте 3D-выбор мест прямо сейчас',
      ctaBtn: 'Перейти к выбору мест',
    },
    KG: {
      title: 'Broadway Cinema — Санариптик редизайн концепти (Бишкек)',
      sub: 'Бул долбоор Бишкектеги Asia Mall соода борборундагы Broadway кинотеатры үчүн интерактивдүү 3D орун көрүү платформасы.',
      c1Title: '3D орун көрүнүшү',
      c1Desc: 'Three.js негизинде көрүүчү каалаган орунга отуруп, экрандын көрүнүшүн билет алардан мурун баалай алат.',
      c2Title: 'Премиум дизайн',
      c2Desc: 'Фирмалык кочкул кызыл түс (#641E32) жана телефондо да, компьютерде да ыңгайлуу интерфейс.',
      c3Title: 'Демо-прототип',
      c3Desc: 'Расписание, залдардын өлчөмдөрү жана билеттер браузерде локалдык түрдө иштейт.',
      ctaTitle: '3D залды азыр сынап көрүңүз',
      ctaBtn: 'Орун тандоого өтүү',
    },
    EN: {
      title: 'Broadway Cinema — Bishkek Digital Redesign Concept',
      sub: 'This platform is a modern digital redesign concept crafted for Broadway Cinema in Asia Mall, Bishkek, Kyrgyzstan, featuring an interactive 3D Seat Preview engine.',
      c1Title: '3D Sightline Preview',
      c1Desc: 'Built with Three.js, visitors can sit virtually in any seat at eye level and inspect the exact screen perspective before booking.',
      c2Title: 'Luxury Editorial UI',
      c2Desc: 'Deep burgundy (#641E32), warm ivory typography, and dark theater-grade surfaces designed for effortless clarity on desktop and mobile.',
      c3Title: 'Transparent Demo',
      c3Desc: 'All schedules, hall dimensions, seat availability, and digital tickets are simulated locally in-browser as a working product prototype.',
      ctaTitle: 'Experience the 3D Auditorium Now',
      ctaBtn: 'Launch Seat Booking',
    },
  }[language];

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-12 min-h-screen">
      <div className="space-y-4">
        <div className="w-10 h-[2px] bg-[#C5A16A]" />
        <h1 className="font-editorial text-4xl sm:text-5xl font-semibold text-[#F5F0EB]">
          {copy.title}
        </h1>
        <p className="text-base text-[#89848A] leading-relaxed max-w-3xl">{copy.sub}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-[#191619] border border-[#2E282F] rounded-md p-6 space-y-3">
          <Eye className="w-6 h-6 text-[#C5A16A]" />
          <h3 className="font-editorial text-2xl text-[#F5F0EB]">{copy.c1Title}</h3>
          <p className="text-sm text-[#89848A] leading-relaxed">{copy.c1Desc}</p>
        </div>

        <div className="bg-[#191619] border border-[#2E282F] rounded-md p-6 space-y-3">
          <Sparkles className="w-6 h-6 text-[#C5A16A]" />
          <h3 className="font-editorial text-2xl text-[#F5F0EB]">{copy.c2Title}</h3>
          <p className="text-sm text-[#89848A] leading-relaxed">{copy.c2Desc}</p>
        </div>

        <div className="bg-[#191619] border border-[#2E282F] rounded-md p-6 space-y-3">
          <ShieldCheck className="w-6 h-6 text-[#C5A16A]" />
          <h3 className="font-editorial text-2xl text-[#F5F0EB]">{copy.c3Title}</h3>
          <p className="text-sm text-[#89848A] leading-relaxed">{copy.c3Desc}</p>
        </div>
      </div>

      <div className="bg-[#191619] border border-[#641E32]/60 rounded-md p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-xs uppercase tracking-widest text-[#C5A16A]">
            <MapPin className="w-4 h-4" /> Asia Mall · Bishkek
          </div>
          <h2 className="font-editorial text-3xl text-[#F5F0EB]">{copy.ctaTitle}</h2>
        </div>
        <Link
          to="/booking"
          className="bg-[#641E32] hover:bg-[#7E2740] text-[#F5F0EB] px-6 py-3 rounded text-sm font-medium border border-[#C5A16A]/30 transition-colors shrink-0"
        >
          {copy.ctaBtn}
        </Link>
      </div>
    </div>
  );
};
