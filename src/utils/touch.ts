/** Whether the player uses a finger (phones, tablets): hints say "Tap" there and leave the keyboard out. */
export const isTouch = (): boolean => typeof window !== 'undefined' && Boolean(window.matchMedia?.('(pointer: coarse)').matches);
