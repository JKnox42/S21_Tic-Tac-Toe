import { ApiProperty } from "@nestjs/swagger";
import { GameResponseDto } from "./game-response.dto";

export class CreateGameResponseDto extends GameResponseDto {
  @ApiProperty({ description: "Ссылка на игру" })
  gameUrl: string;

  constructor() {
    super();
    this.gameUrl = "";
  }
}
