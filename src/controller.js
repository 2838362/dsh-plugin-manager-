/**
 * Open/close state for the manager overlay, kept outside React so the sidebar
 * footer action can drive it before any component mounts.
 */
export class ManagerDialogController {
  constructor() {
    this.isOpen = false;
    this.listeners = new Set();
  }

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  #emit() {
    for (const fn of this.listeners) fn(this.isOpen);
  }

  open() {
    this.isOpen = true;
    this.#emit();
  }

  close() {
    this.isOpen = false;
    this.#emit();
  }

  toggle() {
    this.isOpen ? this.close() : this.open();
  }
}
