export default function ProgressBar({ value, max, label, small = false }) {
  const pct = max ? Math.round((value / max) * 100) : 0
  return (
    <div className={small ? 'progress small' : 'progress'}>
      {label && (
        <div className="progress-label">
          <span>{label}</span>
          <span>
            {value} / {max} lessons · {pct}%
          </span>
        </div>
      )}
      <div className="progress-track" role="progressbar" aria-valuenow={value} aria-valuemin={0} aria-valuemax={max} aria-label={label ?? 'Level progress'}>
        <div className="progress-fill" style={{ width: `${pct}%` }} />
      </div>
      {small && (
        <span className="progress-small-text">
          {value}/{max}
        </span>
      )}
    </div>
  )
}
