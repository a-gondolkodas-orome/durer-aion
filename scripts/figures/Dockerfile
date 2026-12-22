# TeX for turning relay figures drawn in TikZ into SVG, kept out of the project:
# only `npm run figure:svg` builds and runs it. docs/COMPETITIONS.md § Figures says
# how to use it, and tikz-to-svg.sh how it works.
#
# On the major alone, like the devcontainers: a tool, not a deployment, so
# dependency-report.mjs leaves it out. Debian freezes TeX Live within a release.
FROM debian:13-slim

# latex-extra for standalone, which a figure given as a whole document often
# uses; preview-latex-style for preview, which the script's own document uses;
# fonts-extra for bbding, whose four-leaf clovers the sources draw (the bulk of
# the image, and nothing smaller packages it); poppler-utils for pdfinfo and
# pdftocairo.
RUN apt-get update \
  && apt-get install -y --no-install-recommends \
    texlive-latex-base texlive-latex-recommended texlive-latex-extra \
    texlive-pictures texlive-fonts-recommended texlive-fonts-extra lmodern \
    preview-latex-style \
    poppler-utils \
  && rm -rf /var/lib/apt/lists/*

COPY tikz-to-svg.sh /usr/local/bin/tikz-to-svg
ENTRYPOINT ["tikz-to-svg"]
