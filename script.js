// Sudoku Puzzle Generator and Solver
class SudokuGame {
    constructor() {
        this.grid = [];
        this.solution = [];
        this.original = [];
        this.difficulty = 'medium';
        this.mistakes = 0;
        this.maxMistakes = 3;
        this.hintsRemaining = 3;
        this.startTime = null;
        this.timerInterval = null;
        this.hintsUsed = 0;
        this.initializeGame();
    }

    // Generate a complete valid Sudoku solution
    generateSolution() {
        this.grid = Array(9).fill(null).map(() => Array(9).fill(0));
        this.fillDiagonal();
        this.solveSudoku(this.grid);
        return this.grid;
    }

    // Fill the diagonal 3x3 boxes (they don't conflict with each other)
    fillDiagonal() {
        for (let box = 0; box < 9; box += 3) {
            const nums = this.getRandomNumbers();
            let idx = 0;
            for (let i = box; i < box + 3; i++) {
                for (let j = box; j < box + 3; j++) {
                    this.grid[i][j] = nums[idx++];
                }
            }
        }
    }

    // Get random numbers 1-9
    getRandomNumbers() {
        const nums = [1, 2, 3, 4, 5, 6, 7, 8, 9];
        return nums.sort(() => Math.random() - 0.5);
    }

    // Solve Sudoku using backtracking
    solveSudoku(board) {
        for (let row = 0; row < 9; row++) {
            for (let col = 0; col < 9; col++) {
                if (board[row][col] === 0) {
                    for (let num = 1; num <= 9; num++) {
                        if (this.isValid(board, row, col, num)) {
                            board[row][col] = num;
                            if (this.solveSudoku(board)) return true;
                            board[row][col] = 0;
                        }
                    }
                    return false;
                }
            }
        }
        return true;
    }

    // Check if a number is valid at a position
    isValid(board, row, col, num) {
        // Check row
        for (let j = 0; j < 9; j++) {
            if (board[row][j] === num) return false;
        }

        // Check column
        for (let i = 0; i < 9; i++) {
            if (board[i][col] === num) return false;
        }

        // Check 3x3 box
        const boxRow = Math.floor(row / 3) * 3;
        const boxCol = Math.floor(col / 3) * 3;
        for (let i = boxRow; i < boxRow + 3; i++) {
            for (let j = boxCol; j < boxCol + 3; j++) {
                if (board[i][j] === num) return false;
            }
        }

        return true;
    }

    // Remove numbers from the solution to create a puzzle
    createPuzzle(numToRemove) {
        const puzzle = this.grid.map(row => [...row]);
        const attempts = numToRemove;

        for (let i = 0; i < attempts; i++) {
            const row = Math.floor(Math.random() * 9);
            const col = Math.floor(Math.random() * 9);

            if (puzzle[row][col] !== 0) {
                const backup = puzzle[row][col];
                puzzle[row][col] = 0;

                // Check if puzzle still has unique solution
                const solutions = this.countSolutions(puzzle, 2);
                if (solutions !== 1) {
                    puzzle[row][col] = backup;
                }
            }
        }

        return puzzle;
    }

    // Count solutions for uniqueness check (limited to 2 for performance)
    countSolutions(board, limit = 2) {
        let count = 0;

        const solve = () => {
            if (count >= limit) return;

            for (let row = 0; row < 9; row++) {
                for (let col = 0; col < 9; col++) {
                    if (board[row][col] === 0) {
                        for (let num = 1; num <= 9; num++) {
                            if (this.isValid(board, row, col, num)) {
                                board[row][col] = num;
                                solve();
                                board[row][col] = 0;
                            }
                        }
                        return;
                    }
                }
            }
            count++;
        };

        solve();
        return count;
    }

    // Initialize new game
    initializeGame() {
        this.grid = this.generateSolution();
        this.solution = this.grid.map(row => [...row]);
        
        // Difficulty levels determine how many cells to remove
        const difficultyMap = {
            easy: 35,
            medium: 45,
            hard: 55
        };

        const puzzle = this.createPuzzle(difficultyMap[this.difficulty]);
        this.grid = puzzle;
        this.original = puzzle.map(row => [...row]);
    }

