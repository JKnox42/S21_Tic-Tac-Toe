import { Injectable } from "@nestjs/common";
import { Game } from "../../domain/models/game.model";
import { GameStorageEntity } from "../models/game.entity";

@Injectable()
export class ValidationMapper {
  /**
   * Проверка соответствия данных перед сохранением
   */
  validateBeforeSave(game: Game, entity: GameStorageEntity): boolean {
    if (game.uuid !== entity.id) return false;

    const boardMatrix = game.getBoardMatrix();
    const entityBoard = entity.boardData;

    // Проверяем размерность
    if (boardMatrix.length !== entityBoard.length) return false;

    // Проверяем, что данные не были повреждены
    for (let i = 0; i < boardMatrix.length; i++) {
      if (boardMatrix[i].length !== entityBoard[i].length) return false;
    }

    return true;
  }

  /**
   * Создание копии данных для безопасного хранения
   */
  createSafeCopy(game: Game): GameStorageEntity {
    const boardCopy = game.getBoardMatrix().map((row) => [...row]);
    return new GameStorageEntity(
      game.uuid,
      boardCopy,
      game.currentTurn,
      game.winner,
      game.isGameOver,
      new Date(),
      new Date(),
    );
  }
}
