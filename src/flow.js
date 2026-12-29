import { postUrl } from "./campaign.js";

export const steps = ["paste", "follow", "repost", "unlock"];
export const tasks = steps.slice(0, -1);
const social = tasks.slice(1);

// Um clique pode ser concluído na volta à aba ou ao avançar após o prazo maior.
// O tempo mede o intervalo desde o clique, sem afirmar que a rede confirmou a ação.
export class Flow {
  constructor(config, saved = {}, now = Date.now()) {
    this.config = config;
    this.input = postUrl(saved.input);
    this.done = new Set();
    this.pending = null;
    this.away = false;
    for (const name of social) {
      if (!saved.done?.includes?.(name)) break;
      this.done.add(name);
    }
    const limit = this.input ? 1 + this.done.size : 0;
    this.index = Number.isInteger(saved.index) ? Math.max(0, Math.min(limit, saved.index)) : 0;
    const p = saved.pending;
    if (p && social.includes(p.name) && p.name === social[this.done.size] && Number.isSafeInteger(p.start)
        && p.start > 0 && p.start <= now && this.input) {
      this.pending = { name: p.name, start: p.start };
      // Uma nova carga também pode ser o retorno do aplicativo externo.
      if (this.returnReady(now)) this.complete();
    }
  }

  get step() { return steps[this.index]; }
  get completed() { return Number(!!postUrl(this.input)) + this.done.size; }
  get unlocked() { return this.completed === tasks.length; }

  isDone(step) {
    if (step === "paste") return !!postUrl(this.input);
    if (step === "unlock") return this.unlocked;
    return this.done.has(step);
  }

  get target() {
    switch (this.step) {
      case "follow": return "https://x.com/" + this.config.x;
      case "repost": return this.config.post || postUrl(this.input);
      case "unlock": return this.unlocked ? this.config.destination : "";
      default: return "";
    }
  }

  edit(value) {
    if (this.index !== 0) return;
    // No modo de post variável, uma troca de post invalida só a última visita.
    if (!this.config.post && postUrl(value) !== postUrl(this.input)) {
      this.done.delete("repost");
      if (this.pending?.name === "repost") this.pending = null;
    }
    this.input = value;
  }

  open(now) {
    if (!social.includes(this.step) || this.isDone(this.step)) return;
    this.pending = { name: this.step, start: now };
    this.away = false;
  }

  leave() {
    if (this.pending) this.away = true;
  }

  returnReady(now) {
    return this.pending && now - this.pending.start >= this.config.returnSeconds * 1000;
  }

  remaining(now) {
    if (this.pending?.name !== this.step) return null;
    return Math.max(0, Math.ceil((this.pending.start + this.config.nextSeconds * 1000 - now) / 1000));
  }

  resume(now) {
    if (!this.pending || !this.away) return;
    this.away = false;
    if (this.returnReady(now)) {
      this.complete();
      return "done";
    }
    return "early";
  }

  complete() {
    this.done.add(this.pending.name);
    this.pending = null;
    this.away = false;
  }

  next(now) {
    if (this.step === "unlock") return false;
    if (!this.isDone(this.step)) {
      if (this.remaining(now) !== 0) return false;
      this.complete();
    }
    this.index++;
    return true;
  }

  back() { this.index = Math.max(0, this.index - 1); }

  snapshot() {
    return { index: this.index, input: postUrl(this.input), done: [...this.done], pending: this.pending };
  }
}
