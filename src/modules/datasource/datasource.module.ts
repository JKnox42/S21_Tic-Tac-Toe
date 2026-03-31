import { Module } from "@nestjs/common";
import { DomainModule } from "../domain/domain.module";
import { InMemoryStorage } from "./storage/in-memory.storage";
import { GameMapper } from "./mappers/game.mapper";
import { ValidationMapper } from "./mappers/validation.mapper";
import { GameRepository } from "./repositories/game.repository";
import { GameManagementService } from "./services/game-management.service";

@Module({
  imports: [DomainModule],
  providers: [
    InMemoryStorage,
    GameMapper,
    ValidationMapper,
    GameRepository,
    GameManagementService,
  ],
  exports: [GameManagementService, GameRepository, InMemoryStorage],
})
export class DatasourceModule {}
