import { BOARD_SIZE, EMPTY_CELL } from "../../../common/constants";

export class Board {
  private matrix: number[][];

  constructor(size: number = BOARD_SIZE) {
    this.matrix = Array(size)
      .fill(null)
      .map(() => Array(size).fill(EMPTY_CELL));
  }

  getMatrix(): number[][] {
    return this.matrix.map((row) => [...row]); // Возвращаем копию
  }

  setMatrix(matrix: number[][]): void {
    this.matrix = matrix.map((row) => [...row]); // Сохраняем копию
  }

  makeMove(row: number, col: number, player: number): boolean {
    if (this.isValidMove(row, col)) {
      this.matrix[row][col] = player;
      return true;
    }
    return false;
  }

  isValidMove(row: number, col: number): boolean {
    return (
      row >= 0 &&
      row < BOARD_SIZE &&
      col >= 0 &&
      col < BOARD_SIZE &&
      this.matrix[row][col] === EMPTY_CELL
    );
  }

  isFull(): boolean {
    return this.matrix.every((row) => row.every((cell) => cell !== EMPTY_CELL));
  }

  getEmptyCells(): { row: number; col: number }[] {
    const empty: { row: number; col: number }[] = [];
    for (let i = 0; i < BOARD_SIZE; i++) {
      for (let j = 0; j < BOARD_SIZE; j++) {
        if (this.matrix[i][j] === EMPTY_CELL) {
          empty.push({ row: i, col: j });
        }
      }
    }
    return empty;
  }

  checkWinner(): number | null {
    // Проверка строк
    for (let i = 0; i < BOARD_SIZE; i++) {
      const rowWinner = this.checkLine(this.matrix[i]);
      if (rowWinner !== null) return rowWinner;
    }

    // Проверка столбцов
    for (let j = 0; j < BOARD_SIZE; j++) {
      const column = this.matrix.map((row) => row[j]);
      const colWinner = this.checkLine(column);
      if (colWinner !== null) return colWinner;
    }

    // Проверка главной диагонали
    const mainDiagonal = this.matrix.map((row, i) => row[i]);
    const mainWinner = this.checkLine(mainDiagonal);
    if (mainWinner !== null) return mainWinner;

    // Проверка побочной диагонали
    const secondaryDiagonal = this.matrix.map(
      (row, i) => row[BOARD_SIZE - 1 - i],
    );
    const secondaryWinner = this.checkLine(secondaryDiagonal);
    if (secondaryWinner !== null) return secondaryWinner;

    return null;
  }

  private checkLine(line: number[]): number | null {
    const first = line[0];
    if (first !== EMPTY_CELL && line.every((cell) => cell === first)) {
      return first;
    }
    return null;
  }

  clone(): Board {
    const newBoard = new Board();
    newBoard.setMatrix(this.matrix);
    return newBoard;
  }
}
