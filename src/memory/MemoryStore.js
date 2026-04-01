export class MemoryStore {
  #messages = [];

  constructor(limit = 50) {
    this.limit = limit;
  }

  add(message) {
    this.#messages.push(message);
    if (this.#messages.length > this.limit) {
      const sys = this.#messages.find(m => m.role === 'system');
      const rest = this.#messages.filter(m => m.role !== 'system').slice(-this.limit + (sys ? 1 : 0));
      this.#messages = sys ? [sys, ...rest] : rest;
    }
  }

  getHistory() { return [...this.#messages]; }
  clear() { this.#messages = []; }
  size() { return this.#messages.length; }
}
