import { DocumentBuilder, SwaggerModule } from "@nestjs/swagger";

export const setupSwagger = (app: any) => {
  const config = new DocumentBuilder()
    .setTitle("Крестики-Нолики API")
    .setDescription("API для игры в крестики-нолики с AI противником")
    .setVersion("1.0")
    .addTag("Игра Крестики-Нолики", "Эндпоинты для управления игрой")
    .addServer("http://localhost:3000", "Локальный сервер")
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup("api/docs", app, document);
};
