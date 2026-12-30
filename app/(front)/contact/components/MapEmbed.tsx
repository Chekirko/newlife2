export function MapEmbed({ src }: { src: string }) {
  return (
    <div className="relative min-h-[300px] min-[480px]:min-h-[360px] overflow-hidden rounded-xl bg-gray-100">
      <iframe
        src={src}
        className="absolute inset-0 size-full border-0 grayscale-[.45] hover:grayscale-0 focus:grayscale-0 transition-[filter] duration-500"
        allowFullScreen
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        title="Google Maps · Як знайти церкву"
      />
    </div>
  )
}
