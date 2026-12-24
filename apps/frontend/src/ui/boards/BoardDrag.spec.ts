import type {
  Active,
  ClientRect,
  DroppableContainer,
  Modifier
} from '@dnd-kit/core'
import { describe, expect, it } from 'vitest'

import { COLUMN } from '@/ds/Sortable'
import { atPointer, collisionsAfter, inWindow } from '@/ui/boards/BoardDrag'

const rect = (left: number, width: number): ClientRect => ({
  left,
  top: 100,
  width,
  height: 32,
  right: left + width,
  bottom: 132
})

const drag = (
  modifier: Modifier,
  {
    pointerX,
    previewLeft = 16,
    previewWidth,
    windowWidth,
    movedX = 0
  }: {
    pointerX: number
    previewLeft?: number
    previewWidth: number
    windowWidth: number
    movedX?: number
  }
) => {
  const preview = rect(previewLeft, previewWidth)
  const transform = modifier({
    activatorEvent: new MouseEvent('mousedown', {
      clientX: pointerX,
      clientY: 110
    }),
    active: null,
    activeNodeRect: null,
    containerNodeRect: null,
    draggingNodeRect: preview,
    over: null,
    overlayNodeRect: preview,
    scrollableAncestors: [],
    scrollableAncestorRects: [],
    windowRect: rect(0, windowWidth),
    transform: { x: movedX, y: 0, scaleX: 1, scaleY: 1 }
  })
  return preview.left + transform.x
}

describe('atPointer', () => {
  const move = (pointerX: number, previewWidth: number, windowWidth: number) =>
    drag(atPointer, { pointerX, previewWidth, windowWidth })

  it('puts the preview just right of the pointer', () => {
    expect(move(100, 200, 390)).toBe(108)
  })

  it('keeps the preview inside the window near its right edge', () => {
    expect(move(300, 200, 390)).toBe(182)
  })
})

describe('inWindow', () => {
  const card = { pointerX: 1000, previewLeft: 940, previewWidth: 264 }

  it('keeps the card where it was grabbed', () => {
    expect(drag(inWindow, { ...card, windowWidth: 1440, movedX: 100 })).toBe(
      1040
    )
  })

  it('keeps the card inside the window near its right edge', () => {
    expect(drag(inWindow, { ...card, windowWidth: 1440, movedX: 430 })).toBe(
      1176
    )
  })

  it('keeps the card inside the window near its left edge', () => {
    expect(drag(inWindow, { ...card, windowWidth: 1440, movedX: -1000 })).toBe(
      0
    )
  })

  it('does not move a card grabbed past the right edge of the window', () => {
    expect(drag(inWindow, { ...card, windowWidth: 1100 })).toBe(940)
  })

  it('does not move a card grabbed past the left edge of the window', () => {
    expect(
      drag(inWindow, { ...card, previewLeft: -40, windowWidth: 1440 })
    ).toBe(-40)
  })
})

describe('collisionsAfter', () => {
  const at = (left: number): ClientRect => ({
    ...rect(left, 200),
    top: 0,
    bottom: 32
  })
  const droppable = (id: string, type?: string): DroppableContainer => ({
    id,
    key: id,
    data: { current: type ? { type } : {} },
    disabled: false,
    node: { current: null },
    rect: { current: at(id.endsWith('b') ? 300 : 0) }
  })
  const over = (activeId: string, crossed: boolean, type?: string) => {
    const containers = [
      droppable(activeId, type),
      droppable(`${activeId}b`, type)
    ]
    const active = {
      id: activeId,
      data: { current: type ? { type } : {} },
      rect: { current: { initial: at(0), translated: at(300) } }
    } as Active
    return collisionsAfter(crossed, {
      active,
      collisionRect: at(300),
      droppableRects: new Map(
        containers.map(each => [each.id, each.rect.current ?? at(0)])
      ),
      droppableContainers: containers,
      pointerCoordinates: { x: 400, y: 16 }
    })[0]?.id
  }

  it('finds the card under the dragged one', () => {
    expect(over('a', false)).toBe('ab')
  })

  it('keeps a card that just changed column over itself', () => {
    expect(over('a', true)).toBe('a')
  })

  it('still moves a column that just changed place', () => {
    expect(over('column:a', true, COLUMN)).toBe('column:ab')
  })
})

describe('collisionsAfter between columns side by side', () => {
  const box = (left: number, top: number, height: number): ClientRect => ({
    left,
    top,
    width: 200,
    height,
    right: left + 200,
    bottom: top + height
  })
  const item = (id: string, rect: ClientRect, card = true) => ({
    id,
    key: id,
    data: { current: card ? { sortable: {} } : {} },
    disabled: false,
    node: { current: null },
    rect: { current: rect }
  })
  // A tall column, a column of one card, then an empty one.
  const containers = [
    item('lane:tall', box(0, 0, 1000), false),
    ...[0, 1, 2, 3, 4, 5, 6, 7].map(index =>
      item(`tall${String(index)}`, box(0, 50 + index * 110, 100))
    ),
    item('lane:short', box(220, 0, 200), false),
    item('short0', box(220, 50, 100)),
    item('lane:empty', box(440, 0, 100), false)
  ] as DroppableContainer[]
  const over = (
    pointer: { x: number; y: number } | null,
    preview: ClientRect
  ) =>
    collisionsAfter(
      false,
      {
        active: {
          id: 'tall7',
          data: { current: { sortable: {} } },
          rect: { current: { initial: preview, translated: preview } }
        },
        collisionRect: preview,
        droppableRects: new Map(
          containers.flatMap(each =>
            each.rect.current ? [[each.id, each.rect.current]] : []
          )
        ),
        droppableContainers: containers,
        pointerCoordinates: pointer
      },
      true
    )[0]?.id

  it('lands on the last card of a short column from far below it', () => {
    expect(over({ x: 230, y: 850 }, box(130, 820, 100))).toBe('short0')
  })

  it('lands in an empty column from far below it', () => {
    expect(over({ x: 450, y: 850 }, box(350, 820, 100))).toBe('lane:empty')
  })

  it('lands in the nearest column from the gap between two', () => {
    expect(over({ x: 215, y: 850 }, box(115, 820, 100))).toBe('short0')
  })

  it('still finds the nearest card in a tall column', () => {
    expect(over({ x: 100, y: 400 }, box(0, 380, 100))).toBe('tall3')
  })

  it('finds the nearest card from the keyboard, without a pointer', () => {
    expect(over(null, box(220, 50, 100))).toBe('short0')
  })
})
