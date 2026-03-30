import { Module } from "@nestjs/common";
import { GameService } from "./services/game.service";
import { MinimaxService } from "./services/minimax.service";
import { ValidationService } from "./services/validation.service";

@Module({
  providers: [GameService, MinimaxService, ValidationService],
  exports: [GameService, ValidationService], // Экспортируем для использования в других модулях
})
export class DomainModule {}
