import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";

export class GameResponseDto {
  @ApiProperty({ description: "UUID игры" })
  uuid: string;

  @ApiProperty({ description: "Игровое поле 3x3" })
  board: number[][];

  @ApiProperty({ description: "Победитель (1 - крестики, 2 - нолики)" })
  winner: number | null;

  @ApiProperty({ description: "Завершена ли игра" })
  isGameOver: boolean;

  @ApiProperty({ description: "Чей сейчас ход" })
  currentTurn: number;

  @ApiPropertyOptional({ description: "Сообщение о результате" })
  message?: string;

  constructor() {
    this.uuid = "";
    this.board = [];
    this.winner = null;
    this.isGameOver = false;
    this.currentTurn = 1;
  }
}
