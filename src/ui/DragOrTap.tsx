import { motion } from 'framer-motion'
import { createContext, useContext, useState, type ReactNode } from 'react'

/**
 * Primitiva de manipulativos: cada objeto se puede arrastrar y soltar,
 * o tocar para elegirlo y después tocar el lugar de destino.
 */
interface DragOrTapValue {
  selectedId: string | null
  select(id: string | null): void
  move(itemId: string, zoneId: string): void
}

const Ctx = createContext<DragOrTapValue | null>(null)

export function DragOrTapProvider({ onMove, children }: { onMove(itemId: string, zoneId: string): void; children: ReactNode }) {
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const move = (itemId: string, zoneId: string) => {
    setSelectedId(null)
    onMove(itemId, zoneId)
  }
  return <Ctx.Provider value={{ selectedId, select: setSelectedId, move }}>{children}</Ctx.Provider>
}

function useDragOrTap() {
  const ctx = useContext(Ctx)
  if (!ctx) throw new Error('DragOrTap fuera de DragOrTapProvider')
  return ctx
}

function zoneAt(x: number, y: number): string | null {
  for (const el of document.elementsFromPoint(x, y)) {
    const zone = (el as HTMLElement).closest?.('[data-dropzone]') as HTMLElement | null
    if (zone) return zone.dataset.dropzone ?? null
  }
  return null
}

export function DraggableItem({ id, children, disabled }: { id: string; children: ReactNode; disabled?: boolean }) {
  const { selectedId, select, move } = useDragOrTap()
  const selected = selectedId === id
  return (
    <motion.button
      type="button"
      drag={!disabled}
      dragSnapToOrigin
      dragMomentum={false}
      whileDrag={{ scale: 1.2, zIndex: 50 }}
      animate={{ scale: selected ? 1.15 : 1 }}
      onTap={() => !disabled && select(selected ? null : id)}
      onDragEnd={(e) => {
        const p = 'changedTouches' in e && e.changedTouches.length ? e.changedTouches[0] : (e as PointerEvent)
        const zone = zoneAt(p.clientX, p.clientY)
        if (zone) move(id, zone)
      }}
      className={`relative touch-none rounded-2xl p-1 ${selected ? 'ring-4 ring-sun' : ''}`}
      aria-pressed={selected}
    >
      {children}
    </motion.button>
  )
}

export function DropZone({ id, children, className = '' }: { id: string; children: ReactNode; className?: string }) {
  const { selectedId, move } = useDragOrTap()
  return (
    <div
      data-dropzone={id}
      onClick={() => selectedId && move(selectedId, id)}
      className={`${className} ${selectedId ? 'outline-4 outline-dashed outline-sun' : ''}`}
    >
      {children}
    </div>
  )
}
