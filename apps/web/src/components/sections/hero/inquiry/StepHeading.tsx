// A module-level callback ref is stable, so it focuses once per mount, never on re-render.
const focusOnMount = (heading: HTMLHeadingElement | null) => heading?.focus()

type StepHeadingProps = {
  id: string
  children: string
}

/** The question of a step. Mount it with a `key` per step so each change moves focus here. */
export function StepHeading({ id, children }: StepHeadingProps) {
  return (
    <h3 id={id} ref={focusOnMount} tabIndex={-1} className="text-xl font-semibold outline-none">
      {children}
    </h3>
  )
}
