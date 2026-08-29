import { useState } from 'react';

export default function StarRating({ value = 0, onChange, disabled }) {
  const [hover, setHover] = useState(0);

  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          disabled={disabled}
          onMouseEnter={() => setHover(star)}
          onMouseLeave={() => setHover(0)}
          onClick={() => onChange && onChange(star)}
          className={`text-xl leading-none transition ${
            (hover || value) >= star ? 'text-amber-400' : 'text-slate-300'
          } ${disabled ? 'cursor-default' : 'cursor-pointer hover:scale-110'}`}
        >
          ★
        </button>
      ))}
    </div>
  );
}
