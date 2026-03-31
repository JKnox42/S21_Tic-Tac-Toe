import {
  Injectable,
  NotFoundException,
  ConflictException,
} from "@nestjs/common";
import { InMemoryStorage } from "../storage/in-memory.storage";
import { GameMapper } from "../mappers/game.mapper";
import { Game } from "../../domain/models/game.model";

@Injectable()
export class GameRepository {
  constructor(
    private readonly storage: InMemoryStorage,
    private readonly mapper: GameMapper,
  ) {}

  async save(game: Game): Promise<Game> {
    const entity = this.mapper.toEntity(game);
    this.storage.save(game.uuid, entity);
    return this.mapper.toDomain(entity);
  }

  async findById(uuid: string): Promise<Game | null> {
    const entity = this.storage.findById(uuid);
    if (!entity) {
      return null;
    }
    return this.mapper.toDomain(entity);
  }

  async findByIdOrFail(uuid: string): Promise<Game> {
    const game = await this.findById(uuid);
    if (!game) {
      throw new NotFoundException(`Игра с UUID ${uuid} не найдена`);
    }
    return game;
  }

  async create(uuid: string): Promise<Game> {
    const existingGame = await this.findById(uuid);
    if (existingGame) {
      throw new ConflictException(`Игра с UUID ${uuid} уже существует`);
    }

    const game = Game.createNew(uuid);
    await this.save(game);
    return game;
  }

  async update(game: Game): Promise<Game> {
    const existingGame = await this.findById(game.uuid);
    if (!existingGame) {
      throw new NotFoundException(`Игра с UUID ${game.uuid} не найдена`);
    }

    await this.save(game);
    return game;
  }

  async delete(uuid: string): Promise<boolean> {
    const exists = this.storage.exists(uuid);
    if (!exists) {
      throw new NotFoundException(`Игра с UUID ${uuid} не найдена`);
    }
    return this.storage.delete(uuid);
  }

  async findAll(): Promise<Game[]> {
    const entities = this.storage.findAll();
    return entities.map((entity) => this.mapper.toDomain(entity));
  }

  async exists(uuid: string): Promise<boolean> {
    return this.storage.exists(uuid);
  }

  async clear(): Promise<void> {
    this.storage.clear();
  }
}
