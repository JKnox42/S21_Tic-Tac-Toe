import { Injectable } from "@nestjs/common";
import { Game } from "../models/game.model";
import { PLAYER_X, PLAYER_O } from "../../../common/constants";

@Injectable()
export class ValidationService {
  validateGameBoard(board: number[][]): boolean {
    if (!board || board.length != 3) return false;
    for (let i = 0; i < 3; i++) {
      if (board[i].length != 3) return false;
      for (let j = 0; j < 3; j++) {
        const cell = board[i][j];
        if (cell != 0 && cell != PLAYER_X && cell != PLAYER_O) {
          return false;
        }
      }
    }
    return true;
  }

  validateMovesCount(board: number[][], expectedTurn: number): boolean {
    let xCount = 0;
    let oCount = 0;

    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < 3; j++) {
        if (board[i][j] == PLAYER_X) xCount++;
        if (board[i][j] == PLAYER_O) oCount++;
      }
    }

    if (expectedTurn == PLAYER_X) return xCount == oCount;
    else return xCount == oCount + 1;
  }

  validateUserMove(game: Game, row: number, col: number): boolean {
    return game.isValidMove(row, col) && game.currentTurn == PLAYER_X;
  }
}
