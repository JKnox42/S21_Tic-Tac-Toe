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

  async createNewGame(uuid: string): Promise<Game> {
    return await this.gameRepository.create(uuid);
  }

  async getGame(uuid: string): Promise<Game> {
    return await this.gameRepository.findByIdOrFail(uuid);
  }

  async processUserMove(
    uuid: string,
    userMove: { row: number; col: number },
  ): Promise<Game> {
    const game = await this.gameRepository.findByIdOrFail(uuid);

    if (game.isGameOver) throw new BadRequestException("Игра уже завершена");

    if (game.currentTurn != PLAYER_X) {
      throw new BadRequestException("Сейчас не ваш ход");
    }

    if (!game.isValidMove(userMove.row, userMove.col)) {
      throw new BadRequestException("Некорректный ход: клетка занята");
    }

    game.makeMove(userMove.row, userMove.col, PLAYER_X);
    await this.gameRepository.update(game);

    if (!game.isGameOver) {
      try {
        const computerMove = this.getNextMove(game);
        if (computerMove.row != -1 && computerMove.col != -1) {
          game.makeMove(computerMove.row, computerMove.col, PLAYER_O);
          await this.gameRepository.update(game);
        }
      } catch (error) {
        console.error("Computer move error:", error);
      }
    }

    return game;
  }

  getNextMove(game: Game): { row: number; col: number } {
    if (game.isGameOver) return { row: -1, col: -1 };
    if (game.currentTurn != PLAYER_O) return { row: -1, col: -1 };

    try {
      const bestMove = this.gameService.getNextMove(game);
      return bestMove;
    } catch (error) {
      return { row: -1, col: -1 };
    }
  }

  validateBoard(game: Game, newBoard: number[][]): boolean {
    return this.gameService.validateBoard(game, newBoard);
  }

  checkGameOver(game: Game): { isGameOver: boolean; winner: number | null } {
    return this.gameService.checkGameOver(game);
  }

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
