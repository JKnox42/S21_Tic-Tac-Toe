import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";

export class ErrorResponseDto {
  @ApiProperty({ description: "HTTP статус код" })
  statusCode: number;

  @ApiProperty({ description: "Сообщение об ошибке" })
  message: string;

  @ApiProperty({ description: "Тип ошибки" })
  error: string;

  @ApiProperty({ description: "Время ошибки" })
  timestamp: Date;

  @ApiPropertyOptional({ description: "Путь запроса" })
  path?: string;

  constructor() {
    this.statusCode = 500;
    this.message = "";
    this.error = "";
    this.timestamp = new Date();
  }
}
