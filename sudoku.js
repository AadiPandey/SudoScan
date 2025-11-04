
function hasDuplicates(unit) {
    const seen = new Set();
    for (const num of unit) {
        if (num === 0) continue;
        if (seen.has(num)) return true;
        seen.add(num);
    }
    return false;
}


function isSafe(grid, row, col, num) {
    for (let c = 0; c < 9; c++) {
        if (grid[row][c] === num) return false;
    }

    for (let r = 0; r < 9; r++) {
        if (grid[r][col] === num) return false;
    }

    const boxRowStart = Math.floor(row / 3) * 3;
    const boxColStart = Math.floor(col / 3) * 3;
    for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 3; c++) {
            if (grid[boxRowStart + r][boxColStart + c] === num) return false;
        }
    }

    return true;
}


function findEmptyCell(grid) {
    for (let r = 0; r < 9; r++) {
        for (let c = 0; c < 9; c++) {
            if (grid[r][c] === 0) {
                return [r, c];
            }
        }
    }
    return null;
}


/**
* Checks if a 9x9 Sudoku grid is valid (no immediate conflicts).
* @param {number[][]} grid - The 9x9 Sudoku matrix.
*/
export function isValidSudoku(grid) {
    for (let r = 0; r < 9; r++) {
        if (hasDuplicates(grid[r])) return false;
    }

    for (let c = 0; c < 9; c++) {
        const col = [];
        for (let r = 0; r < 9; r++) {
            col.push(grid[r][c]);
        }
        if (hasDuplicates(col)) return false;
    }

    for (let boxR = 0; boxR < 3; boxR++) {
        for (let boxC = 0; boxC < 3; boxC++) {
            const box = [];
            for (let r = boxR * 3; r < (boxR + 1) * 3; r++) {
                for (let c = boxC * 3; c < (boxC + 1) * 3; c++) {
                    box.push(grid[r][c]);
                }
            }
            if (hasDuplicates(box)) return false;
        }
    }

    return true;
}


/**
* The main recursive backtracking function to solve the Sudoku.
* Modifies the grid in-place.
* @param {number[][]} grid - The 9x9 Sudoku matrix.
*/
export function solve(grid) {
    const emptyCell = findEmptyCell(grid);

    if (!emptyCell) {
        return true; // All cells filled, puzzle solved
    }

    const [r, c] = emptyCell;

    for (let num = 1; num <= 9; num++) {
        if (isSafe(grid, r, c, num)) {
            grid[r][c] = num;

            if (solve(grid)) {
                return true; 
            }

            grid[r][c] = 0;
        }
    }

    return false;
}
