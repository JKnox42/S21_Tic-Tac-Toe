import { INestApplication } from "@nestjs/common";
import { DocumentBuilder, SwaggerModule } from "@nestjs/swagger";

export const setupSwagger = (app: INestApplication) => {
  const config = new DocumentBuilder()
    .setTitle("Крестики-Нолики API")
    .setDescription(
      `
      API для игры в крестики-нолики с AI противником.
      
      ## Особенности:
      - AI использует алгоритм минимакса с альфа-бета отсечением
      - Поддержка множества одновременных игр
      - Автоматическая валидация ходов
      - Защита от изменения предыдущих ходов
      
      ## Правила игры:
      - Игрок ходит крестиками (1)
      - Компьютер ходит ноликами (2)
      - Игрок всегда ходит первым
      - Побеждает тот, кто первым соберет линию из трех своих символов
    `,
    )
    .setVersion("1.0")
    .addTag("Игра Крестики-Нолики", "Эндпоинты для управления игрой")
    .addServer("http://localhost:3000", "Локальный сервер разработки")
    .addServer(
      process.env.API_URL || "https://api.example.com",
      "Продакшн сервер",
    )
    .addBearerAuth()
    .build();

  const document = SwaggerModule.createDocument(app, config);

  // Настройка Swagger UI
  SwaggerModule.setup("api/docs", app, document, {
    swaggerOptions: {
      persistAuthorization: true,
      docExpansion: "none",
      filter: true,
      showRequestDuration: true,
    },
    customSiteTitle: "Крестики-Нолики API Documentation",
    customCss: ".swagger-ui .topbar { display: none }",
  });
};
