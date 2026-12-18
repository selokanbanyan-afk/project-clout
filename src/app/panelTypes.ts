
// The id of every panel. The Studio isn't a panel: Studio means no panel is open.
export type PanelId = 'action' | 'flaunt' | 'map' | 'team' | 'style' | 'home' | 'profile' | 'settings' | 'goals' | 'appearance' | 'cash' | 'creator';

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
};

/** Every panel receives these. */
export type PanelProps = {
  request: PanelRequest;
  /** Open another panel, or pass null to return to the Studio. */
  onOpen: (request: PanelRequest | null) => void;
};
