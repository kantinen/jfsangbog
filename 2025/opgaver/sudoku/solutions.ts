import fs from "fs";

type Board = number[][];

const puzzle: Board = JSON.parse(fs.readFileSync("./sudoku4.json", "utf-8"));

// ------------ Utilities ------------

// print board in a human-friendly way
function printBoard(b: Board): void {
  for (let r = 0; r < 9; r++) {
    const row = b[r].map(n => (n === 0 ? "." : String(n))).join(" ");
    console.log(row);
  }
}

// deep-copy board
function cloneBoard(b: Board): Board {
  return b.map(row => row.slice());
}

function boxIndex(row: number, col: number): number {
  return Math.floor(row / 3) * 3 + Math.floor(col / 3);
}

// Validate basic board shape and values (0..9)
function validateBoardShape(b: Board): void {
  if (!Array.isArray(b) || b.length !== 9) throw new Error("Board must be 9x9");
  for (const row of b) {
    if (!Array.isArray(row) || row.length !== 9) throw new Error("Board must be 9x9");
    for (const v of row) {
      if (!Number.isInteger(v) || v < 0 || v > 9) throw new Error("Board values must be integers 0..9");
    }
  }
}

// ------------ Solver (bitmask + MRV) ------------

/*
Bitmask convention:
- Bits 1..9 correspond to numbers 1..9 (we ignore bit 0).
- If bit k is set, that number is already present in that row/col/box.
- Full set mask for allowed numbers is bits 1..9 => 0b1111111110 (decimal 1022)
*/

const FULL_MASK = 0b1111111110; // bits 1..9 set (LSB is bit0 unused)

/**
 * Solve the Sudoku, collecting all solutions.
 *
 * @param initialBoard board with 0 for empties
 * @returns array of solved boards (may be empty if no solution)
 */
function solveAll(initialBoard: Board): Board[] {
  validateBoardShape(initialBoard);

  // Masks for rows, cols, boxes: which numbers are already used
  const rowMask = new Array<number>(9).fill(0);
  const colMask = new Array<number>(9).fill(0);
  const boxMask = new Array<number>(9).fill(0);

  // initial fill and validation
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      const v = initialBoard[r][c];
      if (v === 0) continue;
      const bit = 1 << v;
      if ((rowMask[r] & bit) || (colMask[c] & bit) || (boxMask[boxIndex(r,c)] & bit)) {
        // duplicate in same row/col/box => invalid puzzle
        return [];
      }
      rowMask[r] |= bit;
      colMask[c] |= bit;
      boxMask[boxIndex(r,c)] |= bit;
    }
  }

  // list of empty cells (we'll refer to them by coordinates)
  const empties: { r: number; c: number }[] = [];
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      if (initialBoard[r][c] === 0) empties.push({ r, c });
    }
  }

  const solutions: Board[] = [];
  const board = cloneBoard(initialBoard);

  // Backtracking recursion with MRV (choose empty with fewest candidates)
  function backtrack(): void {
    if (empties.length === 0) {
      // no empties - solved
      solutions.push(cloneBoard(board));
      return;
    }

    // Choose the empty cell with minimum remaining candidates
    let bestIndex = -1;
    let bestCount = 10; // >9 impossible
    let bestMask = 0;

    for (let i = 0; i < empties.length; i++) {
      const { r, c } = empties[i];
      const maskUsed = rowMask[r] | colMask[c] | boxMask[boxIndex(r, c)];
      // available bits are those not used among 1..9
      const availMask = (~maskUsed) & FULL_MASK;
      const count = bitCount(availMask);
      if (count === 0) {
        // dead end: some empty has no legal value
        return;
      }
      if (count < bestCount) {
        bestCount = count;
        bestIndex = i;
        bestMask = availMask;
        if (count === 1) break; // can't get better than 1
      }
    }

    // Take out the chosen empty cell (swap-pop)
    const chosen = empties.splice(bestIndex, 1)[0];
    const r = chosen.r, c = chosen.c;
    const bIdx = boxIndex(r, c);

    // Try each candidate value (iterate bits in bestMask)
    for (let val = 1; val <= 9; val++) {
      const bit = 1 << val;
      if ((bestMask & bit) === 0) continue;
      // place val
      board[r][c] = val;
      rowMask[r] |= bit;
      colMask[c] |= bit;
      boxMask[bIdx] |= bit;

      backtrack();

      // undo
      board[r][c] = 0;
      rowMask[r] &= ~bit;
      colMask[c] &= ~bit;
      boxMask[bIdx] &= ~bit;
    }

    // restore the empty cell back to the list (push back)
    empties.splice(bestIndex, 0, chosen);
  }

  backtrack();
  return solutions;
}

// helper: count number of 1-bits in a number (only low bits used)
function bitCount(x: number): number {
  // Kernighan's method
  let count = 0;
  let v = x >>> 0;
  while (v) {
    v &= v - 1;
    count++;
  }
  return count;
}

// ------------ Execute on the provided puzzle ------------

const all = solveAll(puzzle);

fs.writeFileSync("./sudoku4-solutions.json", JSON.stringify(all));


