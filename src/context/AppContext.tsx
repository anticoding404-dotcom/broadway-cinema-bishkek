import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  Language,
  Movie,
  CinemaHall,
  Session,
  FoodItem,
  FoodOrderItem,
  Booking,
  UserProfile,
} from '../types/cinema';
import { initialMovies } from '../data/moviesData';
import { initialHalls } from '../data/hallsData';
import { initialSessions } from '../data/sessionsData';
import { initialFoodItems } from '../data/foodData';
import { translations } from '../data/i18n';

interface AppContextType {
  theme: 'dark' | 'light';
  toggleTheme: () => void;
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
  getMovieTitle: (movie: Movie) => string;
  getMovieSynopsis: (movie: Movie) => string;
  getHallDescription: (hall: CinemaHall) => string;
  getFoodName: (item: FoodItem) => string;

  movies: Movie[];
  addMovie: (movie: Movie) => void;
  updateMovie: (movie: Movie) => void;
  deleteMovie: (id: string) => void;

  halls: CinemaHall[];
  updateHall: (hall: CinemaHall) => void;

  sessions: Session[];
  addSession: (session: Session) => void;
  deleteSession: (id: string) => void;
  resetDemoData: () => void;

  foodItems: FoodItem[];
  addFoodItem: (item: FoodItem) => void;
  deleteFoodItem: (id: string) => void;

  foodCart: FoodOrderItem[];
  addToFoodCart: (item: FoodItem) => void;
  updateFoodQty: (itemId: string, qty: number) => void;
  clearFoodCart: () => void;

  bookings: Booking[];
  createDemoBooking: (booking: Omit<Booking, 'id' | 'referenceCode' | 'createdAt' | 'isDemo'>) => Booking;

  currentUser: UserProfile | null;
  allUsers: UserProfile[];
  signInDemo: (email: string, role?: 'user' | 'admin') => void;
  registerDemo: (name: string, email: string, phone: string) => void;
  signOut: () => void;
  toggleSavedMovie: (movieId: string) => void;
  updateProfile: (updates: Partial<UserProfile>) => void;

  trailerMovie: Movie | null;
  setTrailerMovie: (movie: Movie | null) => void;
  searchOpen: boolean;
  setSearchOpen: (open: boolean) => void;
}

const STORAGE_KEY = 'broadway_cinema_bishkek_demo_v5';

