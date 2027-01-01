type LoaderProps = {
  label: string;
  variant?: 'page' | 'section' | 'inline';
};

export function KababLoader({ label, variant = 'section' }: LoaderProps) {
  const compact = variant === 'inline';
  return (
    <span
      className={'kabab-loader kabab-loader--' + variant}
      role="status"
      aria-atomic="true"
    >
      {compact ? (
        <svg viewBox="0 0 24 24" aria-hidden="true" className="kabab-ember">
          <path
            fill="currentColor"
            fillRule="evenodd"
            d="M12 1C14 8 4 9 4 16a8 8 0 0 0 16 0c0-3-1-5-3-7q0 4-2 4C18 7 14 3 12 1Zm0 11c0 3-4 4-4 7a4 4 0 1 0 8 0c0-3-2-4-4-7Z"
          />
        </svg>
      ) : (
        <img src="/brand/kabab-loader.svg" alt="" width={240} height={160} />
      )}
      <span className="kabab-loader-text">
        {label}
        {!compact && (
          <span className="kabab-dots" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
        )}
      </span>
    </span>
  );
}
