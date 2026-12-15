// ─────────────────────────────────────────────────────────────
// PANEL LIST: every interface that opens over the Studio, and
// which ones sit on the dock.
//
// The main navigation (SD "Main navigation", Dec 12):
//   Studio · Action · Flaunt · Map · Team   (order OPEN; Team next to Map)
// Style opens by clicking the character; Home by clicking furniture
// or pets; Profile from the top-left badge; Settings from Profile.
//
// SAFE TO EXPERIMENT: reorder the dock entries to try another order.
// ─────────────────────────────────────────────────────────────

import type { ComponentType } from 'react';
import type { IconName } from '../components/Icon';
import type { PanelId, PanelPresentation, PanelProps } from './panelTypes';
import { ActionPanel } from '../panels/Action/ActionPanel';
import { FlauntApp } from '../panels/Flaunt/FlauntApp';
import { MapPanel } from '../panels/Map/MapPanel';
import { TeamPanel } from '../panels/Team/TeamPanel';
import { StylePanel } from '../panels/Style/StylePanel';
import { HomePanel } from '../panels/Home/HomePanel';
import { ProfilePanel } from '../panels/Profile/ProfilePanel';
import { SettingsPanel } from '../panels/Settings/SettingsPanel';
import { GoalsPanel } from '../panels/Goals/GoalsPanel';

export type PanelEntry = {
  id: PanelId;
  label: string;
  icon: IconName;
  placement: 'dock' | 'elsewhere';
  presentation: PanelPresentation;
  component: ComponentType<PanelProps>;
};

export const PANELS: PanelEntry[] = [
  { id: 'action', label: 'Action', icon: 'actions', placement: 'dock', presentation: 'sheet', component: ActionPanel },
  { id: 'flaunt', label: 'Flaunt', icon: 'flaunt', placement: 'dock', presentation: 'app', component: FlauntApp },
  { id: 'map', label: 'Map', icon: 'map', placement: 'dock', presentation: 'map', component: MapPanel },
  { id: 'team', label: 'Team', icon: 'team', placement: 'dock', presentation: 'focus', component: TeamPanel },
  { id: 'style', label: 'Style', icon: 'style', placement: 'elsewhere', presentation: 'sheet', component: StylePanel },
  { id: 'home', label: 'Home', icon: 'home', placement: 'elsewhere', presentation: 'focus', component: HomePanel },
  { id: 'profile', label: 'Profile', icon: 'profile', placement: 'elsewhere', presentation: 'sheet', component: ProfilePanel },
  { id: 'settings', label: 'Settings', icon: 'settings', placement: 'elsewhere', presentation: 'sheet', component: SettingsPanel },
  // Milestone 6: goals, briefs, requests, mastery, achievements. Opened from the button beside the HUD (placement OPEN).
  { id: 'goals', label: 'Goals', icon: 'profile', placement: 'elsewhere', presentation: 'sheet', component: GoalsPanel },
];

export function findPanel(id: PanelId | undefined): PanelEntry | undefined {
  return PANELS.find((p) => p.id === id);
}
