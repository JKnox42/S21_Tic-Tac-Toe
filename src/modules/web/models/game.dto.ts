import {
  IsUUID,
  IsInt,
  IsArray,
  ValidateNested,
  IsOptional,
  Min,
  Max,
} from "class-validator";
import { Type } from "class-transformer";
import { ApiProperty } from "@nestjs/swagger";

export class MakeMoveRequestDto {
  @ApiProperty({
    description: "UUID игры",
    example: "123e4567-e89b-12d3-a456-426614174000",
  })
  @IsUUID()
  uuid: string;

  @ApiProperty({
    description: "Обновленное игровое поле 3x3",
    example: [
      [1, 0, 0],
      [0, 2, 0],
      [0, 0, 0],
    ],
  })
  @IsArray()
  board: number[][];

  @ApiProperty({ description: "Координаты хода" })
  @ValidateNested()
  @Type(() => MoveCoordinatesDto)
  move: MoveCoordinatesDto;
}

export class MoveCoordinatesDto {
  @ApiProperty({
    description: "Номер строки (0-2)",
    example: 0,
    minimum: 0,
    maximum: 2,
  })
  @IsInt()
  @Min(0)
  @Max(2)
  row: number;

  @ApiProperty({
    description: "Номер столбца (0-2)",
    example: 1,
    minimum: 0,
    maximum: 2,
  })
  @IsInt()
  @Min(0)
  @Max(2)
  col: number;
}

export class GameResponseDto {
  @ApiProperty({ description: "UUID игры" })
  uuid: string;

  @ApiProperty({
    description: "Игровое поле 3x3",
    type: "array",
    items: { type: "array", items: { type: "number" } },
  })
  board: number[][];

  @ApiProperty({
    description: "Победитель (1 - крестики, 2 - нолики, null - нет победителя)",
  })
  winner: number | null;

  @ApiProperty({ description: "Завершена ли игра" })
  isGameOver: boolean;

  @ApiProperty({ description: "Чей сейчас ход (1 - крестики, 2 - нолики)" })
  currentTurn: number;

  @ApiProperty({ description: "Сообщение о результате игры", required: false })
  message?: string;
}

export class ErrorResponseDto {
  @ApiProperty({ description: "HTTP статус код" })
  statusCode: number;

  @ApiProperty({ description: "Сообщение об ошибке" })
  message: string;

  @ApiProperty({ description: "Тип ошибки" })
  error: string;

  @ApiProperty({ description: "Время возникновения ошибки" })
  timestamp: Date;

  @ApiProperty({ description: "Путь запроса", required: false })
  path?: string;
}

export class CreateGameRequestDto {
  @ApiProperty({
    description: "UUID игры (опционально, будет сгенерирован автоматически)",
    required: false,
  })
  @IsUUID()
  @IsOptional()
  uuid?: string;
}

export class CreateGameResponseDto extends GameResponseDto {
  @ApiProperty({ description: "Ссылка на игру" })
  gameUrl: string;
}
