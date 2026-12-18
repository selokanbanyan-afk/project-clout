import type { ReactNode } from 'react';
import './Button.css';

type ButtonProps = {
  children: ReactNode;
  onClick?: () => void;
  /**
   * V1 (M9): primary = the one action that moves the game forward (one per view,
   * or none); secondary = a real alternative; tertiary = optional or occasional
   * (text style). Unavailable is `disabled` (dashed).
   */
  variant?: 'primary' | 'secondary' | 'tertiary';
  /** A second, smaller line inside the button ("Morning slot"). */
  sub?: ReactNode;
  disabled?: boolean;
  selected?: boolean;
  title?: string;
  /** Focus this button when it appears (the title screen's primary: Enter presses it). */
  autoFocus?: boolean;
  /** M13: a target for Brian's pointer (data-tut). */
  tut?: string;
};

/**
 * The one button used everywhere.
 *   <Button onClick={...}>Label</Button>
 *   <Button variant="secondary">Label</Button>
 *   <Button variant="tertiary">Sleep early</Button>
 */
export function Button({
  children,
  onClick,
  variant = 'primary',
  disabled = false,
  selected = false,
  title,
  sub,
  autoFocus,
  tut,
}: ButtonProps) {
  // E hierarchy (design stylesheet, styles/e2.css): .btn is the flat secondary; .pri the one glossy
  // primary; .ter text only; .off unavailable (dashed). A second line makes it a two-line button.
  const level = variant === 'primary' ? 'pri' : variant === 'tertiary' ? 'ter sm' : '';
  const classes = ['button', `button--${variant}`, 'btn', disabled ? 'off' : level, sub ? 'two' : '', variant === 'primary' && sub ? 'lg' : '', selected ? 'button--selected' : '']
    .filter(Boolean)
    .join(' ');

  return (
    <button type="button" className={classes} onClick={onClick} disabled={disabled} title={title} autoFocus={autoFocus} data-tut={tut}>
      {sub ? <span>{children}</span> : children}
      {sub ? <small>{sub}</small> : null}
    </button>
  );
}
