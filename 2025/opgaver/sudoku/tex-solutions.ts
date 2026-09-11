import fs from "fs";

type Board = number[][];

const puzzle: Board[] = JSON.parse(fs.readFileSync("./sudoku4-solutions.json", "utf-8"));

const scale = "0.6";

const file = `
\\documentclass[]{article}
\\usepackage{tikz}
\\usepackage{amsmath}
\\begin{document}
${gridcommand()}

${grid(puzzle[0], scale)}
\\bigskip
${grid(puzzle[1], scale)}

${grid(puzzle[2], scale)}
\\bigskip
${grid(puzzle[3], scale)}
\\end{document}
`



console.log(file);
fs.writeFileSync("./solutions.tex", file);


function grid(puzzle: Board, scale : string): string {
    return `
\\begin{tikzpicture}[scale=${scale}]
\\drawsudokugrid

% Fill in numbers
${puzzle.map((row, r) =>
    row.map((v, c) => v !== 0 ? cellcommand(r, c, v) : "").join("\n")
).join("\n")}
\\end{tikzpicture}
`.trim()
}

function cellcommand(r: number, c: number, v: number): string {
    const x = c + 0.5;
    const y = 8.5 - r;
    return `\\node at (${x},${y}) {${v}};`
}

function gridcommand(): string {
    return `
\\newcommand{\\drawsudokugrid}{

% thin lines
\\foreach \\i in {1,...,8} {
\\draw[line width=0.6pt] (\\i,0) -- (\\i,9);
\\draw[line width=0.6pt] (0,\\i) -- (9,\\i);
}
% thick 3x3 block lines
\\draw[line width=1.5pt] (0,0) rectangle (9,9);
\\foreach \\i in {3,6} {
\\draw[line width=1.5pt] (\\i,0) -- (\\i,9);
\\draw[line width=1.5pt] (0,\\i) -- (9,\\i);
}
}
`}

