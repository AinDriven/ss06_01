import {useRef} from 'react';
import {formatDateVN} from '../utils/date.js';

export default function DateField({id, value, onChange, prefix = '', ariaLabel = 'Chọn ngày', className = ''}) {
  const inputRef = useRef(null);

  const openPicker = (event) => {
    if (event.detail > 0 && typeof inputRef.current?.showPicker === 'function') {
      try {
        inputRef.current.showPicker();
      } catch {
        // Trình duyệt có thể từ chối showPicker nếu không phải tương tác trực tiếp
      }
    }
  };

  return (
    <div className={`date-field ${className}`.trim()}>
      <span className="date-field-label" aria-hidden="true">
        {prefix && <span className="date-field-prefix">{prefix}</span>}
        <span className="date-field-value">{formatDateVN(value)}</span>
      </span>
      <svg className="date-field-icon" viewBox="0 0 20 20" fill="none" aria-hidden="true">
        <rect x="3" y="4.5" width="14" height="12.5" rx="2" stroke="currentColor" strokeWidth="1.5" />
        <path d="M3 8.5H17M7 2.5V5.5M13 2.5V5.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
      <input
        ref={inputRef}
        id={id}
        type="date"
        className="date-field-input"
        value={value}
        onChange={(event) => {
          if (event.target.value) onChange(event.target.value);
        }}
        onClick={openPicker}
        aria-label={ariaLabel}
      />
    </div>
  );
}
