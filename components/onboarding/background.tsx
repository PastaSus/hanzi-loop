'use client'

export function OnboardingBackground() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      <picture>
        <source media="(min-width: 640px)" srcSet="/hanzi-loop-desktop-bg.webp" />
        <img
          src="/hanzi-loop-mobile-bg.webp"
          alt=""
          className="absolute inset-0 w-full h-full object-cover"
        />
      </picture>
      <div className="absolute inset-0 bg-gradient-to-b from-bg/60 via-bg/70 to-bg/90" />
    </div>
  )
}
