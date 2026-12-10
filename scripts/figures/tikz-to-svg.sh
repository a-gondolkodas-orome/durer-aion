#!/bin/sh
# tikz-to-svg [FILE.tex]: writes FILE.svg, or reads stdin and writes
# figure.svg; a second tikzpicture gives FILE-2.svg, and so on. They go to
# $OUTPUT, the current directory unless set.
#
# A file with its own \documentclass is compiled as it is. Anything else, such
# as a competition source's figure or problem file, is put in a document whose
# preview package keeps only the tikzpictures, a page each. A figure needing
# more macros than the ones below is given as a whole document.
#
# pdftocairo rather than dvisvgm: dvisvgm drops the `fill opacity` GeoGebra's
# TikZ export uses. Text becomes paths, so an <img> needs no fonts.
set -eu

work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
if [ "$#" -eq 0 ]; then
  out=figure
  cat > "$work/input.tex"
else
  out=$(basename "$1" .tex)
  cp "$1" "$work/input.tex"
fi

if grep -q '\\documentclass' "$work/input.tex"; then
  mv "$work/input.tex" "$work/figure.tex"
else
  cat > "$work/figure.tex" <<'EOF'
\documentclass{article}
\usepackage[utf8]{inputenc}
\usepackage[T1]{fontenc}
\usepackage{amsmath,amssymb,lmodern,tikz,bbding,tikzsymbols}
\usetikzlibrary{arrows,arrows.meta,calc,patterns}
\usepackage[active,tightpage]{preview}
\PreviewEnvironment{tikzpicture}
\setlength\PreviewBorder{2pt}
\newcommand{\szog}[1]{#1 \sphericalangle}
\begin{document}
\input{input}
\end{document}
EOF
fi

if ! (cd "$work" && pdflatex -interaction=nonstopmode -halt-on-error figure.tex > /dev/null); then
  grep -m1 -A3 '^!' "$work/figure.log" >&2
  exit 1
fi
out="${OUTPUT:-.}/$out"
pages=$(pdfinfo "$work/figure.pdf" 2> /dev/null | sed -n 's/^Pages: *//p')
if [ -z "$pages" ]; then
  echo "no tikzpicture in it" >&2
  exit 1
fi
for n in $(seq "$pages"); do
  svg="$out.svg"
  [ "$n" = 1 ] || svg="$out-$n.svg"
  pdftocairo -svg -f "$n" -l "$n" "$work/figure.pdf" "$svg"
  basename "$svg"
done
