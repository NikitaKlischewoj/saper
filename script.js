let rows = 5;
let cols = 5;
let numMines = 3;
let board = [];
let revealedCells = 0;
let timerInterval = null;
let startTime = null;

function startGame(rowsCount, colsCount, minesCount) {
  rows = rowsCount;
  cols = colsCount;
  numMines = minesCount;
  const boardSize = rows * cols;
  revealedCells = 0;
  board = [];
  
  const boardElement = document.getElementById('board');
  boardElement.innerHTML = '';
  
  // Настройка сетки
  boardElement.style.gridTemplateColumns = `repeat(${cols}, 30px)`;
  
  // Инициализация доски
  for (let i = 0; i < boardSize; i++) {
      const cell = document.createElement('div');
      cell.classList.add('cell');
      cell.dataset.index = i;
      cell.addEventListener('click', revealCell);
      cell.addEventListener('contextmenu', flagCell);
      boardElement.appendChild(cell);
      board.push({ mine: false, revealed: false, flagged: false });
  }
  
  // Размещение мин
  let minesPlaced = 0;
  while (minesPlaced < numMines) {
      const randomIndex = Math.floor(Math.random() * boardSize);
      if (!board[randomIndex].mine) {
          board[randomIndex].mine = true;
          minesPlaced++;
      }
  }
  
  // Сброс таймера и статуса
  document.getElementById('mines-left').textContent = numMines;
  document.getElementById('timer').textContent = '00:00';
  
  if (timerInterval) {
      clearInterval(timerInterval);
      timerInterval = null;
  }
  
  startTime = null;
}

function revealCell(event) {
  const index = event.target.dataset.index;
  
  if (board[index].flagged || board[index].revealed) return;
  
  if (!startTime) {
      startTime = Date.now();
      timerInterval = setInterval(updateTimer, 1000);
  }
  
  board[index].revealed = true;
  event.target.classList.add('revealed');
  
  if (board[index].mine) {
      event.target.classList.add('mine');
      event.target.textContent = '💣';
      endGame(false);
      return;
  }
  
  const adjacentMines = countAdjacentMines(index);
  
  if (adjacentMines > 0) {
      event.target.textContent = adjacentMines;
      
      // Цвета для чисел
      switch(adjacentMines) {
          case 1: event.target.style.color = 'blue'; break;
          case 2: event.target.style.color = 'green'; break;
          case 3: event.target.style.color = 'red'; break;
          case 4: event.target.style.color = 'navy'; break;
          case 5: event.target.style.
color = 'maroon'; break;
          case 6: event.target.style.color = 'turquoise'; break;
          case 7: event.target.style.color = 'black'; break;
          case 8: event.target.style.color = 'gray'; break;
      }
      
  } else {
      revealAdjacentCells(index);
  }
  
  revealedCells++;
  
  if (revealedCells === rows * cols - numMines) {
      endGame(true);
  }
}

function flagCell(event) {
  event.preventDefault();
  
  const index = event.target.dataset.index;
  
  if (board[index].revealed) return;
  
  board[index].flagged = !board[index].flagged;
  
  if (board[index].flagged) {
      event.target.classList.add('flagged');
      event.target.textContent = '🚩';
      updateMinesLeft(-1);
      
      // Проверка на победу при установке флага
      checkWinCondition();
      
  } else {
      event.target.classList.remove('flagged');
      event.target.textContent = '';
      updateMinesLeft(1);
      
      // Проверка на победу при снятии флага
      checkWinCondition();
      
  }
}

function countAdjacentMines(index) {
  const rowSize = cols; // Используем количество столбцов для расчета
  const row = Math.floor(index / rowSize);
  const col = index % rowSize;
  let count = 0;
  
  for (let i = -1; i <= 1; i++) {
      for (let j = -1; j <= 1; j++) {
          if (i === 0 && j === 0) continue;
          
          const newRow = row + i;
          const newCol = col + j;
          
          if (newRow >= 0 && newRow < rows && newCol >= 0 && newCol < cols) {
              const neighborIndex = newRow * rowSize + newCol;
              if (board[neighborIndex].mine) {
                  count++;
              }
          }
      }
  }
  
  return count;
}

function revealAdjacentCells(index) {
   const rowSize = cols; // Используем количество столбцов для расчета
   const row = Math.floor(index / rowSize);
   const col = index % rowSize;
   
   for (let i = -1; i <= 1; i++) {
       for (let j = -1; j <= 1; j++) {
           const newRow = row + i;
           const newCol = col + j;
           
           if (newRow >= 0 && newRow < rows && newCol >= 0 && newCol < cols) {
               const neighborIndex = newRow * rowSize + newCol;
               const neighborCell = document.querySelector(`.cell[data-index="${neighborIndex}"]`);
               
               if (!board[neighborIndex].revealed && !board[neighborIndex].flagged) {
                   revealCell({ target: neighborCell });
               }
           }
       }
   }
}

function updateTimer() {
   const elapsedTime = Math.floor((Date.now() - startTime) / 1000);
   const minutes = String(Math.floor(elapsedTime / 60)).padStart(2, '0');
   const seconds = String(elapsedTime % 60).padStart(2, '0');
   document.getElementById('timer').textContent = `${minutes}:${seconds}`;
}

function updateMinesLeft(change) {
   const minesLeftElement = document.getElementById('mines-left');
   minesLeftElement.textContent = parseInt(minesLeftElement.textContent) + change;
}

function endGame(won) {
   clearInterval(timerInterval);
   
   if (won) {
       alert(`Поздравляем! Вы выиграли!\nВаше время: ${document.getElementById('timer').textContent}`);
   } else {
       revealAllMines();
       alert('Игра окончена! Вы проиграли.');
   }
   
   // Блокировка доски после окончания игры
   document.querySelectorAll('.cell').forEach(cell => cell.removeEventListener('click', revealCell));
   document.querySelectorAll('.cell').forEach(cell => cell.removeEventListener('contextmenu', flagCell));
}

function revealAllMines() {
   board.forEach((cell, index) => {
       if (cell.mine && !cell.flagged) {
           const mineCell = document.querySelector(`.cell[data-index="${index}"]`);
           mineCell.classList.add('mine');
           mineCell.textContent = '💣';
       }
       
       // Показываем неправильно установленные флаги
       if (!cell.mine && cell.flagged) {
           const flaggedCell = document.querySelector(`.cell[data-index="${index}"]`);
           flaggedCell.classList.add('flagged');
           flaggedCell.textContent = '❌';
       }
   });
}
function checkWinCondition() {
   let correctlyFlaggedMines = board.filter(cell => cell.mine && cell.flagged).length;
   
   if (correctlyFlaggedMines === numMines && 
       revealedCells === rows * cols - numMines - 
       board.filter(cell => !cell.mine && cell.flagged).length) {
       endGame(true);
   }
}

// Запуск игры по умолчанию (Новичок)
startGame(5, 5, 3);
