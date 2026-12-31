/** Tells everyone who asked that something changed. */
export class Listeners {
  private readonly all = new Set<() => void>();
  add = (listener: () => void) => {
    this.all.add(listener);
    return () => void this.all.delete(listener);
  };
  tell = () => this.all.forEach((listener) => listener());
}
