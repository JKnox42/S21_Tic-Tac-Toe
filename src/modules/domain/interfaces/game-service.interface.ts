import { Game } from "../models/game.model";

export interface IGameService {
  getNextMove(game: Game): Promise<{ row: number; col: number }>;
  validateBoard(game: Game, newBoard: number[][]): boolean;
  checkGameOver(game: Game): { isGameOver: boolean; winner: number | null };
  makeMove(game: Game, row: number, col: number, player: number): Game;
}
