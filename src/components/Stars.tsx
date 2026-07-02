interface StarsProps {
  value: number;
  onChange?: (v: number) => void;
  small?: boolean;
}

export function Stars({ value, onChange, small }: StarsProps) {
  return (
    <div className={`stars${small ? ' small' : ''}`}>
      {[1, 2, 3, 4, 5].map((n) =>
        onChange ? (
          <button key={n} onClick={() => onChange(n)} aria-label={`${n} estrellas`}>
            <span className={n <= value ? '' : 'star-off'}>⭐</span>
          </button>
        ) : (
          <span key={n} className={n <= value ? '' : 'star-off'}>⭐</span>
        ),
      )}
    </div>
  );
}
