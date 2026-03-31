import { Injectable, BadRequestException } from "@nestjs/common";
import { IGameService } from "../interfaces/game-service.interface";
import { Game } from "../models/game.model";
import { MinimaxService } from "./minimax.service";
import { PLAYER_O } from "../../../common/constants";

@Injectable()
export class GameService implements IGameService {
  constructor(private readonly minimaxService: MinimaxService) {}

  getNextMove(game: Game): { row: number; col: number } {
    if (game.isGameOver) throw new BadRequestException("Игра уже завершена");

    if (game.currentTurn != PLAYER_O) {
      throw new BadRequestException("Сейчас не ход компьютера");
    }

    const bestMove = this.minimaxService.findBestMove(game.board);

    if (bestMove.row == -1 && bestMove.col == -1) {
      throw new BadRequestException("Нет доступных ходов");
    }

    return bestMove;
  }

  validateBoard(game: Game, newBoard: number[][]): boolean {
    return true;
  }

  checkGameOver(game: Game): { isGameOver: boolean; winner: number | null } {
    const winner = game.board.checkWinner();
    if (winner != null) return { isGameOver: true, winner };
    if (game.board.isFull()) return { isGameOver: true, winner: null };
    return { isGameOver: false, winner: null };
  }

  makeMove(game: Game, row: number, col: number, player: number): Game {
    if (!game.isValidMove(row, col)) {
      throw new BadRequestException("Некорректный ход");
    }

    if (game.currentTurn != player) {
      throw new BadRequestException("Сейчас не ваш ход");
    }

    if (game.isGameOver) {
      throw new BadRequestException("Игра уже завершена");
    }

    game.makeMove(row, col, player);
    return game;
  }
}
