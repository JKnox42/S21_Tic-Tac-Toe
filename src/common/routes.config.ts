import { INestApplication } from "@nestjs/common";
import { SwaggerModule, DocumentBuilder } from "@nestjs/swagger";

export const setupRoutes = (app: INestApplication) => {
  // Глобальный префикс для всех API маршрутов
  app.setGlobalPrefix("api");

  // Настройка CORS для поддержки запросов из браузера
  app.enableCors({
    origin: [
      "http://localhost:3000",
      "http://localhost:3001",
      "http://localhost:4200",
    ],
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
    credentials: true,
  });
};
