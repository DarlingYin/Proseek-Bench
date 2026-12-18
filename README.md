<div align="center">

<h1>
  <img src="assets/logo.png" alt="ProSeek-Bench mascot" width="46" align="absmiddle">&nbsp;ProSeek-Bench
</h1>

<h3>Do Mobile Agents Know What to Seek and When to Proact?</h3>

<p>
  <strong>Jie Yin</strong><sup>*</sup> &nbsp;&middot;&nbsp;
  <strong>Mu Qiao</strong><sup>*</sup> &nbsp;&middot;&nbsp;
  <strong>Sitong Gong</strong><sup>*</sup> &nbsp;&middot;&nbsp;
  <strong>Zhiyi Gong</strong><br>
  <strong>Chengyi Wang</strong> &nbsp;&middot;&nbsp;
  <strong>Lu Zhang</strong> &nbsp;&middot;&nbsp;
  <strong>Huchuan Lu</strong> &nbsp;&middot;&nbsp;
  <strong>Yunzhi Zhuge</strong><sup>&dagger;</sup>
</p>

<p>
  Dalian University of Technology<br>
  <sub><sup>*</sup> Equal contribution &nbsp;&middot;&nbsp; <sup>&dagger;</sup> Corresponding author</sub>
</p>

<p>
  <a href="https://darlingyin.github.io/Proseek-Bench/"><img src="https://img.shields.io/badge/Project_Page-ProSeek--Bench-2b5ce6?style=for-the-badge" alt="Project Page"></a>
  <a href="https://arxiv.org/pdf/2612.26541v1"><img src="https://img.shields.io/badge/arXiv-2612.26541-b31b1b?style=for-the-badge" alt="arXiv 2612.26541"></a>
  <img src="https://img.shields.io/badge/Dataset-Coming_Soon-8a95a6?style=for-the-badge" alt="Dataset Coming Soon">
  <a href="mailto:zgyz@dlut.edu.cn"><img src="https://img.shields.io/badge/Contact-Email-0d1424?style=for-the-badge" alt="Contact"></a>
</p>

<p>
  <a href="#overview">Overview</a> &nbsp;&middot;&nbsp;
  <a href="#benchmark">Benchmark</a> &nbsp;&middot;&nbsp;
  <a href="#online-evaluation">Protocol</a> &nbsp;&middot;&nbsp;
  <a href="#main-results">Results</a> &nbsp;&middot;&nbsp;
  <a href="#repository">Repository</a> &nbsp;&middot;&nbsp;
  <a href="#citation">Citation</a>
</p>

<br>

<img src="assets/teaser.png" alt="Motivation for ProSeek-Bench: online need commitment with What to Seek, When to Proact, and Need-Time-Evidence checks." width="920">

<p>
  <em><b>Figure 1. Motivation for ProSeek-Bench.</b> Agents observe evolving GUI streams, actively query off-screen phone facts (<b>What to Seek</b>), choose intervention windows (<b>When to Proact</b>), and undergo nested <b>Need&ndash;Time&ndash;Evidence</b> auditing.</em>
</p>

</div>

---

## Overview

**ProSeek-Bench** is a benchmark for **online need commitment** that jointly evaluates implicit-need recognition, active evidence acquisition, and intervention timing in proactive mobile assistance. Each episode pairs a GUI stream with an evolving, queryable user-specific phone world, distinguishing *available* world facts from *evidence the agent actually acquires* before commitment.

| Replayable Episodes | Reference Needs | GUI-Only / Active / Long-Term | Top Need &rarr; Evidence F1 |
| :---: | :---: | :---: | :---: |
| **373** *(37 no-need controls)* | **472** *(518 options)* | **122 / 183 / 68** | **61.0 &rarr; 42.6** *(GPT-6.1 Sol)* |

---

## Benchmark

15 synthetic user profiles populate MobileWorld's 24-app Android environment (5,893 entity versions). Frame-aligned state-update logs replay offline without an emulator and prevent future-evidence leakage.

<p align="center">
  <img src="assets/construction.png" alt="ProSeek-Bench construction pipeline." width="920">
</p>

| Statistic | GUI-Only | Active | Long-Term | **All** |
| :--- | :---: | :---: | :---: | :---: |
| Episodes | 122 | 183 | 68 | **373** |
| Reference needs | 102 | 204 | 166 | **472** |
| No-need controls | 25 | 11 | 1 | **37** |
| Frames *(outside windows)* | 866 *(596)* | 1,293 *(764)* | 1,822 *(1,374)* | **3,981** *(68.7%)* |
| Mean frames / episode | 7.1 | 7.1 | 26.8 | **10.7** |

