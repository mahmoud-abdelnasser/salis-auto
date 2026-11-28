import type { JobCard } from "../domain/schemas";
import { createSeedJobCards } from "./seed";

export class JobCardStore {
  private cards: Map<string, JobCard>;

  constructor(initial: JobCard[] = createSeedJobCards()) {
    this.cards = new Map(initial.map((card) => [card.id, card]));
  }

  list(): JobCard[] {
    return Array.from(this.cards.values());
  }

  get(id: string): JobCard | undefined {
    return this.cards.get(id);
  }

  set(card: JobCard): void {
    this.cards.set(card.id, card);
  }

  reset(initial: JobCard[] = createSeedJobCards()): void {
    this.cards = new Map(initial.map((card) => [card.id, card]));
  }
}
