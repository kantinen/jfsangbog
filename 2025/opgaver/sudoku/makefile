

sudoku4.pdf:

sudoku4.tex: sudoku4.json ./tex.ts
	node ./tex.ts

sudoku4.json: ./sudoku4.ts
	node ./sudoku4.ts



solutions.tex: sudoku4-solutions.json ./tex-solutions.ts
	node ./tex-solutions.ts

sudoku4-solutions.json: sudoku4.json ./solutions.ts
	node ./solutions.ts

%.pdf: %.tex
	pdflatex -file-line-error $(subst .pdf,.tex,$@)