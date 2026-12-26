import React, { useMemo } from 'react';
import { Accessibility, Crown } from 'lucide-react';
import { CinemaHall, SeatConfig } from '../types/cinema';
import { generateSeatsForHall } from '../data/hallsData';
import { useApp } from '../context/AppContext';

interface SeatMap2DProps {
  hall: CinemaHall;
  occupiedSeats: string[];
  selectedSeats: SeatConfig[];
  focusedSeatId: string | null;
  priceStandard: number;
  priceVip: number;
  onToggleSeat: (seat: SeatConfig) => void;
}

export const SeatMap2D: React.FC<SeatMap2DProps> = ({
  hall,
  occupiedSeats,
  selectedSeats,
  focusedSeatId,
  priceStandard,
  priceVip,
  onToggleSeat,
}) => {
  const { t } = useApp();
  const seats = useMemo(() => generateSeatsForHall(hall), [hall]);

  const rowsMap = useMemo(() => {
    const map = new Map<string, SeatConfig[]>();
    seats.forEach((s) => {
      const arr = map.get(s.row) || [];
      arr.push(s);
      map.set(s.row, arr);
    });
    return Array.from(map.entries());
  }, [seats]);

  const selectedIds = new Set(selectedSeats.map((s) => s.id));
  const occupiedSet = new Set(occupiedSeats);

  return (
    <div className="bg-[#191619] border border-[#2E282F] rounded-lg p-4 sm:p-6 select-none">
      {/* Screen */}
      <div className="mb-8 flex flex-col items-center">
        <div className="w-4/5 max-w-md h-3 rounded-t-full bg-gradient-to-b from-[#C5A16A]/80 to-[#C5A16A]/10 shadow-[0_6px_28px_rgba(197,161,106,0.35)]" />
        <span className="text-[10px] tracking-[0.35em] text-[#C5A16A] uppercase mt-2">
          {t('screen_label')} · {hall.screenWidthMeters}m (Demo)
        </span>
      </div>

      {/* Seat Grid */}
      <div className="overflow-x-auto pb-3">
        <div className="flex flex-col items-center gap-1.5">
          {rowsMap.map(([rowLetter, rowSeats]) => (
            <div key={rowLetter} className="flex items-center gap-1">
              <span className="w-3.5 text-[10px] font-semibold text-[#89848A] text-right shrink-0">
                {rowLetter}
              </span>

              <div className="flex items-center gap-[2.5px]">
                {rowSeats.map((seat) => {
                  const isOccupied = occupiedSet.has(seat.id);
                  const isSelected = selectedIds.has(seat.id);
                  const isFocused = focusedSeatId === seat.id;
                  const price = seat.category === 'vip' ? priceVip : priceStandard;

                  let seatClasses =
                    'bg-[#3A6B4C]/85 hover:bg-[#49855F] border-[#52996C]/50 text-[#F5F0EB] cursor-pointer';
                  if (isOccupied) {
                    seatClasses =
                      'bg-[#343136] border-[#423E45] text-[#6B676D] cursor-not-allowed opacity-70';
                  } else if (isSelected) {
                    seatClasses =
                      'bg-[#641E32] border-[#C5A16A] text-[#F5F0EB] ring-2 ring-[#C5A16A]/60 scale-105 cursor-pointer shadow-md shadow-[#641E32]/50';
                  } else if (seat.category === 'vip') {
                    seatClasses =
                      'bg-[#3A6B4C]/70 hover:bg-[#49855F] border-[#C5A16A] text-[#F5F0EB] cursor-pointer';
                  }

                  return (
                    <React.Fragment key={seat.id}>
                      <button
                        type="button"
                        disabled={isOccupied}
                        onClick={() => onToggleSeat(seat)}
                        title={`Row ${seat.row}, Seat ${seat.number} (${seat.category.toUpperCase()}) — ${price} ${t('currency')}`}
                        className={`relative w-[18px] h-[20px] sm:w-[21px] sm:h-[22px] rounded-t-sm rounded-b-[2px] border text-[8px] font-semibold flex items-center justify-center transition-all duration-150 ${seatClasses} ${
                          isFocused ? 'outline outline-2 outline-offset-1 outline-[#C5A16A]' : ''
                        }`}
                      >
                        {seat.category === 'accessible' && !isOccupied ? (
                          <Accessibility className="w-3 h-3" />
                        ) : (
                          seat.number
                        )}
                        {seat.category === 'vip' && !isSelected && !isOccupied && (
                          <Crown className="w-2 h-2 text-[#C5A16A] absolute -top-1 -right-1" />
                        )}
                      </button>
                      {seat.isAisleAfter && <div className="w-2" aria-hidden="true" />}
                    </React.Fragment>
                  );
                })}
              </div>

              <span className="w-3.5 text-[10px] font-semibold text-[#89848A] text-left shrink-0">
                {rowLetter}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Legend */}
      <div className="mt-6 pt-4 border-t border-[#2E282F] flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-[#89848A]">
        <div className="flex items-center gap-2">
          <span className="w-4 h-4 rounded-t-sm bg-[#3A6B4C] border border-[#52996C]/60 inline-block" />
          <span>{t('seat_available')}</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-4 h-4 rounded-t-sm bg-[#641E32] border border-[#C5A16A] inline-block" />
          <span>{t('seat_selected')}</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-4 h-4 rounded-t-sm bg-[#343136] border border-[#423E45] inline-block" />
          <span>{t('seat_occupied')}</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-4 h-4 rounded-t-sm bg-[#3A6B4C]/70 border border-[#C5A16A] inline-block" />
          <span>{t('seat_vip')}</span>
        </div>
        <div className="flex items-center gap-2">
          <Accessibility className="w-4 h-4 text-[#C5A16A]" />
          <span>{t('seat_accessible')}</span>
        </div>
      </div>
    </div>
  );
};
