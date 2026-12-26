import React, { useState, useMemo, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import {
  Eye,
  Map as MapIcon,
  Ticket,
  Popcorn,
  Plus,
  Minus,
  CheckCircle2,
  Info,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SeatConfig } from '../types/cinema';
import { SeatMap2D } from '../components/SeatMap2D';
import { Cinema3DView } from '../components/Cinema3DView';
import { availableDates } from '../data/sessionsData';

export const BookingPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const {
    movies,
    halls,
    sessions,
    foodItems,
    foodCart,
    addToFoodCart,
    updateFoodQty,
    createDemoBooking,
    currentUser,
    t,
    getMovieTitle,
    getFoodName,
  } = useApp();

  const paramSessionId = searchParams.get('session');
  const paramHallId = searchParams.get('hall');
  const paramPreview3d = searchParams.get('preview3d') === '1';

  const initialSession = useMemo(() => {
    if (paramSessionId) {
      const found = sessions.find((s) => s.id === paramSessionId);
      if (found) return found;
    }
    if (paramHallId) {
      const found = sessions.find((s) => s.hallId === paramHallId);
      if (found) return found;
    }
    return sessions[0];
  }, [paramSessionId, paramHallId, sessions]);

  const [selectedMovieId, setSelectedMovieId] = useState<string>(initialSession?.movieId || movies[0]?.id);
  const [selectedDate, setSelectedDate] = useState<string>(initialSession?.date || availableDates[0]);
  const [selectedSessionId, setSelectedSessionId] = useState<string>(initialSession?.id || '');

  const [selectedSeats, setSelectedSeats] = useState<SeatConfig[]>([]);
  const [focusedSeatId, setFocusedSeatId] = useState<string | null>(null);
  const [mobileView, setMobileView] = useState<'2d' | '3d'>(paramPreview3d ? '3d' : '2d');

  const [guestName, setGuestName] = useState(currentUser?.name || 'Guest (Demo)');
  const [guestEmail, setGuestEmail] = useState(currentUser?.email || 'guest@broadway-demo.kg');

  const nowShowingMovies = useMemo(
    () => movies.filter((m) => m.status === 'now_showing'),
    [movies]
  );

  // Sessions matching movie & date
  const matchingSessions = useMemo(
    () =>
      sessions.filter(
        (s) => s.movieId === selectedMovieId && s.date === selectedDate
      ),
    [sessions, selectedMovieId, selectedDate]
  );

  // Ensure valid session when movie/date changes
  useEffect(() => {
    if (matchingSessions.length > 0 && !matchingSessions.some((s) => s.id === selectedSessionId)) {
      setSelectedSessionId(matchingSessions[0].id);
      setSelectedSeats([]);
      setFocusedSeatId(null);
    }
  }, [matchingSessions, selectedSessionId]);

  const activeSession = sessions.find((s) => s.id === selectedSessionId) || matchingSessions[0];
  const activeMovie = movies.find((m) => m.id === (activeSession?.movieId || selectedMovieId));
  const activeHall = halls.find((h) => h.id === (activeSession?.hallId || paramHallId)) || halls[0];

  const handleToggleSeat = (seat: SeatConfig) => {
    setFocusedSeatId(seat.id);
    setSelectedSeats((prev) => {
      const exists = prev.some((s) => s.id === seat.id);
      if (exists) {
        return prev.filter((s) => s.id !== seat.id);
      }
      return [...prev, seat];
    });
  };

  const seatsTotal = selectedSeats.reduce(
    (sum, s) =>
      sum +
      (s.category === 'vip'
        ? activeSession?.priceVip || activeHall.vipPriceKgs
        : activeSession?.priceStandard || activeHall.basePriceKgs),
    0
  );

  const foodTotal = foodCart.reduce((sum, f) => sum + f.item.priceKgs * f.quantity, 0);
  const grandTotal = seatsTotal + foodTotal;

  const handleConfirmDemoBooking = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeSession || !activeMovie || !activeHall || selectedSeats.length === 0) return;

    const booking = createDemoBooking({
      movieId: activeMovie.id,
      sessionId: activeSession.id,
      hallId: activeHall.id,
      date: activeSession.date,
      time: activeSession.time,
      seats: selectedSeats.map((s) => ({
        id: s.id,
        row: s.row,
        number: s.number,
        category: s.category,
        price: s.category === 'vip' ? activeSession.priceVip : activeSession.priceStandard,
      })),
      foodItems: foodCart.map((f) => ({
        id: f.item.id,
        name: getFoodName(f.item),
        quantity: f.quantity,
        price: f.item.priceKgs,
      })),
      totalPriceKgs: grandTotal,
      userId: currentUser?.id || 'guest',
      userName: guestName,
      userEmail: guestEmail,
    });

    navigate(`/ticket/${booking.id}`);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 min-h-screen space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="w-8 h-[2px] bg-[#C5A16A] mb-2" />
          <h1 className="font-editorial text-4xl sm:text-5xl font-semibold text-[#F5F0EB]">
            {t('btn_select_seats')} & 3D Preview
          </h1>
          <p className="text-sm text-[#89848A] mt-1">
            Select seats on the 2D map or directly in the 3D auditorium, then preview your view.
          </p>
        </div>

        <div className="inline-flex items-center gap-2 text-xs text-[#C5A16A] bg-[#191619] border border-[#2E282F] px-3.5 py-2 rounded">
          <Info className="w-4 h-4 shrink-0" />
          <span>Demo Booking · No real payment or external seat sync</span>
        </div>
      </div>

      {/* Step 1-3: Movie, Date & Session Selector */}
      <div className="bg-[#191619] border border-[#2E282F] rounded-lg p-4 sm:p-5 grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className="block text-[11px] uppercase tracking-wider text-[#89848A] mb-1.5">
            {t('step_movie')}
          </label>
          <select
            value={selectedMovieId}
            onChange={(e) => setSelectedMovieId(e.target.value)}
            className="w-full bg-[#111013] border border-[#2E282F] rounded px-3 py-2.5 text-sm text-[#F5F0EB] focus:border-[#C5A16A] focus:outline-none"
          >
            {nowShowingMovies.map((m) => (
              <option key={m.id} value={m.id}>
                {getMovieTitle(m)} ({m.ageRating})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-[11px] uppercase tracking-wider text-[#89848A] mb-1.5">
            {t('step_date')}
          </label>
          <select
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="w-full bg-[#111013] border border-[#2E282F] rounded px-3 py-2.5 text-sm text-[#F5F0EB] focus:border-[#C5A16A] focus:outline-none"
          >
            {availableDates.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-[11px] uppercase tracking-wider text-[#89848A] mb-1.5">
            {t('step_session')}
          </label>
          <select
            value={activeSession?.id || ''}
            onChange={(e) => {
              setSelectedSessionId(e.target.value);
              setSelectedSeats([]);
              setFocusedSeatId(null);
            }}
            className="w-full bg-[#111013] border border-[#2E282F] rounded px-3 py-2.5 text-sm text-[#F5F0EB] focus:border-[#C5A16A] focus:outline-none"
          >
            {matchingSessions.map((ses) => {
              const hallObj = halls.find((h) => h.id === ses.hallId);
              return (
                <option key={ses.id} value={ses.id}>
                  {ses.time} — {hallObj?.name} ({ses.format}) · {ses.priceStandard} {t('currency')}
                </option>
              );
            })}
          </select>
        </div>
      </div>

      {/* Mobile 2D / 3D Switcher */}
      <div className="flex lg:hidden bg-[#191619] border border-[#2E282F] rounded-md p-1">
        <button
          type="button"
          onClick={() => setMobileView('2d')}
          className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded text-xs font-medium transition-colors ${
            mobileView === '2d' ? 'bg-[#641E32] text-[#F5F0EB]' : 'text-[#89848A]'
          }`}
        >
          <MapIcon className="w-4 h-4" />
          {t('tab_2d')}
        </button>
        <button
          type="button"
          onClick={() => setMobileView('3d')}
          className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded text-xs font-medium transition-colors ${
            mobileView === '3d' ? 'bg-[#641E32] text-[#F5F0EB]' : 'text-[#89848A]'
          }`}
        >
          <Eye className="w-4 h-4 text-[#C5A16A]" />
          {t('tab_3d')}
        </button>
      </div>

      {/* Synchronized 2D Map + 3D Auditorium */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className={`lg:col-span-5 ${mobileView === '2d' ? 'block' : 'hidden lg:block'} space-y-3`}>
          <SeatMap2D
            hall={activeHall}
            occupiedSeats={activeSession?.occupiedSeats || []}
            selectedSeats={selectedSeats}
            focusedSeatId={focusedSeatId}
            priceStandard={activeSession?.priceStandard || activeHall.basePriceKgs}
            priceVip={activeSession?.priceVip || activeHall.vipPriceKgs}
            onToggleSeat={handleToggleSeat}
          />
          {selectedSeats.length > 0 && (
            <button
              type="button"
              onClick={() => setMobileView('3d')}
              className="lg:hidden w-full py-3 rounded-md bg-[#641E32] hover:bg-[#7E2740] text-[#F5F0EB] text-xs font-medium flex items-center justify-center gap-2 border border-[#C5A16A]/40 shadow-lg"
            >
              <Eye className="w-4 h-4 text-[#C5A16A]" />
              Preview {selectedSeats.map((s) => s.id).join(', ')} in 3D
            </button>
          )}
        </div>

        <div className={`lg:col-span-7 ${mobileView === '3d' ? 'block' : 'hidden lg:block'}`}>
          <Cinema3DView
            hall={activeHall}
            movieTitle={activeMovie ? getMovieTitle(activeMovie) : 'Broadway Premiere'}
            movieBackdropUrl={activeMovie?.backdropUrl}
            movieTrailerMp4Url={activeMovie?.trailerMp4Url}
            movieTrailerYoutubeId={activeMovie?.trailerYoutubeId}
            occupiedSeats={activeSession?.occupiedSeats || []}
            selectedSeats={selectedSeats}
            focusedSeatId={focusedSeatId}
            onFocusSeat={(id) => setFocusedSeatId(id)}
            onToggleSeat={handleToggleSeat}
            onReturnTo2D={() => setMobileView('2d')}
          />
        </div>
      </div>

      {/* Bottom: Food Add-ons & Booking Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Quick Food Add-on */}
        <div className="lg:col-span-7 bg-[#191619] border border-[#2E282F] rounded-lg p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-editorial text-2xl text-[#F5F0EB] flex items-center gap-2">
              <Popcorn className="w-5 h-5 text-[#C5A16A]" />
              Add Cinema Snacks & Drinks
            </h3>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {foodItems.slice(0, 4).map((item) => {
              const inCart = foodCart.find((c) => c.item.id === item.id);
              return (
                <div
                  key={item.id}
                  className="bg-[#111013] border border-[#2E282F] rounded p-3 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-[#F5F0EB] truncate">
                      {getFoodName(item)}
                    </p>
                    <p className="text-xs text-[#C5A16A]">
                      {item.priceKgs} {t('currency')} · {item.size}
                    </p>
                  </div>
                  {inCart ? (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => updateFoodQty(item.id, inCart.quantity - 1)}
                        className="p-1 rounded bg-[#191619] border border-[#2E282F] text-[#F5F0EB]"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="text-xs font-semibold w-4 text-center">{inCart.quantity}</span>
                      <button
                        type="button"
                        onClick={() => updateFoodQty(item.id, inCart.quantity + 1)}
                        className="p-1 rounded bg-[#641E32] text-[#F5F0EB]"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => addToFoodCart(item)}
                      className="px-3 py-1.5 rounded bg-[#191619] hover:bg-[#641E32] border border-[#2E282F] text-xs text-[#F5F0EB] transition-colors shrink-0"
                    >
                      + Add
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Summary & Confirm */}
        <form
          onSubmit={handleConfirmDemoBooking}
          className="lg:col-span-5 bg-[#191619] border border-[#641E32]/60 rounded-lg p-6 space-y-5"
        >
          <h3 className="font-editorial text-2xl text-[#F5F0EB]">{t('booking_summary')}</h3>

          <div className="space-y-2 text-sm border-b border-[#2E282F] pb-4">
            <div className="flex justify-between">
              <span className="text-[#89848A]">Movie</span>
              <span className="text-[#F5F0EB] font-medium">
                {activeMovie ? getMovieTitle(activeMovie) : '-'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#89848A]">Hall & Time</span>
              <span className="text-[#F5F0EB]">
                {activeHall.name} · {activeSession?.date} {activeSession?.time}
              </span>
            </div>
            <div className="flex justify-between items-start">
              <span className="text-[#89848A]">Selected Seats</span>
              <span className="text-[#C5A16A] font-medium text-right">
                {selectedSeats.length > 0
                  ? selectedSeats.map((s) => `${s.row}-${s.number}`).join(', ')
                  : 'None selected'}
              </span>
            </div>
            {foodCart.length > 0 && (
              <div className="flex justify-between items-start">
                <span className="text-[#89848A]">Food & Drinks</span>
                <span className="text-[#F5F0EB] text-right">
                  {foodTotal} {t('currency')}
                </span>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              required
              value={guestName}
              onChange={(e) => setGuestName(e.target.value)}
              placeholder="Your Name"
              className="bg-[#111013] border border-[#2E282F] rounded px-3 py-2 text-xs text-[#F5F0EB] focus:border-[#C5A16A] focus:outline-none"
            />
            <input
              type="email"
              required
              value={guestEmail}
              onChange={(e) => setGuestEmail(e.target.value)}
              placeholder="Email for Demo Ticket"
              className="bg-[#111013] border border-[#2E282F] rounded px-3 py-2 text-xs text-[#F5F0EB] focus:border-[#C5A16A] focus:outline-none"
            />
          </div>

          <div className="flex items-center justify-between pt-1">
            <span className="text-sm text-[#89848A]">{t('total')}</span>
            <span className="text-2xl font-semibold text-[#F5F0EB]">
              {grandTotal} <span className="text-sm text-[#C5A16A]">{t('currency')}</span>
            </span>
          </div>

          <button
            type="submit"
            disabled={selectedSeats.length === 0}
            className="w-full py-3.5 rounded bg-[#641E32] hover:bg-[#7E2740] disabled:bg-[#2E282F] disabled:text-[#89848A] text-[#F5F0EB] text-sm font-medium flex items-center justify-center gap-2 transition-colors border border-[#C5A16A]/25"
          >
            <Ticket className="w-4 h-4 text-[#C5A16A]" />
            {t('confirm_demo_booking')}
          </button>

          <p className="text-[11px] text-[#89848A] text-center flex items-center justify-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-[#C5A16A]" />
            Generates an instant demo digital ticket with QR code.
          </p>
        </form>
      </div>
    </div>
  );
};
