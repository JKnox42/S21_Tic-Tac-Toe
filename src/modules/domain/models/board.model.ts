export class Board {
  private matrix: number[][];

  constructor(size: number = 3) {
    this.matrix = Array(size)
      .fill(null)
      .map(() => Array(size).fill(0));
  }

  getMatrix(): number[][] {
    return this.matrix;
  }

  setMatrix(matrix: number[][]): void {
    this.matrix = matrix;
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
      row >= 0 && row < 3 && col >= 0 && col < 3 && this.matrix[row][col] === 0
    );
  }

  isFull(): boolean {
    return this.matrix.every((row) => row.every((cell) => cell !== 0));
  }

  getEmptyCells(): { row: number; col: number }[] {
    const empty: { row: number; col: number }[] = [];
    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < 3; j++) {
        if (this.matrix[i][j] === 0) {
          empty.push({ row: i, col: j });
        }
      }
    }
    return empty;
  }
}
