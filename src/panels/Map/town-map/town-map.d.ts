export type TownPlaceId = 'furniture-store' | 'boutique' | 'electronics-store' | 'real-estate-office' | 'van';
export type TownSeason = 'spring' | 'summer' | 'autumn' | 'winter';
export type TownEvent = 'none' | 'newyear' | 'lunar' | 'valentine' | 'easter' | 'halloween' | 'christmas';
/** The four day slots, or 0 (morning) to 3 (night). 'day' means afternoon. */
export type TownTime = 'morning' | 'afternoon' | 'evening' | 'night' | 'day' | 0 | 1 | 2 | 3;

/** A day in the game's year. Season may also be 'fall' or an index from 0 (spring) to 3 (winter). Day is 1 to 28. */
export interface TownDay { season: TownSeason | 'fall' | number; day: number }
export interface TownHoliday { event: TownEvent; from: [TownSeason, number]; to: [TownSeason, number] }
export interface TownLook { season: TownSeason | 'all'; event: TownEvent }
export interface TownPlaceOptions {
  /** Text on the label and the button. */
  name?: string;
  /** Line shown under the map when the place is chosen. */
  say?: string;
  /** Greyed out. A click calls onLocked and nobody walks there. */
  locked?: boolean;
  /** No label, button or click. The building stays as scenery. */
  hidden?: boolean;
}

export interface TownLookOptions {
  /** Today in the game's calendar. Picks the season and the holiday. */
  calendar?: TownDay;
  /** A real date, used only when there is no calendar. */
  date?: Date;
  hemisphere?: 'north' | 'south';
  /** 'auto' (default) follows the calendar. 'all' is the year-round look. */
  season?: 'auto' | 'all' | TownSeason;
  /** 'auto' (default) follows the calendar. */
  event?: 'auto' | TownEvent;
  /** Replaces the HOLIDAYS table. */
  holidays?: TownHoliday[];
}

export interface TownMapOptions extends TownLookOptions {
  /** Where the character stands when the map opens. Default 'furniture-store'. */
  place?: TownPlaceId;
  /** Default 'morning'. Each slot has its own light. */
  time?: TownTime;
  /** false = still picture, no fades. Left out = follow the system's reduced-motion setting. */
  motion?: boolean;
  /** 1 is normal. */
  walkSpeed?: number;
  places?: Partial<Record<TownPlaceId, TownPlaceOptions>>;
  /** The strip with the place name and five buttons. Default true. */
  footer?: boolean;
  /** Test bar for time, season and special day. Default false. */
  controls?: boolean;
  /** The player chose a place, at the moment of the click. */
  onPlace?(id: TownPlaceId): void;
  /** The character has arrived after the player's choice. */
  onArrive?(id: TownPlaceId): void;
  onLocked?(id: TownPlaceId): void;
  /** A new season or special day is on screen. */
  onLook?(look: TownLook): void;
}

export interface TownMapHandle {
  /** Resolves when the first picture is on screen. */
  readonly ready: Promise<void>;
  readonly place: TownPlaceId;
  /** Pass only what changed: a place in here sends the character there. */
  update(options: Partial<TownMapOptions>): void;
  setCalendar(season: TownDay['season'], day: number): void;
  setDate(date: Date): void;
  setSeason(season: 'auto' | 'all' | TownSeason): void;
  setEvent(event: 'auto' | TownEvent): void;
  setTime(time: TownTime): void;
  setMotion(motion: boolean | undefined): void;
  setPlaces(places: TownMapOptions['places']): void;
  /** Does not call onPlace or onArrive. */
  go(place: TownPlaceId, jump?: boolean): void;
  /** Fade out, then remove. */
  close(): Promise<void>;
  /** Remove at once. */
  unmount(): void;
}

export const SEASON_LENGTH: number;
export const SEASON_ORDER: TownSeason[];
export const HOLIDAYS: TownHoliday[];
export function calendarFromDay(dayOfYear: number): { season: TownSeason; day: number };
export function lookForCalendar(day: TownDay, holidays?: TownHoliday[]): { season: TownSeason; event: TownEvent };
export function lookForDate(date: Date, hemisphere?: 'north' | 'south'): { season: TownSeason; event: TownEvent };
export function mount(host: HTMLElement, options?: TownMapOptions): TownMapHandle;
export function preload(options?: TownLookOptions): Promise<void>;
export function dispose(): Promise<void>;

declare const townMap: {
  mount: typeof mount; preload: typeof preload; dispose: typeof dispose;
  lookForCalendar: typeof lookForCalendar; lookForDate: typeof lookForDate; calendarFromDay: typeof calendarFromDay;
  HOLIDAYS: typeof HOLIDAYS; SEASON_ORDER: typeof SEASON_ORDER; SEASON_LENGTH: typeof SEASON_LENGTH;
};
export default townMap;