---

## Online Evaluation

Under the shared **NeedThread** harness, agents observe recent screenshots and retained working state, choosing `Search` (read-only queries within a 20-query budget), `Wait`, or `Commit`.

<p align="center">
  <img src="assets/decision_loop.png" alt="ProSeek-Bench online evaluation protocol." width="920">
</p>

Human-adjudicated references support three nested checks:
- **Need** &mdash; Does the proposal match a reference need?
- **Time** &mdash; Does the commitment frame fall within the matched option's intervention window?
- **Evidence** *(Primary Metric)* &mdash; Does the proposal resolve decisive requirements using evidence acquired *before* `Commit`?

---

## Main Results

Micro-averaged results across **373 episodes** (**bold**: best, *italic*: runner-up; **Step**: mean accepted queries per episode).

| Model | Need R | Need F1 | Time R | Time F1 | Evidence R | **Evidence F1 &uarr;** | Step |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| *Frontier models (API)* | | | | | | | |
| **GPT-6.1 Sol** | **68.9** | **61.0** | **57.4** | **50.9** | **48.1** | **42.6** | 9.96 |
| Kimi-K3.1 Pro | *59.5* | *41.8* | *48.9* | *34.4* | *37.7* | *26.5* | 5.83 |
| DeepSeek-V4.1-Flash | 58.3 | 39.7 | 47.7 | 32.5 | 32.6 | 22.3 | 7.41 |
| Qwen3.8-Flash | 51.5 | 39.8 | 39.6 | 30.6 | 26.9 | 20.8 | 4.92 |
| Doubao-Seed-2.1-Pro | 53.0 | 34.2 | 41.9 | 27.1 | 31.1 | 20.1 | 6.37 |
| GLM-5.3-Flash | 50.2 | 34.6 | 38.6 | 26.6 | 25.6 | 17.7 | 4.35 |
| *Open-weight models, medium size (27&ndash;35B)* | | | | | | | |
| Qwen3.8-27B | 36.2 | 30.8 | 25.6 | 21.8 | 16.3 | 13.9 | 3.66 |
| Gemma-4-31B-IT | 24.4 | 22.5 | 15.7 | 14.5 | 8.5 | 7.8 | 2.45 |
| Qwen3.5-35B-A3B | 13.6 | 13.9 | 8.3 | 8.5 | 4.2 | 4.3 | 4.65 |
| *Open-weight models, small size (7&ndash;10B)* | | | | | | | |
| MiMo-VL-7B-SFT | 14.0 | 8.4 | 6.6 | 3.9 | 2.5 | 1.5 | 1.63 |
| GLM-4.6V-Flash (9B) | 1.1 | 0.9 | 0.6 | 0.5 | 0.4 | 0.3 | 1.85 |
| Step3-VL-10B | 1.1 | 1.4 | 0.2 | 0.3 | 0.2 | 0.3 | 2.71 |
| InternVL3.5-8B | 1.7 | 1.6 | 0.2 | 0.2 | 0.2 | 0.2 | 1.60 |

Download per-setting results in [`assets/main-results.csv`](assets/main-results.csv). For Search/Memory ablations, error diagnostics, and qualitative traces, see the [Project Page](https://darlingyin.github.io/Proseek-Bench/).

---

## Repository

```text
ProSeek-Bench/
├── code/          # NeedThread online inference runtime, read-only tool adapters, and evaluation harness
├── config/        # Provider configuration templates
├── prompts/       # Frozen agent prompts, scoring prompts, and JSON schemas
├── docs/          # Interactive project website (GitHub Pages)
├── assets/        # Key figures, mascot logo, and full CSV results
└── requirements.txt
```

> **Release Status**: The [arXiv paper](https://arxiv.org/pdf/2612.26541v1), inference/evaluation code, prompts, and project page are available now; the full frozen dataset is **coming soon**.

---

## Citation

```bibtex
@article{yin2026proseekbench,
  title   = {ProSeek-Bench: Do Mobile Agents Know What to Seek and When to Proact?},
  author  = {Yin, Jie and Qiao, Mu and Gong, Sitong and Gong, Zhiyi and
             Wang, Chengyi and Zhang, Lu and Lu, Huchuan and Zhuge, Yunzhi},
  journal = {arXiv preprint arXiv:2612.26541},
  year    = {2026}
}
```

## Contact

Questions or feedback? Reach us at [zgyz@dlut.edu.cn](mailto:zgyz@dlut.edu.cn).
