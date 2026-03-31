let currentGameId = null;
let currentBoard = null;
let isPlayerTurn = true;
let isLoading = false;

const API_URL = "http://localhost:3000/api";

function updateBoard(board) {
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3; j++) {
      const cell = document.getElementById(`cell-${i}-${j}`);
      const value = board[i][j];

      if (value == 1) {
        cell.textContent = "❌";
        cell.className = "cell x";
      } else if (value == 2) {
        cell.textContent = "⭕";
        cell.className = "cell o";
      } else {
        cell.textContent = "";
        cell.className = "cell";
      }

      if (
        !isPlayerTurn ||
        isLoading ||
        currentGameId == null ||
        board[i][j] != 0
      ) {
        cell.classList.add("disabled");
      } else {
        cell.classList.remove("disabled");
      }
    }
  }
}

function updateStatus(game) {
  const statusElement = document.getElementById("status");

  if (game.isGameOver) {
    if (game.winner == 1) {
      statusElement.innerHTML = "Победа!";
      statusElement.style.color = "#28a745";
      highlightWinner(game.board);
    } else if (game.winner == 2) {
      statusElement.innerHTML = "Поражение";
      statusElement.style.color = "#dc3545";
    } else {
      statusElement.innerHTML = "Ничья";
      statusElement.style.color = "#ffc107";
    }
    isPlayerTurn = false;
  } else {
    if (game.currentTurn == 1) {
      statusElement.innerHTML = "Ваш ход";
      statusElement.style.color = "#667eea";
      isPlayerTurn = true;
    } else {
      isPlayerTurn = false;
    }
  }

  document.getElementById("gameId").textContent = game.uuid;
  updateBoard(game.board);
}

function highlightWinner(board) {
  const lines = [
    [
      [0, 0],
      [0, 1],
      [0, 2],
    ],
    [
      [1, 0],
      [1, 1],
      [1, 2],
    ],
    [
      [2, 0],
      [2, 1],
      [2, 2],
    ],
    [
      [0, 0],
      [1, 0],
      [2, 0],
    ],
    [
      [0, 1],
      [1, 1],
      [2, 1],
    ],
    [
      [0, 2],
      [1, 2],
      [2, 2],
    ],
    [
      [0, 0],
      [1, 1],
      [2, 2],
    ],
    [
      [0, 2],
      [1, 1],
      [2, 0],
    ],
  ];

  for (const line of lines) {
    const [a, b, c] = line;
    const valueA = board[a[0]][a[1]];
    const valueB = board[b[0]][b[1]];
    const valueC = board[c[0]][c[1]];

    if (valueA != 0 && valueA == valueB && valueB == valueC) {
      for (const [row, col] of line) {
        const cell = document.getElementById(`cell-${row}-${col}`);
        cell.style.animation = "win 0.5s ease-in-out 3";
      }
      break;
    }
  }
}

async function newGame() {
  if (isLoading) return;

  isLoading = true;

  try {
    const response = await fetch(`${API_URL}/game`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
    });

    if (!response.ok) throw new Error("Ошибка создания игры");

    const game = await response.json();

    currentGameId = game.uuid;
    currentBoard = game.board;

    isPlayerTurn = true;
    isLoading = false;

    updateStatus(game);
    updateBoard(currentBoard);
  } catch (error) {
    console.error("Ошибка:", error);
    alert("Не удалось создать игру. Проверьте соединение с сервером.");
    isLoading = false;
  }
}

async function makeMove(row, col) {
  if (!isPlayerTurn || isLoading || currentGameId == null) return;

  const cell = document.getElementById(`cell-${row}-${col}`);

  if (currentBoard[row][col] != 0) return;

  isLoading = true;

  updateBoard(currentBoard);

  const newBoard = currentBoard.map((r) => [...r]);
  newBoard[row][col] = 1;

  const requestBody = {
    uuid: currentGameId,
    board: newBoard,
    move: { row: row, col: col },
  };

  try {
    const response = await fetch(`${API_URL}/game/${currentGameId}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(requestBody),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || "Ошибка выполнения хода");
    }

    const game = await response.json();

    currentBoard = game.board;

    updateStatus(game);
    updateBoard(currentBoard);

    isLoading = false;

    if (!game.isGameOver && game.currentTurn == 1) {
      updateBoard(currentBoard);
    }
  } catch (error) {
    console.error("Ошибка:", error);
    alert(error.message || "Ошибка при выполнении хода");
    isLoading = false;

    if (currentBoard) updateBoard(currentBoard);
  }
}

const boardElement = document.getElementById("board");
boardElement.innerHTML = "";

for (let i = 0; i < 3; i++) {
  for (let j = 0; j < 3; j++) {
    const cell = document.createElement("div");
    cell.className = "cell";
    cell.id = `cell-${i}-${j}`;
    cell.dataset.row = i;
    cell.dataset.col = j;
    cell.onclick = () => makeMove(i, j);
    boardElement.appendChild(cell);
  }
}

newGame();

const urlParams = new URLSearchParams(window.location.search);
const gameIdParam = urlParams.get("game");
if (gameIdParam) loadGame(gameIdParam);
