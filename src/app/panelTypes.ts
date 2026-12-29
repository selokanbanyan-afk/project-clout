
// The id of every panel. The Studio isn't a panel: Studio means no panel is open.
export type PanelId = 'action' | 'flaunt' | 'map' | 'team' | 'style' | 'home' | 'profile' | 'settings' | 'goals' | 'tiers' | 'appearance' | 'cash' | 'creator' | 'guide';

/** The Map's destinations (SD 6.2), plus the Real-Estate Office (Milestone 5, decided Dec 14). */
export type StoreId = 'furniture' | 'equipment' | 'van' | 'clothing' | 'realestate';

/**
 * How a panel opens:
 *   'sheet' → a side panel; the Studio stays visible beside it
 *   'focus' → a large centred panel; the Studio dims
 *   'app'   → a phone-like app window over the Studio (Flaunt)
 *   'map'   → a large overlay over the Studio (the Map)
 */
export type PanelPresentation = 'sheet' | 'focus' | 'app' | 'map';

/** What to open, and optionally where inside it (a store, a tab, a home slot). */
export type PanelRequest = {
  id: PanelId;
  store?: StoreId;
  tab?: string;
  /** A home slot (data/homes.ts HomeSlot.id). */
  slot?: string;
  /** M11 S4: a person to start with (Action → Hangouts from the relationship panel). */
  person?: string;
  /** M13: a post to open on (Flaunt). */
  post?: string;
  /**
   * v0.9 (interface only, never saved): where this panel was opened from. Back, X and Escape
   * return there ("‹ Action"), not to the Studio. 'menu' = the phone Menu. Set by App
   * (app/navHistory.ts) when a panel or popover opens another; the dock clears it.
   */
  from?: PanelRequest | 'menu';
  /** v0.9: grows when the active dock item is tapped again: the panel returns to its first screen. */
  reset?: number;
};

/** Every panel receives these. */
export type PanelProps = {
  request: PanelRequest;
  /** Open another panel, or pass null to return to the Studio. */
  onOpen: (request: PanelRequest | null) => void;
  /** v0.9: leave this panel the way X does (back to where it was opened from, else the Studio). */
  onClose?: () => void;
};
