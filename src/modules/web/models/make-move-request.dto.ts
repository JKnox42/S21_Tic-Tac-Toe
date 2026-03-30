import { ApiProperty } from "@nestjs/swagger";
import { MoveCoordinatesDto } from "./move-coordinates.dto";

export class MakeMoveRequestDto {
  @ApiProperty({ description: "UUID игры" })
  uuid: string;

  @ApiProperty({ description: "Игровое поле 3x3" })
  board: number[][];

  @ApiProperty({ description: "Координаты хода" })
  move: MoveCoordinatesDto;
}
