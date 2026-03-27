import { Game } from "../models/game.model";

export interface IGameService {
  /**
   * Получение следующего хода текущей игры алгоритмом Минимакс
   * @param game Текущая игра
   * @returns Координаты следующего хода компьютера
   */
  getNextMove(game: Game): { row: number; col: number };

  /**
   * Валидация игрового поля текущей игры
   * Проверяет, что не изменены предыдущие ходы
   * @param game Текущая игра из хранилища
   * @param newBoard Новое игровое поле от пользователя
   * @returns true если поле валидно, false если обнаружены изменения
   */
  validateBoard(game: Game, newBoard: number[][]): boolean;

  /**
   * Проверка окончания игры
   * @param game Текущая игра
   * @returns Объект с информацией о завершении игры и победителе
   */
  checkGameOver(game: Game): { isGameOver: boolean; winner: number | null };
}
