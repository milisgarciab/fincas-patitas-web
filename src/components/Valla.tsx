export default function Valla({
  piquetes = 10,
  className = '',
}: {
  piquetes?: number
  className?: string
}) {
  return (
    <div className={`relative items-end gap-3 ${className}`} aria-hidden>
      {Array.from({ length: piquetes }, (_, i) => (
        <span
          key={i}
          className="relative w-5 h-20 rounded-t-lg border-x border-[#9A6226]/40 bg-gradient-to-b from-[#D9A05B] to-[#B9772F]"
        />
      ))}
      <span className="absolute left-0 right-0 top-6 h-3 rounded-full bg-[#B9772F] shadow" />
      <span className="absolute left-0 right-0 top-14 h-3 rounded-full bg-[#B9772F] shadow" />
    </div>
  )
}