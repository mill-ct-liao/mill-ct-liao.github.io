# Publication figures

Set `accepted: true` only on accepted papers in `_publications/<year>/`. Use a unique lowercase `art` key with letters, numbers and hyphens. The pages automatically use `assets/images/papers/<art>.webp` if present. Venue names map to logos through `_data/venues.yml`.

From the repository root, install the Python dependencies once in a virtual environment and start the local watcher.

```sh
python -m pip install -r _tools/requirements.txt
python _tools/paper_figures.py --watch
```

The watcher runs until Ctrl+C. It checks for missing images on startup and whenever publication files change. Omit `--watch` for a single pass. It tries a direct `pdf` URL, then arXiv, ACL Anthology or OpenReview links. For a local collection, add `--local /path/to/pdfs` and name the PDFs after their art keys. Keep original private files outside this public repository.

The script looks for the first figure caption and the whitespace above it. Check each generated image before committing it alongside the publication. The command never commits, pushes, or uploads a PDF. GitHub Pages displays the committed figures without running Python.

For a different diagram, set `figure: 2` or provide `figure_crop: [2, 105, 81, 507, 304]` with the one-based page and the left, top, right and bottom coordinates in PDF points. Run `python _tools/paper_figures.py --only star-vl` to replace that preview. Manually supplied WebP images are preserved during ordinary scans.

## Venue asset sources

- [ICLR, ICML and TMLR on OpenReview](https://github.com/openreview/openreview-web/tree/master/public/images/sponsors)
- [EMNLP 2026](https://2026.emnlp.org/assets/images/logos/emnlp_2026_logo_v1.png)
- [ECCV 2026 Malmö](https://d.techtimes.com/en/full/474879/eccv-2026.png)

## Experience and award logo sources

- [Crest Robotics via Cicada Innovations](https://www.cicadainnovations.com/images/5-1758773501.jpg)
- [National University of Singapore via SMU](https://www.smu.edu.sg/sites/default/files/archives/ntel/ntel.smu.edu.sg/sites/ntel.smu.edu.sg/files/logos/logo-nus-sq.jpg)
- [icare NSW via Generis](https://images.squarespace-cdn.com/content/v1/684f7c1f99cccb789f54bee4/fa972cf7-bb84-4972-af4d-4c7eb74c639f/Group%2B2.png)
- [Dashdot official profile](https://linktr.ee/dashdot)
- [University of Technology Sydney via Corne Advisory](https://images.squarespace-cdn.com/content/v1/6735679ea5cd9469a0098775/b09e8b63-31a8-4924-b522-1323b1b3eba1/5.jpg?format=1500w)
