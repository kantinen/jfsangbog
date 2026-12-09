BASENAME  = sanghaefte
BOOKNAME  = booklet
FILENAME  = sanghaefte18
OUTDIR    = $(CURDIR)/output
OUTFILE   = $(OUTDIR)/$(FILENAME).pdf



default: booklet.pdf

clean:
	rm -r $(OUTDIR)

%.pdf: %.tex
	pdflatex -output-directory=output -file-line-error $(subst .pdf,.tex,$@)

booklet.pdf: booklet.tex sanghaefte.pdf


sanghaefte.pdf: forside.tex
