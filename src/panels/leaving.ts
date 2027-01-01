// ADR-115: whether the panel around a component is on its way out. What moves in it (the town) stops at once, so the
// Studio coming back has the phone to itself.
import { createContext } from 'react';

export const Leaving = createContext(false);
