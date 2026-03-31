import {
  Controller,
  Post,
  Body,
  Param,
  HttpCode,
  HttpStatus,
  BadRequestException,
  NotFoundException,
  ConflictException,
  InternalServerErrorException,
} from "@nestjs/common";
import { ApiTags, ApiOperation, ApiResponse, ApiParam } from "@nestjs/swagger";
import { GameManagementService } from "../../datasource/services/game-management.service";
import { GameMapper } from "../mappers/game.mapper";
import {
  GameResponseDto,
  ErrorResponseDto,
  CreateGameRequestDto,
  CreateGameResponseDto,
} from "../models";
import { PLAYER_X, PLAYER_O } from "../../../common/constants";
import { randomUUID } from "crypto";

@ApiTags("Игра Крестики-Нолики")
@Controller("game")
export class GameController {
  constructor(
    private readonly gameManagementService: GameManagementService,
    private readonly gameMapper: GameMapper,
  ) {}

  @Post()
  @ApiOperation({ summary: "Создание новой игры" })
  @ApiResponse({
    status: 201,
    description: "Игра создана",
    type: CreateGameResponseDto,
  })
  @ApiResponse({
    status: 409,
    description: "Игра существует",
    type: ErrorResponseDto,
  })
  async createGame(
    @Body() createGameDto: CreateGameRequestDto,
  ): Promise<CreateGameResponseDto> {
    try {
      const gameUuid = createGameDto.uuid || randomUUID();

      const existingGame = await this.gameManagementService
        .getGame(gameUuid)
        .catch(() => null);
      if (existingGame) {
        throw new ConflictException(`Игра с UUID ${gameUuid} уже существует`);
      }

      const game = await this.gameManagementService.createNewGame(gameUuid);
      const baseUrl = process.env.BASE_URL || "http://localhost:3000";

      return this.gameMapper.toCreateResponseDto(game, baseUrl);
    } catch (error) {
      if (error instanceof ConflictException) throw error;
      throw new InternalServerErrorException("Ошибка при создании игры");
    }
  }

  @Post(":uuid")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "Выполнение хода" })
  @ApiParam({ name: "uuid", description: "UUID игры" })
  @ApiResponse({
    status: 200,
    description: "Ход выполнен",
    type: GameResponseDto,
  })
  @ApiResponse({
    status: 400,
    description: "Некорректный запрос",
    type: ErrorResponseDto,
  })
  @ApiResponse({
    status: 404,
    description: "Игра не найдена",
    type: ErrorResponseDto,
  })
  async makeMove(
    @Param("uuid") uuid: string,
    @Body() body: any,
  ): Promise<GameResponseDto> {
    try {
      const moveRow = body.move?.row;
      const moveCol = body.move?.col;

      if (moveRow == undefined || moveCol == undefined) {
        console.error("Move coordinates missing!");
        throw new BadRequestException("Координаты хода не указаны");
      }

      let currentGame = await this.gameManagementService.getGame(uuid);

      if (!currentGame) {
        throw new NotFoundException(`Игра с UUID ${uuid} не найдена`);
      }

      if (currentGame.currentTurn != PLAYER_X) {
        throw new BadRequestException("Сейчас не ваш ход");
      }

      if (currentGame.getBoardMatrix()[moveRow][moveCol] != 0) {
        throw new BadRequestException("Клетка уже занята");
      }

      const moveResult = currentGame.makeMove(moveRow, moveCol, PLAYER_X);
      console.log("Player move result:", moveResult);

      if (!moveResult) throw new BadRequestException("Не удалось сделать ход");

      await this.gameManagementService["gameRepository"].update(currentGame);
      console.log("Game saved after player move");

      if (!currentGame.isGameOver) {
        const computerMove =
          this.gameManagementService.getNextMove(currentGame);

        if (computerMove && computerMove.row != -1 && computerMove.col != -1) {
          const computerMoveResult = currentGame.makeMove(
            computerMove.row,
            computerMove.col,
            PLAYER_O,
          );

          if (computerMoveResult) {
            await this.gameManagementService["gameRepository"].update(
              currentGame,
            );
          }
        }
      }

      const response = this.gameMapper.toResponseDto(currentGame);

      return response;
    } catch (error) {
      if (error instanceof BadRequestException) throw error;
      if (error instanceof NotFoundException) throw error;

      throw new InternalServerErrorException(
        `Ошибка при обработке хода: ${error.message}`,
      );
    }
  }

  @Post(":uuid/validate")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "Валидация поля" })
  async validateGameBoard(
    @Param("uuid") uuid: string,
    @Body() validateDto: { board: number[][] },
  ): Promise<{ isValid: boolean; message?: string }> {
    try {
      const game = await this.gameManagementService.getGame(uuid);
      if (!game) {
        return {
          isValid: false,
          message: `Игра с UUID ${uuid} не найдена`,
        };
      }
      const isValid = this.gameManagementService.validateBoard(
        game,
        validateDto.board,
      );
      return {
        isValid,
        message: isValid ? "Поле валидно" : "Поле некорректно",
      };
    } catch (error) {
      return {
        isValid: false,
        message: error instanceof Error ? error.message : "Ошибка валидации",
      };
    }
  }
}
