import type { ReactNode } from 'react';

interface Props {
  children: ReactNode;
  onClick?: () => void;
  href?: string;
  icon?: ReactNode;
  /** Kept for existing call sites; every button now shares the same gold-framed look. */
  tone?: 'dark' | 'light';
  size?: 'md' | 'lg' | 'sm';
  disabled?: boolean;
  className?: string;
  'aria-describedby'?: string;
}

/** The gold-framed button (see .gold-btn in index.css) used throughout the invitation. */
export function RoyalButton({ children, onClick, href, icon, size = 'md', disabled, className = '', ...rest }: Props) {
  const cls = `gold-btn ${size === 'lg' ? 'gold-btn-lg' : size === 'sm' ? 'gold-btn-sm' : ''} ${className}`;
  const inner = (
    <>
      {icon && <span aria-hidden="true">{icon}</span>}
      <span>{children}</span>
    </>
  );
  if (href) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={cls} {...rest}>
        {inner}
      </a>
    );
  }
  return (
    <button type="button" onClick={onClick} disabled={disabled} className={cls} {...rest}>
      {inner}
    </button>
  );
}
