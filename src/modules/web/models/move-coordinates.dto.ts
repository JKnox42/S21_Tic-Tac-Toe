import { ApiProperty } from "@nestjs/swagger";

export class MoveCoordinatesDto {
  @ApiProperty({ description: "Номер строки (0-2)", example: 0 })
  row: number;

  @ApiProperty({ description: "Номер столбца (0-2)", example: 1 })
  col: number;

  constructor(row: number = 0, col: number = 0) {
    this.row = row;
    this.col = col;
  }
}