    // Validate current grid
    validateGrid(userGrid) {
        for (let row = 0; row < 9; row++) {
            for (let col = 0; col < 9; col++) {
                if (userGrid[row][col] !== 0 && userGrid[row][col] !== this.solution[row][col]) {
                    return false;
                }
            }
        }
        return true;
    }

    // Check if a specific cell has a correct value
    isCellCorrect(row, col, value) {
        return value === this.solution[row][col];
    }

    // Get solution grid
    getSolution() {
        return this.solution;
    }
}

// UI Controller
class SudokuUI {
    constructor() {
        this.game = new SudokuGame();
        this.userGrid = Array(9).fill(null).map(() => Array(9).fill(0));
        this.setupEventListeners();
        this.renderGrid();
        this.updateStatus('Ready');
        this.startTimer();
        this.loadThemePreference();
    }

    setupEventListeners() {
        document.getElementById('newGameBtn').addEventListener('click', () => this.newGame());
        document.getElementById('solveBtn').addEventListener('click', () => this.solve());
        document.getElementById('resetBtn').addEventListener('click', () => this.reset());
        document.getElementById('hintBtn').addEventListener('click', () => this.useHint());
        document.getElementById('difficulty').addEventListener('change', (e) => {
            this.game.difficulty = e.target.value;
            this.newGame();
        });
        document.getElementById('themeToggle').addEventListener('click', () => this.toggleTheme());
        document.getElementById('closeVictoryBtn').addEventListener('click', () => this.newGame());
    }

    renderGrid() {
        const gridContainer = document.getElementById('sudokuGrid');
        gridContainer.innerHTML = '';

        for (let row = 0; row < 9; row++) {
            for (let col = 0; col < 9; col++) {
                const cell = document.createElement('div');
                cell.className = 'sudoku-cell';
                
                if (this.game.original[row][col] !== 0) {
                    cell.classList.add('given');
                    const input = document.createElement('input');
                    input.type = 'text';
                    input.value = this.game.original[row][col];
                    input.readOnly = true;
                    cell.appendChild(input);
                } else {
                    const input = document.createElement('input');
                    input.type = 'text';
                    input.maxLength = '1';
                    input.placeholder = '';
                    input.dataset.row = row;
                    input.dataset.col = col;

                    if (this.userGrid[row][col] !== 0) {
                        input.value = this.userGrid[row][col];
                    }

                    input.addEventListener('input', (e) => this.handleInput(e, row, col));
                    input.addEventListener('focus', () => this.highlightCell(row, col));
                    input.addEventListener('blur', () => this.removeHighlight());
                    input.addEventListener('keydown', (e) => this.handleKeydown(e, row, col));

                    cell.appendChild(input);
                }

                gridContainer.appendChild(cell);
            }
        }
        this.validateCells();
    }

    handleInput(event, row, col) {
        const value = event.target.value;

        // Only allow numbers 1-9
        if (value === '') {
            this.userGrid[row][col] = 0;
        } else if (/^[1-9]$/.test(value)) {
            this.userGrid[row][col] = parseInt(value);
            
            // Check if entry is wrong
            if (!this.game.isCellCorrect(row, col, parseInt(value))) {
                this.game.mistakes++;
                this.updateMistakesDisplay();
                
                // Check if game over
                if (this.game.mistakes >= this.game.maxMistakes) {
                    this.gameOver();
                    return;
                }
            }
        } else {
            event.target.value = this.userGrid[row][col] === 0 ? '' : this.userGrid[row][col];
            return;
        }

        this.validateCells();
        this.checkCompletion();
    }

