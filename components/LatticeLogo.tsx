export default function LatticeLogo({ size = 36 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 36 36" role="img" aria-label="QRisk">
      <rect width="36" height="36" rx="9" fill="#14110D" stroke="#2A2118" strokeWidth="0.5" />
      <g fill="#F5EBDD">
        <circle cx="9" cy="9" r="2" /><circle cx="16" cy="9" r="2" /><circle cx="23" cy="9" r="2" />
        <circle cx="9" cy="16" r="2" /><circle cx="23" cy="16" r="2" />
        <circle cx="9" cy="23" r="2" /><circle cx="16" cy="23" r="2" />
      </g>
      <circle cx="23" cy="23" r="2.6" fill="#F7931A" />
      <circle cx="29" cy="29" r="1.8" fill="#F7931A" />
    </svg>
  );
}
