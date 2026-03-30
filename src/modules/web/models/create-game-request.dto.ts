import { ApiPropertyOptional } from "@nestjs/swagger";

export class CreateGameRequestDto {
  @ApiPropertyOptional({ description: "UUID игры" })
  uuid?: string;
}
