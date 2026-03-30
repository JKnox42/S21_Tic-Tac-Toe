import { NestFactory } from "@nestjs/core";
import { ValidationPipe } from "@nestjs/common";
import { NestExpressApplication } from "@nestjs/platform-express";
import { join } from "path";
import { AppModule } from "./app.module";
import { setupSwagger } from "./common/swagger.config";

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  // Правильный путь к статическим файлам
  // __dirname = dist, поэтому поднимаемся на уровень выше и идем в src/public
  app.useStaticAssets(join(__dirname, "..", "src", "public"));

  // Альтернативный вариант - если файлы скопированы в dist
  // app.useStaticAssets(join(__dirname, 'public'));

  // Устанавливаем глобальный префикс /api для API
  app.setGlobalPrefix("api");

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
    }),
  );

  // Настройка CORS
  app.enableCors({
    origin: true,
    methods: "GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS",
    credentials: true,
    allowedHeaders: "Content-Type, Accept, Authorization",
  });

  setupSwagger(app);

  await app.listen(3000);
  console.log(`🚀 Приложение запущено на: http://localhost:3000`);
  console.log(`📚 Swagger документация: http://localhost:3000/api/docs`);
  console.log(`🎮 Игра доступна по адресу: http://localhost:3000`);
  console.log(
    `📁 Статические файлы из: ${join(__dirname, "..", "src", "public")}`,
  );
}
bootstrap();