    handleKeydown(event, row, col) {
        const input = event.target;
        
        if (event.key === 'ArrowUp' && row > 0) {
            this.focusCell(row - 1, col);
        } else if (event.key === 'ArrowDown' && row < 8) {
            this.focusCell(row + 1, col);
        } else if (event.key === 'ArrowLeft' && col > 0) {
            this.focusCell(row, col - 1);
        } else if (event.key === 'ArrowRight' && col < 8) {
            this.focusCell(row, col + 1);
        } else if (event.key === 'Backspace') {
            input.value = '';
            this.userGrid[row][col] = 0;
            this.validateCells();
        } else if (event.key === 'Delete') {
            input.value = '';
            this.userGrid[row][col] = 0;
            this.validateCells();
        }
    }

    focusCell(row, col) {
        const input = document.querySelector(`input[data-row="${row}"][data-col="${col}"]`);
        if (input) {
            input.focus();
            input.select();
        }
    }

    highlightCell(row, col) {
        const cells = document.querySelectorAll('.sudoku-cell');
        cells.forEach(cell => cell.classList.remove('selected'));

        // Highlight row, column, and 3x3 box
        for (let i = 0; i < 9; i++) {
            // Row
            cells[row * 9 + i].classList.add('selected');
            // Column
            cells[i * 9 + col].classList.add('selected');
        }

        // 3x3 box
        const boxRow = Math.floor(row / 3) * 3;
        const boxCol = Math.floor(col / 3) * 3;
        for (let i = boxRow; i < boxRow + 3; i++) {
            for (let j = boxCol; j < boxCol + 3; j++) {
                cells[i * 9 + j].classList.add('selected');
            }
        }
    }

    removeHighlight() {
        document.querySelectorAll('.sudoku-cell').forEach(cell => {
            cell.classList.remove('selected');
        });
    }

    validateCells() {
        const cells = document.querySelectorAll('.sudoku-cell');
        cells.forEach((cell, idx) => {
            const row = Math.floor(idx / 9);
            const col = idx % 9;
            const input = cell.querySelector('input');

            cell.classList.remove('wrong', 'solved');

            if (input && input.value && !input.readOnly) {
                const value = parseInt(input.value);
                if (!this.game.isCellCorrect(row, col, value)) {
                    cell.classList.add('wrong');
                }
            }
        });
    }

    checkCompletion() {
        const isComplete = this.userGrid.every(row => row.every(cell => cell !== 0));
        const isCorrect = this.game.validateGrid(this.userGrid);

        if (isComplete && isCorrect) {
            this.showVictoryModal();
            this.markSolved();
            this.stopTimer();
        }
    }

    showVictoryModal() {
        const time = this.getFormattedTime();
        document.getElementById('victoryTime').textContent = time;
        document.getElementById('victoryMistakes').textContent = this.game.mistakes;
        document.getElementById('victoryHints').textContent = this.game.hintsUsed;
        
        const modal = document.getElementById('victoryModal');
        modal.classList.add('show');
        
        this.createConfetti();
        this.updateStatus('🎉 Puzzle Solved!');
    }

    markSolved() {
        document.querySelectorAll('.sudoku-cell:not(.given)').forEach(cell => {
            cell.classList.add('solved');
        });
    }

    solve() {
        const solution = this.game.getSolution();
        this.userGrid = solution.map(row => [...row]);
        
        // Update all input fields
        document.querySelectorAll('input:not([readonly])').forEach((input, idx) => {
            const row = Math.floor(idx / 9);
            const col = idx % 9;
            input.value = solution[row][col];
        });

        this.updateStatus('✓ Puzzle Solved!');
        this.markSolved();
    }

    reset() {
        this.userGrid = Array(9).fill(null).map(() => Array(9).fill(0));
        document.querySelectorAll('input:not([readonly])').forEach(input => {
            input.value = '';
        });
        this.updateStatus('Ready');
        this.validateCells();
    }

    newGame() {
        this.game = new SudokuGame();
        this.userGrid = Array(9).fill(null).map(() => Array(9).fill(0));
        this.renderGrid();
        this.updateStatus('Ready');
        
        // Close victory modal if open
        const modal = document.getElementById('victoryModal');
        modal.classList.remove('show');
        
        // Reset and start timer
        this.stopTimer();
        this.startTimer();
    }

