import { isValidSudoku, solve } from './sudoku.js';

const videoFeed = document.getElementById('videoFeed');
const scanButton = document.getElementById('scanButton');
const solveButton = document.getElementById('solveButton');
const clearButton = document.getElementById('clearButton');
const toggleCameraButton = document.getElementById('toggleCameraButton');
const captureCanvas = document.getElementById('captureCanvas');
const sudokuGridDiv = document.getElementById('sudokuGrid');
const messageEl = document.getElementById('message');

let gridInputs = [];
let currentStream = null;

function createGridUI() {
    sudokuGridDiv.innerHTML = '';
    gridInputs = [];
    for (let i = 0; i < 81; i++) {
        const cell = document.createElement('input');
        cell.type = 'number';
        cell.className = 'sudoku-cell';
        cell.min = '1';
        cell.max = '9';
        cell.setAttribute('data-index', i);

        cell.addEventListener('input', (e) => {
            if (e.target.value.length > 1) {
                e.target.value = e.target.value.slice(0, 1);
            }
            if (!/[1-9]/.test(e.target.value)) {
                e.target.value = '';
            }
        });

        sudokuGridDiv.appendChild(cell);
        gridInputs.push(cell);
    }
}

function setSolveButtonDisabled(disabled) {
    solveButton.disabled = disabled;
    if (disabled) {
        solveButton.classList.add('opacity-50', 'cursor-not-allowed');
        solveButton.classList.remove('hover:bg-green-700', 'active:bg-green-800');
    } else {
        solveButton.classList.remove('opacity-50', 'cursor-not-allowed');
        solveButton.classList.add('hover:bg-green-700', 'active:bg-green-800');
    }
}

async function startCamera() {
    if (currentStream) return;

    try {
        const stream = await navigator.mediaDevices.getUserMedia({
            video: {
                facingMode: 'environment',
                width: { ideal: 1280 },
                height: { ideal: 720 }
            }
        });
        videoFeed.srcObject = stream;
        currentStream = stream;

        if (toggleCameraButton) {
            toggleCameraButton.textContent = "Stop Camera";
            toggleCameraButton.classList.replace('bg-blue-600', 'bg-red-600');
            toggleCameraButton.classList.replace('hover:bg-blue-700', 'hover:bg-red-700');
        }

    } catch (err) {
        console.error("Error accessing camera:", err);
        messageEl.textContent = "Could not access camera.";

        try {
            const stream = await navigator.mediaDevices.getUserMedia({ video: true });
            videoFeed.srcObject = stream;
            currentStream = stream;
        } catch (fallbackErr) {
            console.error("Fallback camera error:", fallbackErr);
            messageEl.textContent = "No camera found.";
        }
    }
}

function stopCamera() {
    if (currentStream) {
        currentStream.getTracks().forEach(track => track.stop());
        currentStream = null;
        videoFeed.srcObject = null;
        messageEl.textContent = "Camera off.";

        if (toggleCameraButton) {
            toggleCameraButton.textContent = "Start Camera";
            toggleCameraButton.classList.replace('bg-red-600', 'bg-blue-600');
            toggleCameraButton.classList.replace('hover:bg-red-700', 'hover:bg-blue-700');
        }
    }
}

function getGridFromUI() {
    const grid = [];
    for (let r = 0; r < 9; r++) {
        const row = [];
        for (let c = 0; c < 9; c++) {
            const value = gridInputs[r * 9 + c].value;
            row.push(value ? parseInt(value) : 0);
        }
        grid.push(row);
    }
    return grid;
}

/**
* Populates the 81 inputs from a 9x9 matrix.
* @param {number[][]} grid - The 9x9 Sudoku matrix.
* @param {number[][]} [originalGrid] - Optional original grid to highlight solved cells.
*/
function populateGridFromMatrix(grid, originalGrid = null) {
    for (let r = 0; r < 9; r++) {
        for (let c = 0; c < 9; c++) {
            const cell = gridInputs[r * 9 + c];
            const value = grid[r][c];

            if (value !== 0) {
                cell.value = value;
                cell.disabled = true;
                cell.classList.remove('solved');

                if (originalGrid && originalGrid[r][c] === 0) {
                    cell.classList.add('solved');
                } else {
                    cell.classList.remove('solved');
                }
            } else {
                cell.value = '';
                cell.disabled = false;
                cell.classList.remove('solved');
            }
        }
    }
}

scanButton.addEventListener('click', () => {
    if (!currentStream) {
        messageEl.textContent = "Please start the camera first.";
        return;
    }

    const context = captureCanvas.getContext('2d');
    captureCanvas.width = videoFeed.videoWidth;
    captureCanvas.height = videoFeed.videoHeight;

    context.drawImage(videoFeed, 0, 0, captureCanvas.width, captureCanvas.height);

    const imageData = context.getImageData(0, 0, captureCanvas.width, captureCanvas.height);

    console.log("Image data captured!", imageData);
    messageEl.textContent = "Scan complete (demo).";

    const dummyPuzzle = [
        [5, 3, 0, 0, 7, 0, 0, 0, 0],
        [6, 0, 0, 1, 9, 5, 0, 0, 0],
        [0, 9, 8, 0, 0, 0, 0, 6, 0],
        [8, 0, 0, 0, 6, 0, 0, 0, 3],
        [4, 0, 0, 8, 0, 3, 0, 0, 1],
        [7, 0, 0, 0, 2, 0, 0, 0, 6],
        [0, 6, 0, 0, 0, 0, 2, 8, 0],
        [0, 0, 0, 4, 1, 9, 0, 0, 5],
        [0, 0, 0, 0, 8, 0, 0, 7, 9]
    ];

    populateGridFromMatrix(dummyPuzzle);

    if (isValidSudoku(dummyPuzzle)) {
        messageEl.textContent = "Scanned puzzle is valid!";
        messageEl.className = "text-center font-medium text-lg mb-4 h-6 text-green-600";
    } else {
        messageEl.textContent = "Scanned puzzle is invalid!";
        messageEl.className = "text-center font-medium text-lg mb-4 h-6 text-red-600";
    }

    setSolveButtonDisabled(false);
});


solveButton.addEventListener('click', () => {
    const grid = getGridFromUI();

    if (!isValidSudoku(grid)) {
        messageEl.textContent = "Current grid is invalid!";
        messageEl.className = "text-center font-medium text-lg mb-4 h-6 text-red-600";
        return;
    }

    messageEl.textContent = "Solving...";
    messageEl.className = "text-center font-medium text-lg mb-4 h-6 text-blue-600";

    setTimeout(() => {
        const gridCopy = grid.map(row => [...row]);

        if (solve(gridCopy)) {
            populateGridFromMatrix(gridCopy, getGridFromUI());
            messageEl.textContent = "Solved!";
            messageEl.className = "text-center font-medium text-lg mb-4 h-6 text-green-600";
        } else {
            messageEl.textContent = "This puzzle has no solution.";
            messageEl.className = "text-center font-medium text-lg mb-4 h-6 text-red-600";
        }
    }, 50);
});

clearButton.addEventListener('click', () => {
    createGridUI();
    messageEl.textContent = "Grid cleared.";
    messageEl.className = "text-center font-medium text-lg mb-4 h-6 text-gray-700";
    setSolveButtonDisabled(true);
});


if (toggleCameraButton) {
    toggleCameraButton.addEventListener('click', () => {
        if (currentStream) {
            stopCamera();
        } else {
            startCamera();
        }
    });
}


createGridUI();
startCamera();
setSolveButtonDisabled(true);

