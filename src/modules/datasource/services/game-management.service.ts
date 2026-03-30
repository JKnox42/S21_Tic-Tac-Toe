import { Injectable, BadRequestException } from "@nestjs/common";
import { GameRepository } from "../repositories/game.repository";
import { GameService } from "../../domain/services/game.service";
import { Game } from "../../domain/models/game.model";
import { IGameService } from "../../domain/interfaces/game-service.interface";
import { PLAYER_X, PLAYER_O } from "../../../common/constants";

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
    console.log("=== processUserMove ===");
    console.log("UUID:", uuid);
    console.log("Move:", userMove);

    // Получаем текущую игру
    const game = await this.gameRepository.findByIdOrFail(uuid);
    console.log("Game found, current turn:", game.currentTurn);

    // Проверяем, не завершена ли игра
    if (game.isGameOver) {
      throw new BadRequestException("Игра уже завершена");
    }

    // Проверяем, что сейчас ход пользователя
    if (game.currentTurn !== PLAYER_X) {
      throw new BadRequestException("Сейчас не ваш ход");
    }

    // Проверяем, что ход валидный
    if (!game.isValidMove(userMove.row, userMove.col)) {
      throw new BadRequestException("Некорректный ход: клетка занята");
    }

    // Выполняем ход пользователя
    console.log("Making user move...");
    game.makeMove(userMove.row, userMove.col, PLAYER_X);
    console.log("User move made, new board:", game.getBoardMatrix());

    // Сохраняем обновленную игру
    await this.gameRepository.update(game);
    console.log("Game saved after user move");

    // Если игра не завершена, делаем ход компьютера
    if (!game.isGameOver) {
      console.log("Making computer move...");
      try {
        const computerMove = this.getNextMove(game);
        console.log("Computer move:", computerMove);

        if (computerMove.row !== -1 && computerMove.col !== -1) {
          game.makeMove(computerMove.row, computerMove.col, PLAYER_O);
          console.log("Computer move made, new board:", game.getBoardMatrix());
          await this.gameRepository.update(game);
          console.log("Game saved after computer move");
        } else {
          console.log("No available moves for computer");
        }
      } catch (error) {
        console.error("Computer move error:", error);
      }
    }

    return game;
  }

  /**
   * Реализация методов интерфейса IGameService
   */
  getNextMove(game: Game): { row: number; col: number } {
    console.log("=== getNextMove called ===");
    console.log("Game isGameOver:", game.isGameOver);
    console.log("Game currentTurn:", game.currentTurn);

    if (game.isGameOver) {
      console.log("Game is over, returning -1");
      return { row: -1, col: -1 };
    }

    if (game.currentTurn !== PLAYER_O) {
      console.log("Not computer turn, returning -1");
      return { row: -1, col: -1 };
    }

    try {
      const bestMove = this.gameService.getNextMove(game);
      console.log("Best move from minimax:", bestMove);
      return bestMove;
    } catch (error) {
      console.error("Error getting next move:", error);
      return { row: -1, col: -1 };
    }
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
