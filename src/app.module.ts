import { Module } from "@nestjs/common";
import { WebModule } from "./modules/web/web.module";
import { DomainModule } from "./modules/domain/domain.module";
import { DatasourceModule } from "./modules/datasource/datasource.module";

@Module({
  imports: [WebModule, DomainModule, DatasourceModule],
  controllers: [],
  providers: [],
})
export class AppModule {}
