import { forwardRef, useCallback, useImperativeHandle, useRef, useState } from 'react'

// Floating damage numbers + click slashes. Parent calls ref.current.add({...}).
const FloatingNumbers = forwardRef(function FloatingNumbers(_, ref) {
  const [items, setItems] = useState([])
  const seq = useRef(0)

  useImperativeHandle(
    ref,
    () => ({
      add(item) {
        const key = ++seq.current
        setItems((list) => [...list.slice(-34), { ...item, key }])
      },
    }),
    [],
  )

  const remove = useCallback((e, key) => {
    if (e.target !== e.currentTarget) return
    setItems((list) => list.filter((i) => i.key !== key))
  }, [])

  return (
    <div className="float-layer" aria-hidden="true">
      {items.map((i) =>
        i.kind === 'slash' ? (
          <span
            key={i.key}
            className="slash"
            style={{ left: i.x, top: i.y, '--rot': `${i.rot}deg` }}
            onAnimationEnd={(e) => remove(e, i.key)}
          />
        ) : (
          <span
            key={i.key}
            className={`float-num ${i.kind}`}
            style={{ left: i.x, top: i.y, '--dx': `${i.dx}px`, '--rot': `${i.rot}deg` }}
            onAnimationEnd={(e) => remove(e, i.key)}
          >
            {i.label && <small>{i.label}</small>}
            {i.text}
          </span>
        ),
      )}
    </div>
  )
})

export default FloatingNumbers
