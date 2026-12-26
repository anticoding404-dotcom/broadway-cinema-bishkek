import { Session } from '../types/cinema';
import { initialHalls } from './hallsData';
import { initialMovies } from './moviesData';

function getDateOffset(days: number): string {
  const d = new Date('2026-12-26T11:00:00');
  d.setDate(d.getDate() + days);
  return d.toISOString().split('T')[0];
}

export const availableDates = [0, 1, 2, 3].map(getDateOffset);

const timeSlots = ['11:30', '14:15', '17:00', '19:45', '22:20'];

export function generateInitialSessions(): Session[] {
  const sessions: Session[] = [];
  const nowShowing = initialMovies.filter((m) => m.status === 'now_showing');

  availableDates.forEach((date, dIdx) => {
    nowShowing.forEach((movie, mIdx) => {
      // 3 sessions per movie per day across different halls
      for (let sIdx = 0; sIdx < 3; sIdx++) {
        const hall = initialHalls[(mIdx + sIdx + dIdx) % initialHalls.length];
        const time = timeSlots[(mIdx + sIdx * 2) % timeSlots.length];
        const format: Session['format'] =
          hall.id === 'vip-hall'
            ? 'VIP'
            : hall.id === 'broadway-hall'
            ? 'Dolby Atmos'
            : sIdx === 1
            ? '3D'
            : '2D';

        // Deterministic demo occupied seats
        const occupiedSeats: string[] = [];
        const rows = ['C', 'D', 'E', 'F'];
        rows.forEach((r, rIdx) => {
          const base = ((mIdx + dIdx + sIdx + rIdx) % 4) + 4;
          if (rIdx < hall.rows) {
            occupiedSeats.push(`${r}-${base}`);
            occupiedSeats.push(`${r}-${base + 1}`);
          }
        });

        sessions.push({
          id: `ses-${movie.id}-${date}-${sIdx}`,
          movieId: movie.id,
          hallId: hall.id,
          date,
          time,
          format,
          language: sIdx === 2 ? 'EN / Sub' : 'RU',
          priceStandard: hall.basePriceKgs,
          priceVip: hall.vipPriceKgs,
          occupiedSeats,
        });
      }
    });
  });

  return sessions;
}

export const initialSessions: Session[] = generateInitialSessions();
