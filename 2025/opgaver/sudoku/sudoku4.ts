

import fs from "fs";

type Board = number[][];

const SIZE = 9;
const SUB = 3;

function emptyBoard(): Board {
    return Array.from({ length: SIZE }, () => Array(SIZE).fill(0));
}

function shuffle<T>(arr: T[]): T[] {
    for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
}

function isSafe(board: Board, r: number, c: number, num: number): boolean {
    for (let k = 0; k < SIZE; k++)
        if (board[r][k] === num || board[k][c] === num) return false;

    const br = Math.floor(r / SUB) * SUB;
    const bc = Math.floor(c / SUB) * SUB;

    for (let i = 0; i < SUB; i++)
        for (let j = 0; j < SUB; j++)
            if (board[br + i][bc + j] === num) return false;

    return true;
}

// ----------- GENERATE COMPLETE BOARD -----------------

function fill(board: Board): boolean {
    for (let r = 0; r < SIZE; r++) {
        for (let c = 0; c < SIZE; c++) {
            if (board[r][c] === 0) {
                const nums = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]);
                for (const n of nums) {
                    if (isSafe(board, r, c, n)) {
                        board[r][c] = n;
                        if (fill(board)) return true;
                        board[r][c] = 0;
                    }
                }
                return false;
            }
        }
    }
    return true;
}

// ----------- COUNT SOLUTIONS (stops after >4) -----------

function countSolutions(board: Board, limit: number = 4): number {
    let count = 0;

    function solve() {
        if (count > limit) return; // prune early

        for (let r = 0; r < SIZE; r++) {
            for (let c = 0; c < SIZE; c++) {
                if (board[r][c] === 0) {
                    for (let n = 1; n <= 9; n++) {
                        if (isSafe(board, r, c, n)) {
                            board[r][c] = n;
                            solve();
                            board[r][c] = 0;
                        }
                    }
                    return;
                }
            }
        }

        count++;
    }

    solve();
    return count;
}

// ----------- REMOVE CELLS UNTIL PUZZLE HAS 4 SOLUTIONS ---

function generatePuzzleWithExactly4Solutions(): { puzzle: Board; solved: Board } {
    console.log("Generating solved board...");
    const solved = emptyBoard();
    fill(solved);

    while (true) {
        console.log("Trying new puzzle...");

        const puzzle = solved.map(r => [...r]);
        const cells = shuffle(
            Array.from({ length: 81 }, (_, i) => [Math.floor(i / 9), i % 9] as [number, number])
        );

        // Remove 40–60 cells randomly to create a puzzle
        const removeCount = 40 + Math.floor(Math.random() * 20);

        for (let i = 0; i < removeCount; i++) {
            const [r, c] = cells[i];
            puzzle[r][c] = 0;
        }

        const solCount = countSolutions(puzzle, 4);
        console.log("Solution count =", solCount);

        if (solCount === 4) {
            console.log("Found puzzle with EXACTLY 4 solutions!");
            return { puzzle, solved };
        }
    }
}

function printBoard(board: Board): string {
    return board
        .map((row, ri) =>
            row
                .map(v => (v === 0 ? "." : v.toString()))
                .join(" ")
            + (ri % 3 === 2 && ri < 8 ? "\n------+-------+------" : "")
        )
        .join("\n");
}

// ---------------- MAIN ------------------


const { puzzle, solved } = generatePuzzleWithExactly4Solutions();

fs.writeFileSync("sudoku4.json", JSON.stringify(puzzle));

