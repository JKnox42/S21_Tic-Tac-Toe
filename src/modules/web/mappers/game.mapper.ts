import { Injectable } from "@nestjs/common";
import { Game } from "../../domain/models/game.model";
import { GameResponseDto, CreateGameResponseDto } from "../models";
import { PLAYER_X, PLAYER_O } from "../../../common/constants";

@Injectable()
export class GameMapper {
  toResponseDto(game: Game): GameResponseDto {
    const dto = new GameResponseDto();
    dto.uuid = game.uuid;
    dto.board = game.getBoardMatrix();
    dto.winner = game.winner;
    dto.isGameOver = game.isGameOver;
    dto.currentTurn = game.currentTurn;
    dto.message = this.getGameMessage(game);
    return dto;
  }

  toCreateResponseDto(game: Game, baseUrl: string): CreateGameResponseDto {
    const dto = new CreateGameResponseDto();
    dto.uuid = game.uuid;
    dto.board = game.getBoardMatrix();
    dto.winner = game.winner;
    dto.isGameOver = game.isGameOver;
    dto.currentTurn = game.currentTurn;
    dto.message = this.getGameMessage(game);
    dto.gameUrl = `${baseUrl}/api/game/${game.uuid}`;
    return dto;
  }

  private getGameMessage(game: Game): string | undefined {
    if (game.isGameOver) {
      if (game.winner === PLAYER_X) {
        return "Поздравляем! Вы выиграли! 🎉";
      } else if (game.winner === PLAYER_O) {
        return "Компьютер выиграл. Попробуйте еще раз! 🤖";
      } else {
        return "Ничья! Отличная игра! 🤝";
      }
    }

    if (game.currentTurn === PLAYER_X) {
      return "Ваш ход (крестики)";
    } else {
      return "Ход компьютера (нолики)...";
    }
  }

  validateMoveRequest(
    board: number[][],
    move: { row: number; col: number },
  ): boolean {
    if (!board || board.length !== 3) return false;

    for (let i = 0; i < 3; i++) {
      if (!board[i] || board[i].length !== 3) return false;
    }

    if (move.row < 0 || move.row > 2 || move.col < 0 || move.col > 2)
      return false;

    if (board[move.row][move.col] !== 0) return false;

    return true;
  }

  validatePlayerTurn(
    board: number[][],
    move: { row: number; col: number },
    expectedPlayer: number,
  ): boolean {
    return board[move.row][move.col] === expectedPlayer;
  }

  getPlayerName(player: number): string {
    if (player === PLAYER_X) return "Игрок (крестики)";
    if (player === PLAYER_O) return "Компьютер (нолики)";
    return "Неизвестно";
  }
}
