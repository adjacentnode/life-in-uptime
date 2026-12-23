type Props = { className?: string };

export const PlayIcon = ({ className = "h-5 w-5" }: Props) => (
  <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true"><path d="M7 4.3v15.4a1 1 0 0 0 1.5.86l12.6-7.7a1 1 0 0 0 0-1.72L8.5 3.44A1 1 0 0 0 7 4.3Z" /></svg>
);
export const PauseIcon = ({ className = "h-5 w-5" }: Props) => (
  <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true"><rect x="5" y="4" width="5" height="16" rx="1" /><rect x="14" y="4" width="5" height="16" rx="1" /></svg>
);
export const CloseIcon = ({ className = "h-5 w-5" }: Props) => (
  <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
);
export const MenuIcon = ({ className = "h-6 w-6" }: Props) => (
  <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16" /></svg>
);
