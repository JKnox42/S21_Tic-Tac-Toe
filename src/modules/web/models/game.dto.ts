export class MakeMoveRequestDto {
  uuid: string;
  board: number[][];
  move: {
    row: number;
    col: number;
  };
}

export class GameResponseDto {
  uuid: string;
  board: number[][];
  winner: number | null;
  isGameOver: boolean;
  currentTurn: number;
}
