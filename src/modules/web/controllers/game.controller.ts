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
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiBody,
} from "@nestjs/swagger";
import { GameManagementService } from "../../datasource/services/game-management.service";
import { GameMapper } from "../mappers/game.mapper";
import {
  MakeMoveRequestDto,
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
      console.log("=== SERVER: makeMove ===");
      console.log("UUID from URL:", uuid);
      console.log("Full body:", JSON.stringify(body, null, 2));
      console.log("Body.move:", body.move);
      console.log("Body.move.row:", body.move?.row);
      console.log("Body.move.col:", body.move?.col);

      // Извлекаем данные из body
      const moveRow = body.move?.row;
      const moveCol = body.move?.col;

      if (moveRow === undefined || moveCol === undefined) {
        console.error("Move coordinates missing!");
        throw new BadRequestException("Координаты хода не указаны");
      }

      // Получаем игру
      let currentGame = await this.gameManagementService.getGame(uuid);

      if (!currentGame) {
        throw new NotFoundException(`Игра с UUID ${uuid} не найдена`);
      }

      console.log("Game found, current turn:", currentGame.currentTurn);
      console.log("Game board:", currentGame.getBoardMatrix());

      // Проверяем, что сейчас ход игрока
      if (currentGame.currentTurn !== PLAYER_X) {
        throw new BadRequestException("Сейчас не ваш ход");
      }

      // Проверяем, что клетка пуста
      if (currentGame.getBoardMatrix()[moveRow][moveCol] !== 0) {
        throw new BadRequestException("Клетка уже занята");
      }

      // Делаем ход игрока
      const moveResult = currentGame.makeMove(moveRow, moveCol, PLAYER_X);
      console.log("Player move result:", moveResult);

      if (!moveResult) {
        throw new BadRequestException("Не удалось сделать ход");
      }

      // Сохраняем после хода игрока
      await this.gameManagementService["gameRepository"].update(currentGame);
      console.log("Game saved after player move");

      // Если игра не закончена, делаем ход компьютера
      if (!currentGame.isGameOver) {
        console.log("Making computer move...");
        const computerMove =
          this.gameManagementService.getNextMove(currentGame);
        console.log("Computer move:", computerMove);

        if (
          computerMove &&
          computerMove.row !== -1 &&
          computerMove.col !== -1
        ) {
          const computerMoveResult = currentGame.makeMove(
            computerMove.row,
            computerMove.col,
            PLAYER_O,
          );
          console.log("Computer move result:", computerMoveResult);

          if (computerMoveResult) {
            await this.gameManagementService["gameRepository"].update(
              currentGame,
            );
            console.log("Game saved after computer move");
          }
        }
      }

      const response = this.gameMapper.toResponseDto(currentGame);
      console.log("Response prepared:", response);

      return response;
    } catch (error) {
      console.error("=== SERVER ERROR ===");
      console.error("Error:", error);
      console.error("Error message:", error.message);
      console.error("Error stack:", error.stack);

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
