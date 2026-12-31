'use client'

import { clsx } from 'clsx'
import { StaticImageData } from 'next/image'

// =========================================
// ActionBoxFullWidth - Full Width Background CTA
// Extracted from Larexa ActionBox (variant 6)
// =========================================
export interface ActionBoxFullWidthProps {
  title: string
  subtitle?: string
  buttonText?: string
  buttonHref?: string
  secondaryButtonText?: string
  secondaryButtonHref?: string
  backgroundImage?: string | StaticImageData
  overlayDark?: 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9
  isGradient?: boolean
  className?: string
}

export const ActionBoxFullWidth = ({
  title,
  subtitle,
  buttonText,
  buttonHref,
  secondaryButtonText,
  secondaryButtonHref,
  backgroundImage,
  overlayDark = 5,
  isGradient = false,
  className,
}: ActionBoxFullWidthProps) => {
  const light = !isGradient && !backgroundImage
  return (
    <section 
      className={clsx(
        'py-16',
        isGradient && 'bg-grad-readable',
        backgroundImage && `bg-overlay-dark-${overlayDark} bg-cover bg-center`,
        light ? 'bg-gray-100' : 'all-text-white',
        className
      )}
      style={backgroundImage ? {
        backgroundImage: typeof backgroundImage === 'string' 
          ? `url(${backgroundImage})` 
          : `url(${backgroundImage.src})`
      } : undefined}
    >
      <div className="container-larexa text-center">
        <h2 className="section-title mb-4">{title}</h2>
        {subtitle && <p className="section-intro mb-6">{subtitle}</p>}
        <div className="flex justify-center gap-4 flex-wrap">
          {buttonText && (
            <a href={buttonHref || '#'} className={light ? 'btn btn-grad' : 'btn btn-white'}>
              {buttonText}
            </a>
          )}
          {secondaryButtonText && (
            <a href={secondaryButtonHref || '#'} className={light ? 'btn btn-outline-grad' : 'btn btn-outline-white'}>
              {secondaryButtonText}
            </a>
          )}
        </div>
      </div>
    </section>
  )
}

export default ActionBoxFullWidth
