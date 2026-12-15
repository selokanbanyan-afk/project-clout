import type { ReactNode } from 'react';
import './Button.css';

type ButtonProps = {
  children: ReactNode;
  onClick?: () => void;
  variant?: 'primary' | 'secondary';
  disabled?: boolean;
  selected?: boolean;
  title?: string;
};

/**
 * The one button used everywhere.
 *   <Button onClick={...}>Label</Button>
 *   <Button variant="secondary">Label</Button>
 */
export function Button({
  children,
  onClick,
  variant = 'primary',
  disabled = false,
  selected = false,
  title,
}: ButtonProps) {
  const classes = ['button', `button--${variant}`, selected ? 'button--selected' : '']
    .filter(Boolean)
    .join(' ');

  return (
    <button type="button" className={classes} onClick={onClick} disabled={disabled} title={title}>
      {children}
    </button>
  );
}
