# About this build

This documentation was built on **2026-12-24 03:07 UTC** from commit 8b0e0c8 on branch master, for **app_meshed 0.0.4** (from pyproject.toml).

#### NOTE
Nothing suggests a mismatch: the tree was clean at the commit above, and the documented version is the one on PyPI.

## Source

|                     |                                          |
|---------------------|------------------------------------------|
| Commit              | 8b0e0c85ca244fa4a29e7861097de9b1bc825fa9 |
| Branch              | master                                   |
| Tags at this commit | 0.0.4                                    |
| Working tree        | clean                                    |
| Remote              | https://github.com/i2mint/app_meshed     |

## Continuous integration

|              |                                                                               |
|--------------|-------------------------------------------------------------------------------|
| Repository   | i2mint/app_meshed                                                             |
| Run          | 51497259278                                                                   |
| Ref          | refs/heads/master                                                             |
| Event commit | 00c9f3f6ac56759b10cba2f481a18a6b432916ba (in the history of the built commit) |

## Tools

|          |         |
|----------|---------|
| epythet  | 0.2.32  |
| Sphinx   | 9.1.1   |
| docutils | 0.22.4  |
| Python   | 3.12.16 |

## Configuration as resolved

|               |                           |
|---------------|---------------------------|
| theme         | auto (Sphinx theme furo)  |
| accent        | #92361f                   |
| api_generator | autosummary               |
| ignore        | tests/, scrap/, examples/ |
| agent_outputs | true                      |
| aggregates    | md                        |
| ai_artifacts  | true                      |

## Package on PyPI

Latest release: 0.0.4, the same as the documented version.

## Reproduce

```bash
git clone https://github.com/i2mint/app_meshed && cd app_meshed
git checkout 8b0e0c85ca244fa4a29e7861097de9b1bc825fa9
pip install "epythet==0.2.32"
epythet quickstart . --ignore tests/ scrap/ examples/
```

The same data, for machines: build_info.json (schema version 1).
