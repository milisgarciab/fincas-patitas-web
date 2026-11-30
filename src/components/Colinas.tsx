export default function Colinas({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 1200 160"
      preserveAspectRatio="none"
      className={`w-full h-full ${className}`}
      aria-hidden
    >
      <path
        d="M0,90 C200,30 380,40 560,80 C760,125 940,40 1200,70 L1200,160 L0,160 Z"
        fill="#B8E08A"
      />
      <path
        d="M0,120 C220,80 420,130 640,110 C860,90 1000,130 1200,100 L1200,160 L0,160 Z"
        fill="#8CC95E"
      />
    </svg>
  )
}