    startTimer() {
        this.game.startTime = Date.now();
        this.timerInterval = setInterval(() => {
            const elapsed = Math.floor((Date.now() - this.game.startTime) / 1000);
            const minutes = Math.floor(elapsed / 60);
            const seconds = elapsed % 60;
            const timeString = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
            document.getElementById('timer').textContent = timeString;
        }, 1000);
    }

    stopTimer() {
        if (this.timerInterval) {
            clearInterval(this.timerInterval);
            this.timerInterval = null;
        }
    }

    getFormattedTime() {
        return document.getElementById('timer').textContent;
    }

    updateMistakesDisplay() {
        const mistakesElement = document.getElementById('mistakes');
        mistakesElement.textContent = `${this.game.mistakes}/${this.game.maxMistakes}`;
        
        if (this.game.mistakes >= this.game.maxMistakes) {
            mistakesElement.classList.add('warning');
        } else if (this.game.mistakes >= 2) {
            mistakesElement.classList.add('warning');
        }
    }

    useHint() {
        if (this.game.hintsRemaining <= 0) {
            alert('No hints remaining!');
            return;
        }

        // Find an empty cell and fill it with correct value
        let found = false;
        for (let row = 0; row < 9 && !found; row++) {
            for (let col = 0; col < 9 && !found; col++) {
                if (this.game.original[row][col] === 0 && this.userGrid[row][col] === 0) {
                    this.userGrid[row][col] = this.game.solution[row][col];
                    
                    const input = document.querySelector(`input[data-row="${row}"][data-col="${col}"]`);
                    if (input) {
                        input.value = this.game.solution[row][col];
                        input.style.fontStyle = 'italic';
                        input.style.opacity = '0.7';
                    }
                    
                    found = true;
                    this.game.hintsRemaining--;
                    this.game.hintsUsed++;
                }
            }
        }

        if (!found) {
            alert('No empty cells to hint!');
            return;
        }

        document.getElementById('hints').textContent = this.game.hintsRemaining;
        this.validateCells();
        this.checkCompletion();
    }

    gameOver() {
        alert('Game Over! You have reached the maximum number of mistakes.');
        this.updateStatus('Game Over - Too many mistakes!');
        document.getElementById('hintBtn').disabled = true;
    }

    toggleTheme() {
        const html = document.documentElement;
        html.classList.toggle('dark-mode');
        localStorage.setItem('theme', html.classList.contains('dark-mode') ? 'dark' : 'light');
        
        const icon = document.querySelector('.theme-icon');
        icon.textContent = html.classList.contains('dark-mode') ? '☀️' : '🌙';
    }

    loadThemePreference() {
        const theme = localStorage.getItem('theme') || 'light';
        const html = document.documentElement;
        
        if (theme === 'dark') {
            html.classList.add('dark-mode');
            document.querySelector('.theme-icon').textContent = '☀️';
        }
    }

    createConfetti() {
        const confettiPieces = 50;
        for (let i = 0; i < confettiPieces; i++) {
            const confetti = document.createElement('div');
            confetti.className = 'confetti';
            confetti.style.left = Math.random() * 100 + '%';
            confetti.style.top = '-10px';
            confetti.textContent = ['🎉', '✨', '⭐', '🌟', '🎊'][Math.floor(Math.random() * 5)];
            confetti.style.fontSize = (Math.random() * 20 + 20) + 'px';
            confetti.style.color = ['#667eea', '#764ba2', '#38ef7d', '#fda085', '#ffd89b'][Math.floor(Math.random() * 5)];
            
            document.body.appendChild(confetti);
            
            setTimeout(() => confetti.remove(), 3000);
        }
    }

    updateStatus(message) {
        document.getElementById('status').textContent = message;
    }
}

// Initialize the game when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new SudokuUI();
});
