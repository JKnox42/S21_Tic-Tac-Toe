import { Module } from "@nestjs/common";
import { InMemoryStorage } from "./storage/in-memory.storage";
import { GameMapper } from "./mappers/game.mapper";
import { ValidationMapper } from "./mappers/validation.mapper";
import { GameRepository } from "./repositories/game.repository";
import { GameManagementService } from "./services/game-management.service";
import { DomainModule } from "../domain/domain.module";

@Module({
  imports: [DomainModule],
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
  exports: [GameManagementService, GameRepository, InMemoryStorage],
})
export class DatasourceModule {}
