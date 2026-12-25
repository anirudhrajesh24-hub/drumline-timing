type Listener = (pad: number) => void
const listeners = new Set<Listener>()

/**
 * Hits skip React on their way to the drawing. Re-rendering the screen for every hit would put a
 * visible delay between the stick and the light.
 */
export const lights = {
  flash: (pad: number) => listeners.forEach((l) => l(pad)),
  listen: (l: Listener) => {
    listeners.add(l)
    return () => void listeners.delete(l)
  },
}
