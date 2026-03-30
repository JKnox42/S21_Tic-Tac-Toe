import { Module } from "@nestjs/common";
import { DomainModule } from "../domain/domain.module";
import { InMemoryStorage } from "./storage/in-memory.storage";
import { GameMapper } from "./mappers/game.mapper";
import { ValidationMapper } from "./mappers/validation.mapper";
import { GameRepository } from "./repositories/game.repository";
import { GameManagementService } from "./services/game-management.service";

@Module({
  imports: [DomainModule], // Импортируем DomainModule для использования GameService
  providers: [
    // Storage
    InMemoryStorage,

    // Mappers
    GameMapper,
    ValidationMapper,

    // Repository
    GameRepository,

    // Service
    GameManagementService,
  ],
  exports: [
    GameManagementService, // Экспортируем для использования в WebModule
    GameRepository,
    InMemoryStorage,
  ],
})
export class DatasourceModule {}
