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
} from "../models/game.dto";
import { v4 as uuidv4 } from "uuid";
import { PLAYER_X, PLAYER_O } from "../../../common/constants";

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
    description: "Игра успешно создана",
    type: CreateGameResponseDto,
  })
  @ApiResponse({
    status: 409,
    description: "Игра с таким UUID уже существует",
    type: ErrorResponseDto,
  })
  @ApiBody({ type: CreateGameRequestDto })
  async createGame(
    @Body() createGameDto: CreateGameRequestDto,
  ): Promise<CreateGameResponseDto> {
    try {
      const gameUuid = createGameDto.uuid || uuidv4();

      // Проверяем, не существует ли уже игра с таким UUID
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
      if (error instanceof ConflictException) {
        throw error;
      }
      throw new InternalServerErrorException("Ошибка при создании игры");
    }
  }

  @Post(":uuid")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "Выполнение хода в игре" })
  @ApiParam({
    name: "uuid",
    description: "UUID игры",
    example: "123e4567-e89b-12d3-a456-426614174000",
  })
  @ApiResponse({
    status: 200,
    description: "Ход успешно выполнен",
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
  @ApiResponse({
    status: 409,
    description: "Конфликт состояния игры",
    type: ErrorResponseDto,
  })
  @ApiBody({ type: MakeMoveRequestDto })
  async makeMove(
    @Param("uuid") uuid: string,
    @Body() makeMoveDto: MakeMoveRequestDto,
  ): Promise<GameResponseDto> {
    try {
      // Проверяем, что UUID в параметре и в теле запроса совпадают
      if (uuid !== makeMoveDto.uuid) {
        throw new BadRequestException(
          "UUID в параметре и в теле запроса не совпадают",
        );
      }

      // Получаем текущую игру
      const currentGame = await this.gameManagementService.getGame(uuid);

      // Валидируем игровое поле
      const isValidBoard = this.gameManagementService.validateBoard(
        currentGame,
        makeMoveDto.board,
      );
      if (!isValidBoard) {
        throw new BadRequestException(
          "Некорректное игровое поле: изменены предыдущие ходы",
        );
      }

      // Проверяем, что игра не завершена
      if (currentGame.isGameOver) {
        throw new BadRequestException("Игра уже завершена");
      }

      // Проверяем, что сейчас ход пользователя
      if (currentGame.currentTurn !== PLAYER_X) {
        throw new BadRequestException(
          "Сейчас не ваш ход, дождитесь хода компьютера",
        );
      }

      // Проверяем корректность хода
      const isValidMove = this.gameMapper.validateMoveRequest(
        makeMoveDto.board,
        makeMoveDto.move,
      );
      if (!isValidMove) {
        throw new BadRequestException(
          "Некорректный ход: клетка занята или выходит за пределы",
        );
      }

      // Проверяем, что ход соответствует игроку
      if (
        makeMoveDto.board[makeMoveDto.move.row][makeMoveDto.move.col] !==
        PLAYER_X
      ) {
        throw new BadRequestException(
          "Некорректный ход: значение не соответствует крестику",
        );
      }

      // Обрабатываем ход пользователя и получаем ответ компьютера
      const updatedGame = await this.gameManagementService.processUserMove(
        uuid,
        makeMoveDto.move,
      );

      return this.gameMapper.toResponseDto(updatedGame);
    } catch (error) {
      if (error instanceof BadRequestException) {
        throw error;
      }
      if (error instanceof NotFoundException) {
        throw error;
      }
      if (error instanceof ConflictException) {
        throw error;
      }

      throw new InternalServerErrorException("Ошибка при обработке хода");
    }
  }

  @Post(":uuid/validate")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "Валидация игрового поля" })
  @ApiParam({
    name: "uuid",
    description: "UUID игры",
    example: "123e4567-e89b-12d3-a456-426614174000",
  })
  @ApiResponse({ status: 200, description: "Результат валидации" })
  async validateGameBoard(
    @Param("uuid") uuid: string,
    @Body() validateDto: { board: number[][] },
  ): Promise<{ isValid: boolean; message?: string }> {
    try {
      const game = await this.gameManagementService.getGame(uuid);
      const isValid = this.gameManagementService.validateBoard(
        game,
        validateDto.board,
      );

      return {
        isValid,
        message: isValid
          ? "Игровое поле валидно"
          : "Игровое поле некорректно: обнаружены изменения предыдущих ходов",
      };
    } catch (error) {
      return {
        isValid: false,
        message: error.message || "Ошибка при валидации",
      };
    }
  }
}
