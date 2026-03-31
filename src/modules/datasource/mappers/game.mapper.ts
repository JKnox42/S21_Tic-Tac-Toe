import { Injectable } from "@nestjs/common";
import { Game } from "../../domain/models/game.model";
import { Board } from "../../domain/models/board.model";
import { GameStorageEntity } from "../models/game.entity";

@Injectable()
export class GameMapper {
  toEntity(game: Game): GameStorageEntity {
    return new GameStorageEntity(
      game.uuid,
      game.getBoardMatrix(),
      game.currentTurn,
      game.winner,
      game.isGameOver,
      new Date(),
      new Date(),
    );
  }

  toDomain(entity: GameStorageEntity): Game {
    const board = new Board();
    board.setMatrix(entity.boardData);

    return new Game(
      entity.id,
      board,
      entity.currentTurn,
      entity.winner,
      entity.isGameOver,
    );
  }

  updateDomainFromEntity(game: Game, entity: GameStorageEntity): void {
    game.board.setMatrix(entity.boardData);
    game.currentTurn = entity.currentTurn;
    game.winner = entity.winner;
    game.isGameOver = entity.isGameOver;
  }

  updateEntityFromDomain(entity: GameStorageEntity, game: Game): void {
    entity.updateBoard(game.getBoardMatrix());
    entity.updateGameStatus(game.currentTurn, game.winner, game.isGameOver);
  }
}
