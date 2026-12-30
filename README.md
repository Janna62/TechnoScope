# TechnoScope

[![Pages](https://github.com/Janna62/TechnoScope/actions/workflows/pages.yml/badge.svg)](https://github.com/Janna62/TechnoScope/actions/workflows/pages.yml)
[![MIT](https://img.shields.io/badge/license-MIT-23584c)](LICENSE)
[![Release](https://img.shields.io/github/v/release/Janna62/TechnoScope?include_prereleases)](https://github.com/Janna62/TechnoScope/releases)

**Built by a mom for her curious son. Made for every child who wonders what's inside.**

[Open the 3D lab](https://janna62.github.io/TechnoScope/) · [Открыть на русском](https://janna62.github.io/TechnoScope/ru/) · [Phone guide](https://janna62.github.io/TechnoScope/guide/) · [Sources](THIRD_PARTY.md)

![An animated teardown of the teaching model](docs/demo.gif)

## Help build the lab

[Choose a first issue](https://github.com/Janna62/TechnoScope/issues?q=is%3Aopen+label%3A%22good+first+issue%22) or [read the contribution guide](CONTRIBUTING.md). We welcome sourced hardware corrections, translations, new experiments, touch testing and original 3D parts.

## Try a three-minute experiment

1. Open **iPhone 15 Pro**. Choose **How it works → Photo** and follow the light from the lens to a picture on the display.
2. Select **Battery → Inspect part**. Drag to rotate, scroll or pinch to zoom, and use Space + drag or two fingers to pan. Press **0** to reset.
3. Compare **Nothing Phone (3a)** with **Nothing Phone (3a) Pro**. How much does the AnTuTu score change? Check the version and sources before deciding what that difference means.

![Inside a phone](docs/lab.jpg)

[View iPhone 15 Pro](https://janna62.github.io/TechnoScope/?phone=iPhone%2015%20Pro) to compare a real front and back photograph with the 3D reconstruction. Photo and texture attribution is in [Sources](THIRD_PARTY.md).

The [Commons review](data/photo-audit.csv) covers 235 categories. Filter the catalog by photo to find 156 phones with photographs. For 40 of them, **Side by side** shows a photo-textured exterior beside the teaching model. Try [Xiaomi 14](https://janna62.github.io/TechnoScope/?phone=Xiaomi%2014) or [OnePlus 6T](https://janna62.github.io/TechnoScope/?phone=OnePlus%206T). Reflections, retail security mounts and labels can remain visible in the source images. The edges, buttons, camera depth and internal layout are approximate.

Explore over 2,450 catalog entries. Cut through a 3D model, look at heat flow, compare up to four phones, design a concept and play six engineering games.

![Compare four phones](docs/compare.jpg)

**What the models show.** The procedural 3D illustrations teach how components interact. Placement, colors, camera geometry and thermal animations are illustrative. Use linked manufacturer documentation for model-specific details. This is not a repair guide.

**Scores.** The public beta includes eight sourced AnTuTu observations. A missing result means unknown. Compare only matching platforms and test versions. Configurations and test conditions can change the result.

**Privacy.** Favorites, designs and game progress stay in browser storage. No login or analytics. Optional voice commands use browser speech services. A browser may send audio for recognition after you opt in. Avoid personal information. Text controls work without a microphone.

## Run locally

Use Python 3.10+ and a modern browser with WebGL. No npm install is needed.

```sh
python3 scripts/build.py
python3 -m http.server 8000 --directory dist
```

Open [localhost](http://localhost:8000/). With Node.js 20+ installed, run `python3 tests/check.py` after building.

## How updates work

The Pages workflow rebuilds on pushes to main, manual runs and Mondays at 06:17 UTC. It imports supported Google Pixel phones from LineageOS Wiki, applies reviewed records from data/updates.json, validates both editions and deploys the static output. The base build works without a network connection. To reproduce the additional records, install PyYAML 6.0.3 and run `python3 scripts/refresh.py /path/to/lineage_wiki/_data/devices` before building.

Benchmark changes require source review. The workflow never scrapes rankings. See [contribution notes](CONTRIBUTING.md).

## По-русски

TechnoScope — лаборатория смартфонов для детей и родителей. Откройте «Как это работает», выберите «Зарядка» и проследите путь энергии от разъёма до аккумулятора. Чтобы рассмотреть деталь со всех сторон, выберите её и нажмите «Рассмотреть отдельно».

![Лаборатория на русском](docs/lab-ru.jpg)

3D-модели учебные. Расположение деталей может отличаться от конкретной модели. Сравнивайте результаты AnTuTu в пределах одной версии и платформы. Голосовые команды зависят от браузера. Можно пользоваться всеми разделами без микрофона.

## Roadmap

- Expand reviewed model-specific teardowns and benchmark citations.
- Extend the weekly importer to more brands with reusable data.
- Test gestures and speech on more physical Android devices.
