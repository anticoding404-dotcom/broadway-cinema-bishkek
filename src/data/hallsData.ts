import { CinemaHall, SeatConfig, SeatCategory } from '../types/cinema';

export const initialHalls: CinemaHall[] = [
  {
    id: 'broadway-hall',
    name: 'Broadway Hall',
    slug: 'broadway-hall',
    tagline: 'Flagship Laser & Dolby Atmos Auditorium (Demo Spec)',
    description: 'Our signature grand auditorium featuring a wide curved screen, steep stadium seating for unobstructed sightlines, and rich burgundy acoustic paneling.',
    descriptionRu: 'Флагманский зал Broadway с широким изогнутым экраном, глубокой ярусной посадкой для идеального обзора и бордовой акустической отделкой.',
    descriptionKg: 'Кең ийилген экраны, идеалдуу көрүнүш үчүн тепкичтүү отургучтары жана кочкул кызыл акустикалык жасалгасы бар башкы зал.',
    capacity: 112,
    rows: 8,
    seatsPerRow: 14,
    screenWidthMeters: 14.5,
    screenHeightMeters: 6.2,
    rowSpacingMeters: 1.15,
    tierRiseMeters: 0.36,
    basePriceKgs: 420,
    vipPriceKgs: 680,
    accentColor: '#641E32',
    features: ['4K Laser Projection', 'Dolby Atmos 64ch', 'Curved Screen', 'VIP Back Rows'],
    imageUrl: 'https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?auto=format&fit=crop&w=1400&q=85',
    isDemoSpec: true,
  },
  {
    id: 'vip-hall',
    name: 'VIP Hall',
    slug: 'vip-hall',
    tagline: 'Private Luxury Lounge & Recliner Seating (Demo Spec)',
    description: 'Intimate 40-seat boutique hall equipped with full-recline leather armchairs, personal side tables, and priority lounge service.',
    descriptionRu: 'Камерный VIP-зал на 40 мест с полностью раскладными кожаными креслами-реклайнерами, персональными столиками и обслуживанием у места.',
    descriptionKg: '40 орундуу люкс VIP-зал, толук жайылуучу булгаары креслолор жана жеке тейлөө менен.',
    capacity: 40,
    rows: 5,
    seatsPerRow: 8,
    screenWidthMeters: 9.2,
    screenHeightMeters: 4.1,
    rowSpacingMeters: 1.55,
    tierRiseMeters: 0.32,
    basePriceKgs: 950,
    vipPriceKgs: 1200,
    accentColor: '#C5A16A',
    features: ['Electric Recliners', 'In-Seat Service', '4K Laser', 'Boutique Acoustics'],
    imageUrl: 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=1400&q=85',
    isDemoSpec: true,
  },
  {
    id: 'bakai-hall',
    name: 'Bakai Hall',
    slug: 'bakai-hall',
    tagline: 'Modern Multiplex Comfort (Demo Spec)',
    description: 'Balanced mid-sized hall designed for crisp 2D/3D premieres with generous legroom and warm architectural lighting.',
    descriptionRu: 'Сбалансированный среднеразмерный зал для ярких 2D и 3D премьер с увеличенным пространством для ног и тёплым архитектурным светом.',
    descriptionKg: 'Кең орундуктары жана жылуу жарыктандыруусу бар 2D жана 3D премьералар үчүн заманбап зал.',
    capacity: 84,
    rows: 7,
    seatsPerRow: 12,
    screenWidthMeters: 12.0,
    screenHeightMeters: 5.1,
    rowSpacingMeters: 1.15,
    tierRiseMeters: 0.34,
    basePriceKgs: 380,
    vipPriceKgs: 580,
    accentColor: '#641E32',
    features: ['3D RealD Ready', 'Dolby 7.1 Surround', 'Extra Legroom', 'Central Aisle'],
    imageUrl: 'https://images.unsplash.com/photo-1595769816263-9b910be24d5f?auto=format&fit=crop&w=1400&q=85',
    isDemoSpec: true,
  },
  {
    id: 'coca-cola-hall',
    name: 'Coca-Cola Hall',
    slug: 'coca-cola-hall',
    tagline: 'Dynamic Blockbuster Arena (Demo Spec)',
    description: 'High-energy auditorium tuned for action blockbusters, featuring deep sub-bass arrays and high-contrast projection.',
    descriptionRu: 'Динамичный зал для громких блокбастеров с глубоким саб-басом и высококонтрастной проекцией.',
    descriptionKg: 'Блокбастерлер үчүн күчтүү үн системасы жана жогорку контрасттуу проекциясы бар зал.',
    capacity: 96,
    rows: 8,
    seatsPerRow: 12,
    screenWidthMeters: 13.0,
    screenHeightMeters: 5.5,
    rowSpacingMeters: 1.12,
    tierRiseMeters: 0.35,
    basePriceKgs: 390,
    vipPriceKgs: 600,
    accentColor: '#8B1E2B',
    features: ['High-Contrast Laser', 'Sub-Bass Array', 'Ergonomic Velvet Seats'],
    imageUrl: 'https://images.unsplash.com/photo-1524985069026-dd778a71c7b4?auto=format&fit=crop&w=1400&q=85',
    isDemoSpec: true,
  },
  {
    id: 'fuse-tea-hall',
    name: 'FUSE TEA Hall',
    slug: 'fuse-tea-hall',
    tagline: 'Cozy Art-House & Family Hall (Demo Spec)',
    description: 'Warm, inviting auditorium ideal for family matinees, indie cinema, and special festival screenings in Bishkek.',
    descriptionRu: 'Уютный зал, идеально подходящий для семейных сеансов, авторского кино и фестивальных показов в Бишкеке.',
    descriptionKg: 'Үй-бүлөлүк көрсөтүүлөр, автордук тасмалар жана фестивалдар үчүн ыңгайлуу зал.',
    capacity: 70,
    rows: 7,
    seatsPerRow: 10,
    screenWidthMeters: 10.5,
    screenHeightMeters: 4.5,
    rowSpacingMeters: 1.15,
    tierRiseMeters: 0.30,
    basePriceKgs: 350,
    vipPriceKgs: 520,
    accentColor: '#641E32',
    features: ['Acoustic Velvet Walls', 'Accessible Front Row', 'Festival Grade Color'],
    imageUrl: 'https://images.unsplash.com/photo-1478720568477-152d9b164e26?auto=format&fit=crop&w=1400&q=85',
    isDemoSpec: true,
  },
];

const ROW_LETTERS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J'];

export function generateSeatsForHall(hall: CinemaHall): SeatConfig[] {
  const seats: SeatConfig[] = [];
  const half = Math.floor(hall.seatsPerRow / 2);

  for (let r = 0; r < hall.rows; r++) {
    const rowLetter = ROW_LETTERS[r] || `R${r + 1}`;
    // Last 2 rows (or all rows in VIP hall) are VIP
    const isVipRow = hall.id === 'vip-hall' ? r >= hall.rows - 2 : r >= hall.rows - 2;

    for (let s = 1; s <= hall.seatsPerRow; s++) {
      let category: SeatCategory = isVipRow ? 'vip' : 'standard';
      // Front row edge seats are accessible in larger halls
      if (r === 0 && (s === 1 || s === hall.seatsPerRow) && hall.id !== 'vip-hall') {
        category = 'accessible';
      }

      seats.push({
        id: `${rowLetter}-${s}`,
        row: rowLetter,
        rowIndex: r,
        number: s,
        colIndex: s > half ? s + 1 : s, // +1 gap for center aisle
        category,
        isAisleAfter: s === half,
      });
    }
  }
  return seats;
}
