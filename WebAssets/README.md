# Web UI snapshot

The preview uses the Web resources extracted from the Inkora 0.3.2 macOS
distribution. The original frontend project and source maps were unavailable.

- `dist/` contains the 456 original files, including 379 JavaScript modules,
  the stylesheet, the HTML entry point and 75 fonts.
- `readable/` contains the same 381 text resources formatted with Prettier
  3.8.1. The bundled module names and minified identifiers are preserved.
- `manifest.json` records the SHA-256 of each original file and each formatted
  copy. Paths are relative to their respective directories.

Both hosts use [stage-web.py](../Packaging/stage-web.py). It checks every
file against the manifest before copying the resources, then applies the
search fix, Bdoc title and native bridge in the staged copy. The default
build uses the formatted modules. Set `INKORA_READABLE_WEB=0` to compare
the original modules without the search fix.

Run `python3 -m unittest discover -s Packaging/review -p test_web_staging.py`
to verify the checkout and staging rules without launching the UI.

## Attribution

The following upstream packages contain byte-identical fonts. The versions
identify comparison sources and do not establish the original dependency lock.

| Font family | Files | Matching package | License |
| --- | ---: | --- | --- |
| KaTeX | 59 | katex@0.19.1 | [OFL 1.1](licenses/KaTeX-Fonts-OFL.txt) |
| JetBrains Mono | 10 | @fontsource-variable/jetbrains-mono@5.3.1 | [OFL 1.1](licenses/JetBrains-Mono-OFL.txt) |
| Newsreader | 6 | @fontsource-variable/newsreader@5.3.1 | [OFL 1.1](licenses/Newsreader-OFL.txt) |

The repository MIT license covers Bdoc's own code. Embedded third-party
notices are preserved in the snapshot. Both packages include the consolidated
[NOTICE](NOTICE) for the Web UI, fonts, native dependencies and WebView2
loader. Update it alongside changes to these inputs. The npm versions
identify sources of license texts because the original frontend lockfile
was unavailable.
