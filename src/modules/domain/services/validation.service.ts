import { Injectable } from "@nestjs/common";
import { Game } from "../models/game.model";
import { PLAYER_X, PLAYER_O, BOARD_SIZE } from "../../../common/constants";

@Injectable()
export class ValidationService {
  /**
   * Проверка корректности игрового поля
   */
  validateGameBoard(board: number[][]): boolean {
    if (!board || board.length !== BOARD_SIZE) return false;

    for (let i = 0; i < BOARD_SIZE; i++) {
      if (board[i].length !== BOARD_SIZE) return false;

      for (let j = 0; j < BOARD_SIZE; j++) {
        const cell = board[i][j];
        if (cell !== 0 && cell !== PLAYER_X && cell !== PLAYER_O) {
          return false;
        }
      }
    }

    return true;
  }

  /**
   * Проверка количества ходов
   */
  validateMovesCount(board: number[][], expectedTurn: number): boolean {
    let xCount = 0;
    let oCount = 0;

    for (let i = 0; i < BOARD_SIZE; i++) {
      for (let j = 0; j < BOARD_SIZE; j++) {
        if (board[i][j] === PLAYER_X) xCount++;
        if (board[i][j] === PLAYER_O) oCount++;
      }
    }

    // Крестики ходят первыми
    if (expectedTurn === PLAYER_X) {
      return xCount === oCount;
    } else {
      return xCount === oCount + 1;
    }
  }

  /**
   * Проверка, что ход пользователя корректен
   */
  validateUserMove(game: Game, row: number, col: number): boolean {
    return game.isValidMove(row, col) && game.currentTurn === PLAYER_X;
  }
}