const defaultUsers: UserProfile[] = [
  {
    id: 'usr-demo-guest',
    name: 'Aibek Turgunov (Demo)',
    email: 'aibek@broadway-demo.kg',
    phone: '+996 555 123 456',
    role: 'user',
    savedMovieIds: ['dune-part-two', 'interstellar-imax'],
    preferredLanguage: 'RU',
    isDemoAccount: true,
  },
  {
    id: 'usr-demo-admin',
    name: 'Broadway Manager (Demo)',
    email: 'admin@broadway-demo.kg',
    phone: '+996 312 900 100',
    role: 'admin',
    savedMovieIds: [],
    preferredLanguage: 'EN',
    isDemoAccount: true,
  },
];

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const readStored = () => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  };
  const initialStored = readStored();

  const [theme, setTheme] = useState<'dark' | 'light'>(
    initialStored?.theme === 'light' ? 'light' : 'dark'
  );
  const [language, setLanguage] = useState<Language>(initialStored?.language || 'RU');
  const [movies, setMovies] = useState<Movie[]>(initialMovies);
  const [halls, setHalls] = useState<CinemaHall[]>(initialHalls);
  const [sessions, setSessions] = useState<Session[]>(initialSessions);
  const [foodItems, setFoodItems] = useState<FoodItem[]>(initialFoodItems);
  const [foodCart, setFoodCart] = useState<FoodOrderItem[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [allUsers, setAllUsers] = useState<UserProfile[]>(defaultUsers);
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(defaultUsers[0]);
  const [trailerMovie, setTrailerMovie] = useState<Movie | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);

  // Hydrate from localStorage
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed.theme === 'light' || parsed.theme === 'dark') setTheme(parsed.theme);
        if (parsed.language) setLanguage(parsed.language);
        if (Array.isArray(parsed.movies) && parsed.movies.length > 0) setMovies(parsed.movies);
        if (Array.isArray(parsed.halls) && parsed.halls.length > 0) setHalls(parsed.halls);
        if (Array.isArray(parsed.sessions) && parsed.sessions.length > 0) setSessions(parsed.sessions);
        if (Array.isArray(parsed.foodItems) && parsed.foodItems.length > 0) setFoodItems(parsed.foodItems);
        if (Array.isArray(parsed.bookings)) setBookings(parsed.bookings);
        if (Array.isArray(parsed.allUsers) && parsed.allUsers.length > 0) setAllUsers(parsed.allUsers);
        if (parsed.currentUser !== undefined) setCurrentUser(parsed.currentUser);
      }
    } catch {
      // Fallback to defaults if storage is corrupted
    }
  }, []);

  // Apply theme class to <html>
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'light') {
      root.classList.remove('dark');
      root.classList.add('theme-light');
    } else {
      root.classList.add('dark');
      root.classList.remove('theme-light');
    }
  }, [theme]);

  // Persist to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          theme,
          language,
          movies,
          halls,
          sessions,
          foodItems,
          bookings,
          allUsers,
          currentUser,
        })
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [theme, language, movies, halls, sessions, foodItems, bookings, allUsers, currentUser]);

  const toggleTheme = () => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));

  const resetDemoData = () => {
    setMovies(initialMovies);
    setHalls(initialHalls);
    setSessions(initialSessions);
    setFoodItems(initialFoodItems);
    setBookings([]);
    localStorage.removeItem(STORAGE_KEY);
  };

  const t = useCallback(
    (key: string) => translations[language][key] || translations.EN[key] || key,
    [language]
  );

  const getMovieTitle = useCallback(
    (m: Movie) => (language === 'RU' ? m.titleRu : language === 'KG' ? m.titleKg : m.title),
    [language]
  );

  const getMovieSynopsis = useCallback(
    (m: Movie) => (language === 'RU' ? m.synopsisRu : language === 'KG' ? m.synopsisKg : m.synopsis),
    [language]
  );

  const getHallDescription = useCallback(
    (h: CinemaHall) => (language === 'RU' ? h.descriptionRu : language === 'KG' ? h.descriptionKg : h.description),
    [language]
  );

  const getFoodName = useCallback(
    (f: FoodItem) => (language === 'RU' ? f.nameRu : language === 'KG' ? f.nameKg : f.name),
    [language]
  );

  const addMovie = (movie: Movie) => setMovies((prev) => [movie, ...prev]);
  const updateMovie = (movie: Movie) =>
    setMovies((prev) => prev.map((m) => (m.id === movie.id ? movie : m)));
  const deleteMovie = (id: string) => setMovies((prev) => prev.filter((m) => m.id !== id));

  const updateHall = (hall: CinemaHall) =>
    setHalls((prev) => prev.map((h) => (h.id === hall.id ? hall : h)));

  const addSession = (session: Session) => setSessions((prev) => [session, ...prev]);
  const deleteSession = (id: string) => setSessions((prev) => prev.filter((s) => s.id !== id));

  const addFoodItem = (item: FoodItem) => setFoodItems((prev) => [item, ...prev]);
  const deleteFoodItem = (id: string) => setFoodItems((prev) => prev.filter((f) => f.id !== id));

  const addToFoodCart = (item: FoodItem) => {
    setFoodCart((prev) => {
      const existing = prev.find((i) => i.item.id === item.id);
      if (existing) {
        return prev.map((i) => (i.item.id === item.id ? { ...i, quantity: i.quantity + 1 } : i));
      }
      return [...prev, { item, quantity: 1 }];
    });
  };

  const updateFoodQty = (itemId: string, qty: number) => {
    if (qty <= 0) {
      setFoodCart((prev) => prev.filter((i) => i.item.id !== itemId));
    } else {
      setFoodCart((prev) =>
        prev.map((i) => (i.item.id === itemId ? { ...i, quantity: qty } : i))
      );
    }
  };

  const clearFoodCart = () => setFoodCart([]);

  const createDemoBooking = (
    data: Omit<Booking, 'id' | 'referenceCode' | 'createdAt' | 'isDemo'>
  ): Booking => {
    const id = `bk-${Date.now()}`;
    const randomCode = Math.random().toString(36).substring(2, 8).toUpperCase();
    const newBooking: Booking = {
      ...data,
      id,
      referenceCode: `BW-KG-${randomCode}`,
      createdAt: new Date().toISOString(),
      isDemo: true,
    };

    setBookings((prev) => [newBooking, ...prev]);

    // Mark seats occupied in demo session
    const bookedIds = data.seats.map((s) => s.id);
    setSessions((prev) =>
      prev.map((s) =>
        s.id === data.sessionId
          ? { ...s, occupiedSeats: Array.from(new Set([...s.occupiedSeats, ...bookedIds])) }
          : s
      )
    );

    clearFoodCart();
    return newBooking;
  };

  const signInDemo = (email: string, role: 'user' | 'admin' = 'user') => {
    const found = allUsers.find((u) => u.email.toLowerCase() === email.toLowerCase());
    if (found) {
      setCurrentUser(found);
    } else {
      const created: UserProfile = {
        id: `usr-${Date.now()}`,
        name: email.split('@')[0],
        email,
        phone: '+996 555 000 000',
        role,
        savedMovieIds: [],
        preferredLanguage: language,
        isDemoAccount: true,
      };
      setAllUsers((prev) => [...prev, created]);
      setCurrentUser(created);
    }
  };

  const registerDemo = (name: string, email: string, phone: string) => {
    const created: UserProfile = {
      id: `usr-${Date.now()}`,
      name,
      email,
      phone,
      role: 'user',
      savedMovieIds: [],
      preferredLanguage: language,
      isDemoAccount: true,
    };
    setAllUsers((prev) => [...prev, created]);
    setCurrentUser(created);
  };

  const signOut = () => setCurrentUser(null);

  const toggleSavedMovie = (movieId: string) => {
    if (!currentUser) return;
    const exists = currentUser.savedMovieIds.includes(movieId);
    const updated: UserProfile = {
      ...currentUser,
      savedMovieIds: exists
        ? currentUser.savedMovieIds.filter((id) => id !== movieId)
        : [...currentUser.savedMovieIds, movieId],
    };
    setCurrentUser(updated);
    setAllUsers((prev) => prev.map((u) => (u.id === updated.id ? updated : u)));
  };

  const updateProfile = (updates: Partial<UserProfile>) => {
    if (!currentUser) return;
    const updated = { ...currentUser, ...updates };
    setCurrentUser(updated);
    setAllUsers((prev) => prev.map((u) => (u.id === updated.id ? updated : u)));
  };

  return (
    <AppContext.Provider
      value={{
        theme,
        toggleTheme,
        language,
        setLanguage,
        t,
        getMovieTitle,
        getMovieSynopsis,
        getHallDescription,
        getFoodName,
        movies,
        addMovie,
        updateMovie,
        deleteMovie,
        halls,
        updateHall,
        sessions,
        addSession,
        deleteSession,
        resetDemoData,
        foodItems,
        addFoodItem,
        deleteFoodItem,
        foodCart,
        addToFoodCart,
        updateFoodQty,
        clearFoodCart,
        bookings,
        createDemoBooking,
        currentUser,
        allUsers,
        signInDemo,
        registerDemo,
        signOut,
        toggleSavedMovie,
        updateProfile,
        trailerMovie,
        setTrailerMovie,
        searchOpen,
        setSearchOpen,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
};
