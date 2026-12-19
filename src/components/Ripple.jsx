import { memo } from 'react'

export const Ripple = memo(function Ripple({
  mainCircleSize = 210,
  mainCircleOpacity = 0.32,
  numCircles = 8,
  className = '',
  ...props
}) {
  return (
    <div
      className={`ripple-backdrop${className ? ` ${className}` : ''}`}
      aria-hidden="true"
      {...props}
    >
      {Array.from({ length: numCircles }, (_, i) => {
        const size = mainCircleSize + i * 70
        const opacity = Math.max(mainCircleOpacity - i * 0.035, 0.04)
        const animationDelay = `${i * 0.08}s`

        return (
          <div
            key={i}
            className="ripple-circle"
            style={{
              '--i': i,
              width: `${size}px`,
              height: `${size}px`,
              opacity,
              animationDelay,
            }}
          />
        )
      })}
    </div>
  )
})

Ripple.displayName = 'Ripple'
export default Ripple
