import { Injectable, BadRequestException } from "@nestjs/common";
import { GameRepository } from "../repositories/game.repository";
import { GameService } from "../../domain/services/game.service";
import { Game } from "../../domain/models/game.model";
import { IGameService } from "../../domain/interfaces/game-service.interface";
import { PLAYER_X } from "../../../common/constants";

@Injectable()
export class GameManagementService implements IGameService {
  constructor(
    private readonly gameRepository: GameRepository,
    private readonly gameService: GameService,
  ) {}

  /**
   * Создание новой игры
   */
  async createNewGame(uuid: string): Promise<Game> {
    return await this.gameRepository.create(uuid);
  }

  /**
   * Получение игры по UUID
   */
  async getGame(uuid: string): Promise<Game> {
    return await this.gameRepository.findByIdOrFail(uuid);
  }

  /**
   * Выполнение хода пользователя и получение хода компьютера
   */
  async processUserMove(
    uuid: string,
    userMove: { row: number; col: number },
  ): Promise<Game> {
    // Получаем текущую игру
    const game = await this.gameRepository.findByIdOrFail(uuid);

    // Проверяем, не завершена ли игра
    if (game.isGameOver) {
      throw new BadRequestException("Игра уже завершена");
    }

    // Проверяем, что сейчас ход пользователя
    if (game.currentTurn !== PLAYER_X) {
      throw new BadRequestException("Сейчас не ваш ход");
    }

    // Выполняем ход пользователя
    const updatedGame = this.gameService.makeMove(
      game,
      userMove.row,
      userMove.col,
      PLAYER_X,
    );

    // Сохраняем обновленную игру
    await this.gameRepository.update(updatedGame);

    // Если игра не завершена после хода пользователя, делаем ход компьютера
    if (!updatedGame.isGameOver && updatedGame.currentTurn !== PLAYER_X) {
      try {
        const computerMove = this.getNextMove(updatedGame);
        const gameWithComputerMove = this.gameService.makeMove(
          updatedGame,
          computerMove.row,
          computerMove.col,
          updatedGame.currentTurn,
        );

        await this.gameRepository.update(gameWithComputerMove);
        return gameWithComputerMove;
      } catch (error) {
        // Если нет доступных ходов, просто возвращаем игру
        return updatedGame;
      }
    }

    return updatedGame;
  }

  /**
   * Реализация методов интерфейса IGameService
   */
  getNextMove(game: Game): { row: number; col: number } {
    return this.gameService.getNextMove(game);
  }

  validateBoard(game: Game, newBoard: number[][]): boolean {
    return this.gameService.validateBoard(game, newBoard);
  }

  checkGameOver(game: Game): { isGameOver: boolean; winner: number | null } {
    return this.gameService.checkGameOver(game);
  }

  /**
   * Дополнительные методы для управления играми
   */
  async deleteGame(uuid: string): Promise<boolean> {
    return await this.gameRepository.delete(uuid);
  }

  async getAllGames(): Promise<Game[]> {
    return await this.gameRepository.findAll();
  }

  async clearAllGames(): Promise<void> {
    await this.gameRepository.clear();
  }
}
