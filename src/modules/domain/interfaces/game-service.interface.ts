import { Game } from "../models/game.model";

export interface IGameService {
  getNextMove(game: Game): { row: number; col: number };
  validateBoard(game: Game, newBoard: number[][]): boolean;
  checkGameOver(game: Game): { isGameOver: boolean; winner: number | null };
}
