import {
  Injectable,
  NotFoundException,
  ConflictException,
} from "@nestjs/common";
import { InMemoryStorage } from "../storage/in-memory.storage";
import { GameMapper } from "../mappers/game.mapper";
import { Game } from "../../domain/models/game.model";
import { GameStorageEntity } from "../models/game.entity";

@Injectable()
export class GameRepository {
  constructor(
    private readonly storage: InMemoryStorage,
    private readonly mapper: GameMapper,
  ) {}

  /**
   * Сохранение текущей игры
   */
  async save(game: Game): Promise<Game> {
    const entity = this.mapper.toEntity(game);
    this.storage.save(game.uuid, entity);
    return this.mapper.toDomain(entity);
  }

  /**
   * Получение текущей игры по UUID
   */
  async findById(uuid: string): Promise<Game | null> {
    const entity = this.storage.findById(uuid);
    if (!entity) {
      return null;
    }
    return this.mapper.toDomain(entity);
  }

  /**
   * Получение игры с ошибкой, если не найдена
   */
  async findByIdOrFail(uuid: string): Promise<Game> {
    const game = await this.findById(uuid);
    if (!game) {
      throw new NotFoundException(`Игра с UUID ${uuid} не найдена`);
    }
    return game;
  }

  /**
   * Создание новой игры
   */
  async create(uuid: string): Promise<Game> {
    const existingGame = await this.findById(uuid);
    if (existingGame) {
      throw new ConflictException(`Игра с UUID ${uuid} уже существует`);
    }

    const game = Game.createNew(uuid);
    await this.save(game);
    return game;
  }

  /**
   * Обновление существующей игры
   */
  async update(game: Game): Promise<Game> {
    const existingGame = await this.findById(game.uuid);
    if (!existingGame) {
      throw new NotFoundException(`Игра с UUID ${game.uuid} не найдена`);
    }

    // Сохраняем обновленную игру
    await this.save(game);
    return game;
  }

  /**
   * Удаление игры
   */
  async delete(uuid: string): Promise<boolean> {
    const exists = this.storage.exists(uuid);
    if (!exists) {
      throw new NotFoundException(`Игра с UUID ${uuid} не найдена`);
    }
    return this.storage.delete(uuid);
  }

  /**
   * Получение всех игр
   */
  async findAll(): Promise<Game[]> {
    const entities = this.storage.findAll();
    return entities.map((entity) => this.mapper.toDomain(entity));
  }

  /**
   * Проверка существования игры
   */
  async exists(uuid: string): Promise<boolean> {
    return this.storage.exists(uuid);
  }

  /**
   * Очистка всех игр (для тестирования)
   */
  async clear(): Promise<void> {
    this.storage.clear();
  }
}
