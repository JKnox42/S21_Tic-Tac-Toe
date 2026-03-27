import { Injectable } from "@nestjs/common";
import { Board } from "../models/board.model";
import {
  PLAYER_X,
  PLAYER_O,
  EMPTY_CELL,
  BOARD_SIZE,
} from "../../../common/constants";

@Injectable()
export class MinimaxService {
  private readonly MAX_DEPTH = 9;

  /**
   * Находит лучший ход для компьютера (нолики)
   */
  findBestMove(board: Board): { row: number; col: number } {
    const bestMove = { row: -1, col: -1 };
    let bestScore = -Infinity;

    const emptyCells = board.getEmptyCells();

    for (const cell of emptyCells) {
      const testBoard = board.clone();
      testBoard.makeMove(cell.row, cell.col, PLAYER_O);

      const score = this.minimax(testBoard, 0, false, -Infinity, Infinity);

      if (score > bestScore) {
        bestScore = score;
        bestMove.row = cell.row;
        bestMove.col = cell.col;
      }
    }

    return bestMove;
  }

  /**
   * Реализация алгоритма минимакса с альфа-бета отсечением
   * @param board Текущее состояние доски
   * @param depth Глубина рекурсии
   * @param isMaximizing Ход максимизирующего игрока (компьютер)
   * @param alpha Альфа-значение для отсечения
   * @param beta Бета-значение для отсечения
   */
  private minimax(
    board: Board,
    depth: number,
    isMaximizing: boolean,
    alpha: number,
    beta: number,
  ): number {
    const winner = board.checkWinner();

    // Базовые случаи
    if (winner === PLAYER_O) return 10 - depth;
    if (winner === PLAYER_X) return -10 + depth;
    if (board.isFull()) return 0;

    if (depth >= this.MAX_DEPTH) return 0;

    if (isMaximizing) {
      let maxScore = -Infinity;
      const emptyCells = board.getEmptyCells();

      for (const cell of emptyCells) {
        const testBoard = board.clone();
        testBoard.makeMove(cell.row, cell.col, PLAYER_O);

        const score = this.minimax(testBoard, depth + 1, false, alpha, beta);
        maxScore = Math.max(score, maxScore);
        alpha = Math.max(alpha, score);

        if (beta <= alpha) break; // Альфа-бета отсечение
      }

      return maxScore;
    } else {
      let minScore = Infinity;
      const emptyCells = board.getEmptyCells();

      for (const cell of emptyCells) {
        const testBoard = board.clone();
        testBoard.makeMove(cell.row, cell.col, PLAYER_X);

        const score = this.minimax(testBoard, depth + 1, true, alpha, beta);
        minScore = Math.min(score, minScore);
        beta = Math.min(beta, score);

        if (beta <= alpha) break; // Альфа-бета отсечение
      }

      return minScore;
    }
  }
}
