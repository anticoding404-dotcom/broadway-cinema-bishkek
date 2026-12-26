import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { Printer, ArrowLeft, Calendar, Clock, MapPin, AlertCircle } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { QrCodeSvg } from '../components/QrCodeSvg';

export const TicketPage: React.FC = () => {
  const { bookingId } = useParams<{ bookingId: string }>();
  const { bookings, movies, halls, getMovieTitle, t, language } = useApp();

  const copy = {
    RU: {
      notFound: 'Билет не найден',
      notFoundSub: 'Возможно, демо-билет был удалён из локального хранилища.',
      bookNew: 'Выбрать новые места',
      back: 'Мои билеты',
      print: 'Печать / PDF',
      demoWarn: 'ТОЛЬКО ДЕМО-БРОНЬ: этот электронный билет — демонстрационный прототип и не является реальной покупкой.',
      ref: 'Код брони',
      seats: 'Выбранные места',
      row: 'Ряд',
      seat: 'Место',
      bar: 'Кино-бар',
      totalDemo: 'Итого (Демо)',
      guest: 'Гость',
      issued: 'Выдан',
    },
    KG: {
      notFound: 'Билет табылган жок',
      notFoundSub: 'Демо-билет жергиликтүү сактагычтан өчүрүлгөн болушу мүмкүн.',
      bookNew: 'Жаңы орун тандоо',
      back: 'Менин билеттерим',
      print: 'Басып чыгаруу / PDF',
      demoWarn: 'ДЕМО-БРОНДОО ГАНА: бул электрондук билет демонстрациялык прототип болуп саналат.',
      ref: 'Бронь коду',
      seats: 'Тандалган орундар',
      row: 'Катар',
      seat: 'Орун',
      bar: 'Кино-бар',
      totalDemo: 'Жалпы (Демо)',
      guest: 'Конок',
      issued: 'Берилди',
    },
    EN: {
      notFound: 'Digital Ticket Not Found',
      notFoundSub: 'This demo ticket may have been cleared from local storage.',
      bookNew: 'Book New Seats',
      back: 'My Tickets & History',
      print: 'Print / PDF',
      demoWarn: 'DEMO BOOKING ONLY: This digital ticket is a simulated demonstration and is not a real purchase.',
      ref: 'Reference',
      seats: 'Reserved Seats',
      row: 'Row',
      seat: 'Seat',
      bar: 'Concession',
      totalDemo: 'Total (Demo)',
      guest: 'Guest',
      issued: 'Issued',
    },
  }[language];

  const booking = bookings.find((b) => b.id === bookingId);

  if (!booking) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="font-editorial text-4xl text-[#F5F0EB]">{copy.notFound}</h1>
        <p className="text-sm text-[#89848A]">{copy.notFoundSub}</p>
        <Link
          to="/booking"
          className="inline-block bg-[#641E32] text-[#F5F0EB] px-6 py-2.5 rounded text-sm"
        >
          {copy.bookNew}
        </Link>
      </div>
    );
  }

  const movie = movies.find((m) => m.id === booking.movieId);
  const hall = halls.find((h) => h.id === booking.hallId);

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 sm:py-12 min-h-screen space-y-6">
      <div className="flex items-center justify-between gap-2 no-print">
        <Link
          to="/account"
          className="inline-flex items-center gap-1.5 text-xs uppercase tracking-wider text-[#C5A16A] hover:text-[#F5F0EB]"
        >
          <ArrowLeft className="w-4 h-4" /> {copy.back}
        </Link>
        <button
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 bg-[#641E32] hover:bg-[#7E2740] text-[#F5F0EB] px-4 py-2 rounded text-xs font-medium border border-[#C5A16A]/30 shrink-0"
        >
          <Printer className="w-4 h-4 text-[#C5A16A]" />
          {copy.print}
        </button>
      </div>

      {/* Demo Warning */}
      <div className="bg-[#3D101F]/40 border border-[#641E32] rounded-md p-3.5 flex items-center gap-3 text-xs text-[#F5F0EB] no-print">
        <AlertCircle className="w-4 h-4 text-[#C5A16A] shrink-0" />
        <span>{copy.demoWarn}</span>
      </div>

      {/* Premium Digital Ticket */}
      <div className="print-ticket bg-[#191619] border border-[#C5A16A]/40 rounded-lg overflow-hidden shadow-2xl">
        {/* Top Burgundy Header */}
        <div className="bg-gradient-to-r from-[#3D101F] via-[#641E32] to-[#3D101F] px-4 sm:px-6 py-4 sm:py-5 flex items-center justify-between gap-3 border-b border-[#C5A16A]/30">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-sm bg-[#111013] border border-[#C5A16A]/60 flex items-center justify-center shrink-0 ticket-logo-box">
              <span className="font-editorial text-lg sm:text-xl font-bold text-[#F5F0EB]">B</span>
            </div>
            <div className="min-w-0">
              <p className="font-editorial text-sm sm:text-xl font-semibold tracking-[0.12em] text-[#F5F0EB] whitespace-nowrap">
                BROADWAY
              </p>
              <p className="text-[9px] sm:text-[10px] tracking-[0.18em] text-[#C5A16A] uppercase truncate">
                Asia Mall · Demo Ticket
              </p>
            </div>
          </div>
          <div className="text-right shrink-0">
            <span className="text-[10px] uppercase tracking-wider text-[#F5F0EB]/70 block">
              {copy.ref}
            </span>
            <span className="font-mono text-xs sm:text-sm font-bold text-[#C5A16A] whitespace-nowrap">
              {booking.referenceCode}
            </span>
          </div>
        </div>

        {/* Main Body */}
        <div className="p-6 sm:p-8 grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
          {movie && (
            <div className="md:col-span-3">
              <img
                src={movie.posterUrl}
                alt={getMovieTitle(movie)}
                className="w-32 md:w-full aspect-[2/3] object-cover rounded border border-[#2E282F] mx-auto"
              />
            </div>
          )}

          <div className="md:col-span-6 space-y-4">
            <div>
              <span className="text-[11px] uppercase tracking-wider text-[#C5A16A]">
                {movie?.ageRating || '12+'} · {hall?.name}
              </span>
              <h1 className="font-editorial text-3xl font-semibold text-[#F5F0EB] mt-1">
                {movie ? getMovieTitle(movie) : 'Broadway Screening'}
              </h1>
            </div>

            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-[#C5A16A]" />
                <span>{booking.date}</span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-[#C5A16A]" />
                <span className="font-semibold">{booking.time}</span>
              </div>
              <div className="col-span-2 flex items-center gap-2 text-xs text-[#89848A]">
                <MapPin className="w-4 h-4 text-[#C5A16A]" />
                <span>Broadway Asia Mall · {hall?.name}</span>
              </div>
            </div>

            <div className="bg-[#111013] border border-[#2E282F] rounded p-3.5 space-y-2">
              <span className="text-[11px] uppercase tracking-wider text-[#89848A] block">
                {copy.seats}
              </span>
              <div className="flex flex-wrap gap-2">
                {booking.seats.map((s) => (
                  <span
                    key={s.id}
                    className="px-2.5 py-1 rounded bg-[#641E32] text-[#F5F0EB] text-xs font-semibold border border-[#C5A16A]/30"
                  >
                    {copy.row} {s.row} · {copy.seat} {s.number}
                  </span>
                ))}
              </div>
            </div>

            {booking.foodItems.length > 0 && (
              <div className="text-xs text-[#89848A]">
                <span className="text-[#C5A16A] font-medium">{copy.bar}: </span>
                {booking.foodItems.map((f) => `${f.quantity}× ${f.name}`).join(', ')}
              </div>
            )}
          </div>

          {/* QR Code */}
          <div className="md:col-span-3 flex flex-col items-center justify-center border-t md:border-t-0 md:border-l border-dashed border-[#2E282F] pt-6 md:pt-0 md:pl-6 space-y-3">
            <QrCodeSvg value={`${booking.referenceCode}|${booking.movieId}|${booking.date}`} size={132} />
            <div className="text-center">
              <span className="text-[11px] text-[#89848A] block">{copy.totalDemo}</span>
              <span className="text-xl font-bold text-[#C5A16A]">
                {booking.totalPriceKgs} {t('currency')}
              </span>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="bg-[#111013] px-6 py-3 border-t border-[#2E282F] flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#89848A]">
          <span>{copy.guest}: {booking.userName}</span>
          <span>{copy.issued}: {new Date(booking.createdAt).toLocaleString()}</span>
        </div>
      </div>
    </div>
  );
};
