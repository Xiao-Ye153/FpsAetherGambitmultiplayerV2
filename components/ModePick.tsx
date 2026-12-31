'use client'
export type Mode = 'normal' | 'duel'
const MODES: [Mode, string, string, string][] = [
  ['normal', '♟', 'Biasa', 'Catur seperti biasa. Bidak yang dimakan langsung tumbang dengan animasi kill.'],
  ['duel', '⚔', 'Duel', 'Setiap makan bidak diadu lewat duel FPS. Yang menang bertahan.']
]
export default function ModePick({ value, onChange, disabled }: { value: Mode; onChange?: (m: Mode) => void; disabled?: boolean }) {
  return <div className="modepick" role="radiogroup" aria-label="Mode permainan">
    {MODES.map(([id, icon, name, text]) => <button key={id} role="radio" aria-checked={value === id} className={value === id ? 'on' : ''} disabled={disabled} onClick={() => onChange?.(id)}>
      <b className="serif"><i>{icon}</i> {name}</b><span>{text}</span>
    </button>)}
  </div>
}
