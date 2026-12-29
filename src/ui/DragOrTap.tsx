import { motion } from 'framer-motion'
import { createContext, useContext, useRef, useState, type ReactNode } from 'react'

/**
 * Primitiva de manipulativos: cada objeto se puede arrastrar y soltar,
 * o tocar para elegirlo y después tocar el lugar de destino.
 */
interface DragOrTapValue {
  selectedId: string | null
  select(id: string | null): void
  move(itemId: string, zoneId: string): void
  /** El toque que el navegador manda al soltar un arrastre no cuenta. */
  setDragging(on: boolean): void
  justDragged(): boolean
}

const Ctx = createContext<DragOrTapValue | null>(null)

export function DragOrTapProvider({ onMove, children }: { onMove(itemId: string, zoneId: string): void; children: ReactNode }) {
  const [selectedId, setSelectedId] = useState<string | null>(null)
  // El "click" puede llegar antes o después de que termine el arrastre: se cubren los dos casos.
  const dragging = useRef(false)
  const lastDrag = useRef(-Infinity)
  const setDragging = (on: boolean) => {
    dragging.current = on
    if (!on) lastDrag.current = performance.now()
  }
  const justDragged = () => dragging.current || performance.now() - lastDrag.current < 80
  const move = (itemId: string, zoneId: string) => {
    setSelectedId(null)
    onMove(itemId, zoneId)
  }
  return <Ctx.Provider value={{ selectedId, select: setSelectedId, move, setDragging, justDragged }}>{children}</Ctx.Provider>
}

function useDragOrTap() {
  const ctx = useContext(Ctx)
  if (!ctx) throw new Error('DragOrTap fuera de DragOrTapProvider')
  return ctx
}

/** El lugar que está debajo del dedo, sin contar el objeto que se arrastra. */
export function zoneAt(x: number, y: number, dragged: Element | null): string | null {
  for (const el of document.elementsFromPoint(x, y)) {
    if (dragged?.contains(el)) continue
    const zone = (el as HTMLElement).closest?.('[data-dropzone]') as HTMLElement | null
    if (zone) return zone.dataset.dropzone ?? null
  }
  return null
}

interface ItemProps {
  id: string
  children: ReactNode
  disabled?: boolean
  /** El toque no elige el objeto: lo recibe el lugar donde está (arrastrar sigue funcionando). */
  tapThrough?: boolean
}

export function DraggableItem({ id, children, disabled, tapThrough }: ItemProps) {
  const { selectedId, select, move, setDragging, justDragged } = useDragOrTap()
  const ref = useRef<HTMLButtonElement>(null)
  const selected = selectedId === id
  return (
    <motion.button
      ref={ref}
      type="button"
      drag={!disabled}
      dragSnapToOrigin
      dragMomentum={false}
      whileDrag={{ scale: 1.2, zIndex: 50 }}
      animate={{ scale: selected ? 1.15 : 1 }}
      onClick={(e) => {
        if (justDragged()) return
        // Con otro objeto ya elegido, tocar acá es tocar el lugar de destino.
        if (disabled || tapThrough || (selectedId && !selected)) return
        e.stopPropagation()
        select(selected ? null : id)
      }}
      onDragStart={() => setDragging(true)}
      onDragEnd={(e) => {
        setDragging(false)
        const p = 'changedTouches' in e && e.changedTouches.length ? e.changedTouches[0] : (e as PointerEvent)
        const zone = zoneAt(p.clientX, p.clientY, ref.current)
        if (zone) move(id, zone)
      }}
      className={`relative touch-none rounded-2xl p-1 ${selected ? 'ring-4 ring-sun' : ''}`}
      aria-pressed={selected}
    >
      {children}
    </motion.button>
  )
}

export function DropZone({ id, children, className = '', onTap }: { id: string; children: ReactNode; className?: string; /** Toque sin ningún objeto elegido. */ onTap?(): void }) {
  const { selectedId, move, justDragged } = useDragOrTap()
  return (
    <div
      data-dropzone={id}
      onClick={() => {
        if (justDragged()) return
        if (selectedId) move(selectedId, id)
        else onTap?.()
      }}
      className={`${className} ${selectedId ? 'outline-4 outline-dashed outline-sun' : ''}`}
    >
      {children}
    </div>
  )
}
