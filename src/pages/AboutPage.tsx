import React from 'react';
import { Link } from 'react-router-dom';
import { Eye, Sparkles, ShieldCheck, MapPin } from 'lucide-react';

export const AboutPage: React.FC = () => {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-12 min-h-screen">
      <div className="space-y-4">
        <div className="w-10 h-[2px] bg-[#C5A16A]" />
        <h1 className="font-editorial text-4xl sm:text-5xl font-semibold text-[#F5F0EB]">
          Broadway Cinema — Bishkek Digital Redesign Concept
        </h1>
        <p className="text-base text-[#89848A] leading-relaxed max-w-3xl">
          This platform is an independent product redesign concept crafted for Broadway Cinema in Bishkek, Kyrgyzstan. It elevates movie discovery and ticket booking with an interactive 3D Cinema Seat Preview engine.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-[#191619] border border-[#2E282F] rounded-md p-6 space-y-3">
          <Eye className="w-6 h-6 text-[#C5A16A]" />
          <h3 className="font-editorial text-2xl text-[#F5F0EB]">3D Sightline Preview</h3>
          <p className="text-sm text-[#89848A] leading-relaxed">
            Built with Three.js, visitors can sit virtually in any seat at eye level and inspect the exact screen perspective before booking.
          </p>
        </div>

        <div className="bg-[#191619] border border-[#2E282F] rounded-md p-6 space-y-3">
          <Sparkles className="w-6 h-6 text-[#C5A16A]" />
          <h3 className="font-editorial text-2xl text-[#F5F0EB]">Luxury Editorial UI</h3>
          <p className="text-sm text-[#89848A] leading-relaxed">
            Deep burgundy (#641E32), warm ivory typography, and dark theater-grade surfaces designed for effortless clarity on desktop and mobile.
          </p>
        </div>

        <div className="bg-[#191619] border border-[#2E282F] rounded-md p-6 space-y-3">
          <ShieldCheck className="w-6 h-6 text-[#C5A16A]" />
          <h3 className="font-editorial text-2xl text-[#F5F0EB]">Transparent Demo</h3>
          <p className="text-sm text-[#89848A] leading-relaxed">
            All schedules, hall dimensions, seat availability, and digital tickets are simulated locally in-browser as a working product prototype.
          </p>
        </div>
      </div>

      <div className="bg-[#191619] border border-[#641E32]/60 rounded-md p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-xs uppercase tracking-widest text-[#C5A16A]">
            <MapPin className="w-4 h-4" /> Bishkek, Kyrgyzstan
          </div>
          <h2 className="font-editorial text-3xl text-[#F5F0EB]">
            Experience the 3D Auditorium Now
          </h2>
        </div>
        <Link
          to="/booking"
          className="bg-[#641E32] hover:bg-[#7E2740] text-[#F5F0EB] px-6 py-3 rounded text-sm font-medium border border-[#C5A16A]/30 transition-colors shrink-0"
        >
          Launch Seat Booking
        </Link>
      </div>
    </div>
  );
};
