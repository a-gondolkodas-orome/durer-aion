# TeX for turning relay figures drawn in TikZ into SVG, kept out of the project:
# only `npm run figure:svg` builds and runs it. README § Relay figures from TikZ
# says how to use it, and tikz-to-svg.sh how it works.
# On the major alone, like the devcontainers: a tool, not a deployment, so
# dependency-report.mjs leaves it out. Debian freezes TeX Live within a release.
FROM debian:13-slim

# standalone is in latex-extra; lmodern and fonts-recommended give the fonts the
# competition's sources set labels in; poppler-utils has pdftocairo.
RUN apt-get update \
  && apt-get install -y --no-install-recommends \
    texlive-latex-base texlive-latex-recommended texlive-latex-extra \
    texlive-pictures texlive-fonts-recommended lmodern poppler-utils \
  && rm -rf /var/lib/apt/lists/*

COPY tikz-to-svg.sh /usr/local/bin/tikz-to-svg
ENTRYPOINT ["tikz-to-svg"]
