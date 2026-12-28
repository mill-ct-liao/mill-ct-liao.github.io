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
