import { Injectable } from "@nestjs/common";
import { Game } from "../../domain/models/game.model";
import { GameResponseDto, CreateGameResponseDto } from "../models/game.dto";
import { PLAYER_X, PLAYER_O } from "../../../common/constants";

@Injectable()
export class GameMapper {
  /**
   * Преобразование domain модели в DTO для ответа
   */
  toResponseDto(game: Game): GameResponseDto {
    const message = this.getGameMessage(game);

    return {
      uuid: game.uuid,
      board: game.getBoardMatrix(),
      winner: game.winner,
      isGameOver: game.isGameOver,
      currentTurn: game.currentTurn,
      message,
    };
  }

  /**
   * Преобразование domain модели в DTO для создания игры
   */
  toCreateResponseDto(game: Game, baseUrl: string): CreateGameResponseDto {
    return {
      ...this.toResponseDto(game),
      gameUrl: `${baseUrl}/game/${game.uuid}`,
    };
  }

  /**
   * Получение сообщения о состоянии игры
   */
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

  /**
   * Валидация DTO запроса
   */
  validateMoveRequest(
    board: number[][],
    move: { row: number; col: number },
  ): boolean {
    // Проверяем размерность доски
    if (!board || board.length !== 3) return false;

    for (let i = 0; i < 3; i++) {
      if (!board[i] || board[i].length !== 3) return false;
    }

    // Проверяем, что клетка не выходит за пределы
    if (move.row < 0 || move.row > 2 || move.col < 0 || move.col > 2)
      return false;

    // Проверяем, что клетка пуста
    if (board[move.row][move.col] !== 0) return false;

    return true;
  }

  /**
   * Проверка, что ход принадлежит текущему игроку
   */
  validatePlayerTurn(
    board: number[][],
    move: { row: number; col: number },
    expectedPlayer: number,
  ): boolean {
    return board[move.row][move.col] === expectedPlayer;
  }

  /**
   * Получение имени игрока
   */
  getPlayerName(player: number): string {
    if (player === PLAYER_X) return "Игрок (крестики)";
    if (player === PLAYER_O) return "Компьютер (нолики)";
    return "Неизвестно";
  }
}
