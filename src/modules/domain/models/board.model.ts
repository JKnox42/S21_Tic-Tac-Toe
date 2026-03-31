export class Board {
  private matrix: number[][];

  constructor(size: number = 3) {
    this.matrix = Array(size)
      .fill(null)
      .map(() => Array(size).fill(0));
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
      row >= 0 && row < 3 && col >= 0 && col < 3 && this.matrix[row][col] == 0
    );
  }

  isFull(): boolean {
    return this.matrix.every((row) => row.every((cell) => cell != 0));
  }

  getEmptyCells(): { row: number; col: number }[] {
    const empty: { row: number; col: number }[] = [];
    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < 3; j++) {
        if (this.matrix[i][j] == 0) {
          empty.push({ row: i, col: j });
        }
      }
    }
    return empty;
  }

  checkWinner(): number | null {
    // Проверка строк
    for (let i = 0; i < 3; i++) {
      const rowWinner = this.checkLine(this.matrix[i]);
      if (rowWinner != null) return rowWinner;
    }

    // Проверка столбцов
    for (let j = 0; j < 3; j++) {
      const column = this.matrix.map((row) => row[j]);
      const colWinner = this.checkLine(column);
      if (colWinner != null) return colWinner;
    }

    // Проверка главной диагонали
    const mainDiagonal = this.matrix.map((row, i) => row[i]);
    const mainWinner = this.checkLine(mainDiagonal);
    if (mainWinner != null) return mainWinner;

    // Проверка побочной диагонали
    const secondaryDiagonal = this.matrix.map((row, i) => row[2 - i]);
    const secondaryWinner = this.checkLine(secondaryDiagonal);
    if (secondaryWinner != null) return secondaryWinner;

    return null;
  }

  private checkLine(line: number[]): number | null {
    const first = line[0];
    if (first != 0 && line.every((cell) => cell == first)) {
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
