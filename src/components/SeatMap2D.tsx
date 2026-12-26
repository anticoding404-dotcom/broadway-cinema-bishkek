import React, { useMemo, useState, useRef, useEffect } from 'react';
import { Accessibility, Crown, ZoomIn, Maximize2 } from 'lucide-react';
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
  const containerRef = useRef<HTMLDivElement>(null);
  const [containerWidth, setContainerWidth] = useState(340);
  const [zoomed, setZoomed] = useState(false);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const update = () => setContainerWidth(el.clientWidth || 340);
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const rowsMap = useMemo(() => {
    const map = new Map<string, SeatConfig[]>();
    seats.forEach((s) => {
      const arr = map.get(s.row) || [];
      arr.push(s);
      map.set(s.row, arr);
    });
    return Array.from(map.entries());
  }, [seats]);

  const maxRowSeats = useMemo(
    () => Math.max(...rowsMap.map(([, r]) => r.length), 8),
    [rowsMap]
  );

  // Natural grid width at comfortable 28px seat size:
  // seats * 28 + (seats - 1) * 4 + rowLabels(36) + sideAisles(16) + padding(16)
  const naturalWidth = maxRowSeats * 28 + (maxRowSeats - 1) * 4 + 68;
  const fitScale = Math.min(1, Math.max(0.45, (containerWidth - 8) / naturalWidth));
  const activeScale = zoomed ? Math.max(1.08, fitScale * 1.55) : fitScale;
  const rowHeightPx = 32;
  const scaledHeight = rowsMap.length * rowHeightPx * activeScale + 8;

  const selectedIds = new Set(selectedSeats.map((s) => s.id));
  const occupiedSet = new Set(occupiedSeats);

  return (
    <div className="bg-[#191619] border border-[#2E282F] rounded-lg p-3.5 sm:p-5 select-none">
      {/* Screen & Zoom Toggle */}
      <div className="mb-5 flex flex-col items-center relative">
        <div className="w-full flex items-center justify-between mb-2">
          <span className="text-[10px] uppercase tracking-wider text-[#89848A]">
            {hall.name}
          </span>
          <button
            type="button"
            onClick={() => setZoomed((z) => !z)}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#111013] border border-[#2E282F] hover:border-[#C5A16A] text-[11px] text-[#C5A16A] transition-colors"
          >
            {zoomed ? (
              <>
                <Maximize2 className="w-3 h-3" /> {t('btn_fit_all')}
              </>
            ) : (
              <>
                <ZoomIn className="w-3 h-3" /> {t('btn_zoom_in')}
              </>
            )}
          </button>
        </div>
        <div className="w-4/5 max-w-md h-2.5 rounded-t-full bg-gradient-to-b from-[#C5A16A]/85 to-[#C5A16A]/10 shadow-[0_6px_24px_rgba(197,161,106,0.35)]" />
        <span className="text-[10px] tracking-[0.3em] text-[#C5A16A] uppercase mt-1.5">
          {t('screen_label')} · {hall.screenWidthMeters}m
        </span>
      </div>

      {/* Auto-scaled Seat Grid (never clips in Fit mode, scrollable when Zoomed) */}
      <div
        ref={containerRef}
        className={`w-full ${zoomed ? 'overflow-x-auto pb-2' : 'overflow-hidden'}`}
      >
        <div
          style={{
            height: `${scaledHeight}px`,
            width: zoomed ? `${naturalWidth * activeScale}px` : '100%',
            display: 'flex',
            justifyContent: zoomed ? 'flex-start' : 'center',
          }}
        >
          <div
            style={{
              width: `${naturalWidth}px`,
              transform: `scale(${activeScale})`,
              transformOrigin: zoomed ? 'top left' : 'top center',
            }}
            className="flex flex-col items-center gap-1 shrink-0"
          >
            {rowsMap.map(([rowLetter, rowSeats]) => (
              <div key={rowLetter} className="flex items-center gap-1.5 h-7">
                <span className="w-4 text-[11px] font-semibold text-[#89848A] text-right shrink-0">
                  {rowLetter}
                </span>

                <div className="flex items-center gap-1">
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
                        'bg-[#641E32] border-[#C5A16A] text-[#F5F0EB] ring-2 ring-[#C5A16A]/70 scale-105 cursor-pointer shadow-md shadow-[#641E32]/50';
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
                          aria-label={`${seat.row}-${seat.number} (${seat.category}) ${price} ${t('currency')}`}
                          title={`${seat.row}-${seat.number} (${seat.category.toUpperCase()}) — ${price} ${t('currency')}`}
                          className={`relative w-7 h-7 rounded-t-md rounded-b-sm border text-[10px] font-semibold flex items-center justify-center transition-all duration-150 ${seatClasses} ${
                            isFocused ? 'outline outline-2 outline-offset-1 outline-[#C5A16A]' : ''
                          }`}
                        >
                          {seat.category === 'accessible' && !isOccupied ? (
                            <Accessibility className="w-3.5 h-3.5" />
                          ) : (
                            seat.number
                          )}
                          {seat.category === 'vip' && !isSelected && !isOccupied && (
                            <Crown className="w-2.5 h-2.5 text-[#C5A16A] -top-1.5 -right-1 absolute" />
                          )}
                        </button>
                        {seat.isAisleAfter && <div className="w-4" aria-hidden="true" />}
                      </React.Fragment>
                    );
                  })}
                </div>

                <span className="w-4 text-[11px] font-semibold text-[#89848A] text-left shrink-0">
                  {rowLetter}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Legend */}
      <div className="mt-4 pt-3 border-t border-[#2E282F] flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 text-[11px] text-[#89848A]">
        <div className="flex items-center gap-1.5">
          <span className="w-3.5 h-3.5 rounded-t-sm bg-[#3A6B4C] border border-[#52996C]/60 inline-block" />
          <span>{t('seat_available')}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-3.5 h-3.5 rounded-t-sm bg-[#641E32] border border-[#C5A16A] inline-block" />
          <span>{t('seat_selected')}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-3.5 h-3.5 rounded-t-sm bg-[#343136] border border-[#423E45] inline-block" />
          <span>{t('seat_occupied')}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-3.5 h-3.5 rounded-t-sm bg-[#3A6B4C]/70 border border-[#C5A16A] inline-block" />
          <span>{t('seat_vip')}</span>
        </div>
      </div>
    </div>
  );
};
