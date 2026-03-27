import { Injectable, BadRequestException } from "@nestjs/common";
import { IGameService } from "../interfaces/game-service.interface";
import { Game } from "../models/game.model";
import { Board } from "../models/board.model";
import { MinimaxService } from "./minimax.service";
import { PLAYER_O, EMPTY_CELL } from "../../../common/constants";

@Injectable()
export class GameService implements IGameService {
  constructor(private readonly minimaxService: MinimaxService) {}

  /**
   * Получение следующего хода компьютером с использованием алгоритма минимакса
   */
  getNextMove(game: Game): { row: number; col: number } {
    if (game.isGameOver) {
      throw new BadRequestException("Игра уже завершена");
    }

    if (game.currentTurn !== PLAYER_O) {
      throw new BadRequestException("Сейчас не ход компьютера");
    }

    const bestMove = this.minimaxService.findBestMove(game.board);

    if (bestMove.row === -1 && bestMove.col === -1) {
      throw new BadRequestException("Нет доступных ходов");
    }

    return bestMove;
  }

  /**
   * Валидация игрового поля
   * Проверяет, что изменен только один ход и он соответствует правилам
   */
  validateBoard(game: Game, newBoard: number[][]): boolean {
    const currentBoard = game.getBoardMatrix();

    // Проверяем размерность
    if (newBoard.length !== currentBoard.length) return false;

    let changesCount = 0;
    let changedRow = -1;
    let changedCol = -1;

    // Сравниваем текущую доску с новой
    for (let i = 0; i < currentBoard.length; i++) {
      if (newBoard[i].length !== currentBoard[i].length) return false;

      for (let j = 0; j < currentBoard[i].length; j++) {
        if (currentBoard[i][j] !== newBoard[i][j]) {
          changesCount++;
          changedRow = i;
          changedCol = j;
        }
      }
    }

    // Должен быть изменен ровно один ход
    if (changesCount !== 1) return false;

    // Проверяем, что измененная клетка была пустой
    if (currentBoard[changedRow][changedCol] !== EMPTY_CELL) return false;

    // Проверяем, что новый ход соответствует текущему игроку
    const expectedPlayer = game.currentTurn;
    if (newBoard[changedRow][changedCol] !== expectedPlayer) return false;

    // Проверяем, что ход валидный (клетка не занята)
    if (!game.isValidMove(changedRow, changedCol)) return false;

    return true;
  }

  /**
   * Проверка окончания игры
   */
  checkGameOver(game: Game): { isGameOver: boolean; winner: number | null } {
    const winner = game.board.checkWinner();

    if (winner !== null) {
      return { isGameOver: true, winner };
    }

    if (game.board.isFull()) {
      return { isGameOver: true, winner: null };
    }

    return { isGameOver: false, winner: null };
  }

  /**
   * Выполнение хода
   */
  makeMove(game: Game, row: number, col: number, player: number): Game {
    if (!game.isValidMove(row, col)) {
      throw new BadRequestException("Некорректный ход");
    }

    if (game.currentTurn !== player) {
      throw new BadRequestException("Сейчас не ваш ход");
    }

    if (game.isGameOver) {
      throw new BadRequestException("Игра уже завершена");
    }

    game.makeMove(row, col, player);
    return game;
  }
}
