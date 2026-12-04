import { useRef, useState, type MouseEvent } from 'react'

/** The graph cell picked, and where it sits inside the graph's wrapper. */
export interface SelectedCell {
  date: string
  left: number
  top: number
  width: number
  height: number
}

/**
 * The day picked on the contribution graph. Clicking a cell selects it (its
 * box is measured so the popover can anchor to it); clicking it again clears it.
 */
export function useGraphSelection() {
  const [selectedCell, setSelectedCell] = useState<SelectedCell | null>(null)
  const graphWrapperRef = useRef<HTMLDivElement>(null)

  const handleGraphClick = (event: MouseEvent<HTMLDivElement>) => {
    const cell = (event.target as HTMLElement).closest<HTMLElement>('[data-date]')
    const wrapper = graphWrapperRef.current

    if (!cell || !wrapper) return

    const date = cell.dataset.date!
    if (selectedCell?.date === date) {
      setSelectedCell(null)
      return
    }

    const cellBox = cell.getBoundingClientRect()
    const wrapperBox = wrapper.getBoundingClientRect()

    setSelectedCell({
      date,
      left: cellBox.left - wrapperBox.left,
      top: cellBox.top - wrapperBox.top,
      width: cellBox.width,
      height: cellBox.height,
    })
  }

  return {
    selectedCell,
    graphWrapperRef,
    handleGraphClick,
    clearSelection: () => setSelectedCell(null),
  }
}
