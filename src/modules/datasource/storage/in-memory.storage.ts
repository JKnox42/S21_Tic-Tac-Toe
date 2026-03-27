import { Injectable } from "@nestjs/common";
import { GameStorageEntity } from "../models/game.entity";

@Injectable()
export class InMemoryStorage {
  private games: Map<string, GameStorageEntity> = new Map();

  save(id: string, game: GameStorageEntity): void {
    this.games.set(id, game);
  }

  findById(id: string): GameStorageEntity | undefined {
    return this.games.get(id);
  }

  findAll(): GameStorageEntity[] {
    return Array.from(this.games.values());
  }

  delete(id: string): boolean {
    return this.games.delete(id);
  }

  exists(id: string): boolean {
    return this.games.has(id);
  }

  clear(): void {
    this.games.clear();
  }

  getCount(): number {
    return this.games.size;
  }

  getAllIds(): string[] {
    return Array.from(this.games.keys());
  }
}
