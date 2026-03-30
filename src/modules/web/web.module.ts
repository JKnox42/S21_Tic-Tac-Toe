import { Module } from "@nestjs/common";
import { APP_FILTER } from "@nestjs/core";
import { GameController } from "./controllers/game.controller";
import { GameMapper } from "./mappers/game.mapper";
import { AllExceptionsFilter } from "./filters/http-exception.filter";
import { DatasourceModule } from "../datasource/datasource.module";

@Module({
  imports: [DatasourceModule], // Импортируем DatasourceModule для использования GameManagementService
  controllers: [GameController],
  providers: [
    GameMapper,
    {
      provide: APP_FILTER,
      useClass: AllExceptionsFilter,
    },
  ],
  exports: [GameMapper],
})
export class WebModule {}
