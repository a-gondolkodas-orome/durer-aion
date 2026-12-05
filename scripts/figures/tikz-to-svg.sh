#!/bin/sh
# tikz-to-svg FILE.tex...: writes FILE.svg beside each FILE.tex, from the TikZ
# picture in it (FILE-2.svg and on for a second picture and more). For FILE,
# - reads the TikZ from stdin, pasted say, and writes figure.svg (figure-2.svg
# and on) in the current directory; drawing commands with no tikzpicture
# around them are put in one.
#
# A file with its own \documentclass is compiled as it is. Any other file is
# read the way the competition's sources write figures: its tikzpicture
# environments, with the \definecolor lines before them, are cut out and each
# is compiled alone in a standalone document. The text around them, comments
# included, is dropped. A preamble.tex beside the file is read into that
# document, for macros or TikZ libraries a figure needs beyond the ones below.
#
# The PDF becomes SVG through pdftocairo, not dvisvgm: dvisvgm drops
# `fill opacity`, which GeoGebra's TikZ export uses throughout, and needs a
# Ghostscript older than 10.01 or mutool besides. Text ends up as paths, so
# the SVG shows the same in an <img> anywhere, with no fonts to load.
set -eu

if [ "$#" -eq 0 ]; then
  echo "usage: tikz-to-svg FILE.tex... (- for stdin)" >&2
  exit 2
fi

work=$(mktemp -d)
pasted=$(mktemp -d)
trap 'rm -rf "$work" "$pasted"' EXIT
status=0

for input in "$@"; do
  if [ "$input" = - ]; then
    cat > "$pasted/figure.tex"
    if ! grep -q '[^[:space:]]' "$pasted/figure.tex"; then
      echo "-: nothing on stdin" >&2
      status=1
      continue
    fi
    if ! grep -q '\\documentclass\|\\begin{tikzpicture}' "$pasted/figure.tex"; then
      { printf '%s\n' '\begin{tikzpicture}'; cat "$pasted/figure.tex"; printf '%s\n' '\end{tikzpicture}'; } > "$pasted/wrapped.tex"
      mv "$pasted/wrapped.tex" "$pasted/figure.tex"
    fi
    input="$pasted/figure.tex"
    dir=.
  elif [ ! -f "$input" ]; then
    echo "$input: no such file" >&2
    status=1
    continue
  else
    dir=$(dirname "$input")
  fi
  base=$(basename "$input" .tex)
  rm -rf "${work:?}"/*

  if grep -q '\\documentclass' "$input"; then
    cp "$input" "$work/figure-1.tex"
  else
    preamble=""
    if [ -f "$dir/preamble.tex" ]; then preamble=$(cat "$dir/preamble.tex"); fi
    # Comments go first: the sources comment out whole pictures, and a % in
    # the middle of a line would hide the end of an environment.
    WORK="$work" perl -0777 -ne '
      s/(?<!\\)%[^\n]*//g;
      my $n = 0;
      while (/((?:\\definecolor\{[^\n]*\n\s*)*\\begin\{tikzpicture\}.*?\\end\{tikzpicture\})/sg) {
        $n++;
        open(my $out, ">", "$ENV{WORK}/picture-$n.tex") or die;
        print $out $1;
      }
    ' "$input"
    for picture in "$work"/picture-*.tex; do
      [ -f "$picture" ] || break
      n=${picture##*/picture-}
      n=${n%.tex}
      cat > "$work/figure-$n.tex" <<EOF
\\documentclass[tikz,border=2pt]{standalone}
\\usepackage[utf8]{inputenc}
\\usepackage[T1]{fontenc}
\\usepackage{amsmath,amssymb,lmodern}
\\usetikzlibrary{arrows,arrows.meta,calc,patterns,positioning,decorations.pathreplacing}
% Shorthands from the competition sources' preambles.
\\newcommand{\\szog}[1]{#1 \\sphericalangle}
\\newcommand*\\rfrac[2]{{}^{#1}\\!/_{#2}}
$preamble
\\begin{document}
\\input{picture-$n}
\\end{document}
EOF
    done
  fi

  found=0
  for tex in "$work"/figure-*.tex; do
    [ -f "$tex" ] || break
    found=1
    n=${tex##*/figure-}
    n=${n%.tex}
    svg="$dir/$base.svg"
    [ "$n" = 1 ] || svg="$dir/$base-$n.svg"
    if ! (cd "$work" && pdflatex -interaction=nonstopmode -halt-on-error "figure-$n.tex" > "figure-$n.out" 2>&1); then
      echo "$input: LaTeX failed; its first error:" >&2
      grep -m1 -A3 '^!' "$work/figure-$n.out" >&2 || tail -5 "$work/figure-$n.out" >&2
      status=1
      continue
    fi
    pdftocairo -svg "$work/figure-$n.pdf" "$svg"
    echo "$svg"
  done
  if [ "$found" = 0 ]; then
    echo "$input: no tikzpicture in it (a figure the source includes as an image is one already: use that file)" >&2
    status=1
  fi
done

exit "$status"
