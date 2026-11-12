import React from 'react';

export function ShoeLogo({ className = 'w-9 h-9', dark = false }: { className?: string; dark?: boolean }) {
  return (
    <div
      className={`${className} rounded-xl flex items-center justify-center shrink-0 shadow-sm`}
      style={{
        backgroundColor: dark ? '#0a302a' : '#0d473f'
      }}
    >
      <svg
        viewBox="0 0 28 28"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-5 h-5 text-white"
      >
        <path
          d="M6 18C8 18 10 16 12 14C14 12 17 11 20 11C21.5 11 22 12 22 13.5C22 15 20.5 18 19 18H6Z"
          fill="currentColor"
        />
        <circle cx="9" cy="11" r="1.5" fill="#f59e0b" />
        <path
          d="M5 20H23"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}

export function ShoeSilhouette({ color = '#0d473f', className = 'w-12 h-6' }: { color?: string; className?: string }) {
  return (
    <svg viewBox="0 0 48 24" fill="none" className={className}>
      <path
        d="M6 18C10 18 14 15 18 12C22 9 28 8 36 8C39 8 41 10 41 13C41 15.5 39 18 36 18H6Z"
        fill={color}
      />
      <path
        d="M4 21H44"
        stroke={color}
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
}

