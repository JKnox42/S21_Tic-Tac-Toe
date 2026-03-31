import { INestApplication } from "@nestjs/common";

export const setupRoutes = (app: INestApplication) => {
  app.setGlobalPrefix("api");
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
