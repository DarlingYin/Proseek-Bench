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
  <img src="https://img.shields.io/badge/Paper-Coming_Soon-8a95a6?style=for-the-badge" alt="Paper Coming Soon">
  <img src="https://img.shields.io/badge/Dataset-Coming_Soon-8a95a6?style=for-the-badge" alt="Dataset Coming Soon">
  <a href="mailto:2737515399@mail.dlut.edu.cn"><img src="https://img.shields.io/badge/Contact-Email-0d1424?style=for-the-badge" alt="Contact"></a>
</p>

<p>
  <a href="#overview">Overview</a> &nbsp;&middot;&nbsp;
  <a href="#benchmark">Benchmark</a> &nbsp;&middot;&nbsp;
  <a href="#online-evaluation">Protocol</a> &nbsp;&middot;&nbsp;
  <a href="#main-results">Results</a> &nbsp;&middot;&nbsp;
  <a href="#ablations--diagnostics">Ablations</a> &nbsp;&middot;&nbsp;
  <a href="#qualitative-traces">Cases</a> &nbsp;&middot;&nbsp;
  <a href="#citation">Citation</a>
</p>

<br>

<img src="assets/teaser.png" alt="Motivation for ProSeek-Bench: online need commitment with What to Seek, When to Proact, and Need-Time-Evidence checks." width="960">

<p>
  <em><b>Figure 1. Motivation for ProSeek-Bench.</b> (a) Representative setups supply context upfront, fix a prediction step, and match answers only. (b) ProSeek-Bench models online need commitment in evolving phone worlds: agents query off-screen facts (<b>What to Seek</b>), choose intervention windows (<b>When to Proact</b>), and pass nested <b>Need&ndash;Time&ndash;Evidence</b> checks from acquired evidence.</em>
</p>

</div>

---

## Overview

We propose **ProSeek-Bench**, a benchmark for **online need commitment** that jointly evaluates implicit-need recognition, active evidence acquisition, and intervention timing in proactive mobile assistance. Each episode pairs an unfolding GUI stream with an evolving, queryable user-specific phone world, separating *available* phone facts from *evidence the agent actually acquires* before commitment.

| Replayable Episodes | Reference Needs | Top Need F1 &rarr; Evidence F1 | Long-Term Drop w/o Memory |
| :---: | :---: | :---: | :---: |
| **373** *(37 no-need controls)* | **472** *(518 acceptable options)* | **61.0 &rarr; 42.6** *(GPT-6.1 Sol)* | **&minus;63.9% to &minus;78.2%** *(4 models)* |

### Key Highlights
- **Online Need Commitment**: Without explicit user requests, agents choose `Search` (read-only queries within a 20-query budget), `Wait`, or `Commit` as phone activity unfolds.
- **Evolving, Queryable Phone Worlds**: 15 synthetic user profiles populate MobileWorld's 24-app Android environment (5,893 entity versions). Frame-aligned state-update logs replay offline without an emulator and prevent future-evidence leakage.
- **Nested Need&ndash;Time&ndash;Evidence Auditing**: Human-adjudicated references (84% complete-episode pre-adjudication agreement) underpin nested scoring verified against human review (93/100 complete-episode agreement).
- **Diagnostic Findings**: Across 13 multimodal models under a shared `NeedThread` harness, broad need coverage frequently masks mistimed, unverified, or unnecessary commitments.

---

## Benchmark

<p align="center">
  <img src="assets/construction.png" alt="ProSeek-Bench three-stage construction pipeline." width="960">
</p>

<p align="center">
  <em><b>Figure 2. Construction Pipeline.</b> (a) User-specific frozen phone worlds; (b) Android emulator GUI capture reconciled with frame-aligned event logs; (c) independent dual-human annotation and expert adjudication.</em>
</p>

### Benchmark Statistics by Capability Class

| Statistic | GUI-Only | Active | Long-Term | **All** |
| :--- | :---: | :---: | :---: | :---: |
| Episodes | 122 | 183 | 68 | **373** |
| Reference needs | 102 | 204 | 166 | **472** |
| No-need controls | 25 | 11 | 1 | **37** |
| Frames | 866 | 1,293 | 1,822 | **3,981** |
| Frames outside windows | 596 | 764 | 1,374 | **2,734** *(68.7%)* |
| Mean frames / episode | 7.1 | 7.1 | 26.8 | **10.7** |

### Six Assistance Categories

<p align="center">
  <img src="assets/task_categories_row.webp" alt="Six assistance categories linking GUI cues, off-screen facts, and reference proposals." width="960">
</p>

<details>
<summary><b>View Benchmark Composition across 509 coverage units (7 task categories &times; 9 life scenarios)</b></summary>
<p align="center">
  <br>
  <img src="assets/distribution.webp" alt="Benchmark composition across task categories and life scenarios." width="520">
</p>
</details>

---

## Online Evaluation

The default **NeedThread** harness retains up to three recent screenshots, active candidate threads, acquired evidence, and compact query receipts. At each step, the agent executes `Search(q)` (same frame), `Wait` (next frame), or `Commit(P)` (freezes proposals and advances).

<p align="center">
  <img src="assets/decision_loop.png" alt="ProSeek-Bench online evaluation protocol." width="960">
</p>

Every committed proposal undergoes three nested checks:
1. **Need** &mdash; Does the predicted need match a human-adjudicated reference need (two-stage matching + global one-to-one assignment)?
2. **Time** &mdash; Does the commitment frame fall within the matched option's intervention window $T_{k,m}$?
3. **Evidence** *(Primary Metric)* &mdash; Does the proposal resolve decisive requirements with factual premises supported by screenshots or accepted query results acquired *before* `Commit`?

---

## Main Results

Micro-averaged results across all **373 episodes** (472 reference needs, 37 no-need controls) under the shared NeedThread harness with a 20-query budget. **Bold** marks the best score per column and *italics* mark the runner-up. **Step** is mean accepted queries per episode; **No-Need False** counts no-need controls with false commitments.

| Model | Need R | Need F1 | Time R | Time F1 | Evidence R | **Evidence F1 &uarr;** | Step | No-Need False |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| *Frontier models (API)* | | | | | | | | |
| **GPT-6.1 Sol** | **68.9** | **61.0** | **57.4** | **50.9** | **48.1** | **42.6** | 9.96 | **9 / 37** |
| Kimi-K3.1 Pro | *59.5* | *41.8* | *48.9* | *34.4* | *37.7* | *26.5* | 5.83 | 28 / 37 |
| DeepSeek-V4.1-Flash | 58.3 | 39.7 | 47.7 | 32.5 | 32.6 | 22.3 | 7.41 | 18 / 37 |
| Qwen3.8-Flash | 51.5 | 39.8 | 39.6 | 30.6 | 26.9 | 20.8 | 4.92 | *15 / 37* |
| Doubao-Seed-2.1-Pro | 53.0 | 34.2 | 41.9 | 27.1 | 31.1 | 20.1 | 6.37 | 32 / 37 |
| GLM-5.3-Flash | 50.2 | 34.6 | 38.6 | 26.6 | 25.6 | 17.7 | 4.35 | 19 / 37 |
| *Open-weight models, medium size (27&ndash;35B)* | | | | | | | | |
| Qwen3.8-27B | 36.2 | 30.8 | 25.6 | 21.8 | 16.3 | 13.9 | 3.66 | 21 / 37 |
| Gemma-4-31B-IT | 24.4 | 22.5 | 15.7 | 14.5 | 8.5 | 7.8 | 2.45 | 25 / 37 |
| Qwen3.5-35B-A3B | 13.6 | 13.9 | 8.3 | 8.5 | 4.2 | 4.3 | 4.65 | 30 / 37 |
| *Open-weight models, small size (7&ndash;10B)* | | | | | | | | |
| MiMo-VL-7B-SFT | 14.0 | 8.4 | 6.6 | 3.9 | 2.5 | 1.5 | 1.63 | 36 / 37 |
| GLM-4.6V-Flash (9B) | 1.1 | 0.9 | 0.6 | 0.5 | 0.4 | 0.3 | 1.85 | 24 / 37 |
| Step3-VL-10B<sup>&dagger;</sup> | 1.1 | 1.4 | 0.2 | 0.3 | 0.2 | 0.3 | 2.71 | 14 / 37<sup>&dagger;</sup> |
| InternVL3.5-8B | 1.7 | 1.6 | 0.2 | 0.2 | 0.2 | 0.2 | 1.60 | 30 / 37 |

<sub><sup>&dagger;</sup> Step3-VL-10B also incurs 224 terminal protocol failures across 373 episodes; failed no-need runs are not credited as correct rejections. Download per-split Recall, F1, and Step in <a href="assets/main-results.csv"><code>assets/main-results.csv</code></a>.</sub>

---

## Ablations & Diagnostics

Disabling `Search` primarily degrades **Active** episodes (dropping GPT-6.1 Sol Active Evidence F1 from **43.3 &rarr; 12.4**), whereas removing persistent memory collapses **Long-Term** Evidence F1 by **63.9&ndash;78.2%** across all four ablated models.

| Model | Setting | GUI-Only (E-F1) | Active (E-F1) | Long-Term (E-F1) | **All (E-F1)** | Step |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: |
| **GPT-6.1 Sol** | **Full** | 44.0 | **43.3** | **40.9** | **42.6** | 9.96 |
| | w/o Search | **45.1** | 12.4 | 21.1 | 24.0 | 0.00 |
| | w/o State | 32.4 | 27.5 | 23.9 | 27.4 | 14.07 |
| | w/o Memory | 20.6 | 17.2 | 8.9 | 14.5 | 16.51 |
| **DeepSeek-V4.1-Flash** | **Full** | **25.8** | **21.9** | **20.4** | **22.3** | 7.41 |
| | w/o Search | 22.4 | 9.5 | 13.4 | 14.0 | 0.00 |
| | w/o Memory | 15.2 | 10.8 | 6.3 | 9.6 | 14.06 |
| **Qwen3.8-Flash** | **Full** | 22.6 | **19.5** | **21.2** | **20.8** | 4.92 |
| | w/o Search | **25.2** | 7.8 | 11.2 | 13.0 | 0.00 |
| | w/o Memory | 13.7 | 13.1 | 6.8 | 10.5 | 10.72 |
| **Qwen3.8-27B** | **Full** | **17.3** | **11.6** | **14.4** | **13.9** | 3.66 |
| | w/o Search | 14.9 | 4.6 | 7.2 | 8.2 | 0.00 |
| | w/o Memory | 11.3 | 6.8 | 5.2 | 7.1 | 2.99 |

<details>
<summary><b>View Error Analysis & Fine-Grained Diagnostics (Figures 6 & C1)</b></summary>
<br>
<p align="center">
  <img src="assets/error_analysis_col.webp" alt="Active failure breakdown and no-need false alarms." width="640">
</p>
<p align="center">
  <img src="assets/fine_diagnostics.webp" alt="Fine-grained diagnostics of timing, query outcomes, and evidence failures." width="960">
</p>
</details>

---

## Qualitative Traces

<table>
  <tr>
    <td width="50%" align="center">
      <img src="assets/case_coffee.webp" alt="Search ablation in Active episode: Saturday coffee at 3?" width="100%">
      <br><sub><b>(a) Search Ablation (Active):</b> With Search, GPT-6.1 Sol verifies the calendar conflict and commits validly at <code>o004</code>.</sub>
    </td>
    <td width="50%" align="center">
      <img src="assets/case_memory.webp" alt="Memory ablation in Long-Term episode: A courier's short break" width="100%">
      <br><sub><b>(b) Memory Ablation (Long-Term):</b> Without persistent state, the 20-query budget is exhausted by <code>o002</code> and warnings repeat &times;6.</sub>
    </td>
  </tr>
</table>

<details>
<summary><b>View Cross-Model Traces & Timing/Grounding Failure Cases (Figures D1 & D4)</b></summary>
<br>
<p align="center">
  <img src="assets/behavior_traces.webp" alt="Cross-model behavior traces across GUI-Only, Active, Long-Term, and No-Need Control episodes." width="920">
</p>
<p align="center">
  <img src="assets/failure_cases.webp" alt="Timing failure and grounding failure examples." width="920">
</p>
</details>

---

## Repository Structure

```text
ProSeek-Bench/
├── code/          # NeedThread online inference runtime, read-only tool adapters, and evaluation harness
├── config/        # Provider configuration templates
├── prompts/       # Frozen agent system/policy/query prompts, scoring prompts, and JSON schemas
├── docs/          # Interactive project website (GitHub Pages)
├── assets/        # Paper figures, mascot logo, and full CSV results (assets/main-results.csv)
└── requirements.txt
```

> **Release Status**: The `NeedThread` inference & evaluation code, prompts, and interactive project page are available now. The paper preprint and full frozen dataset release (15 phone baselines, 373 GUI streams, event logs, and human-adjudicated references) are **coming soon**.

---

## Citation

```bibtex
@article{yin2026proseekbench,
  title   = {ProSeek-Bench: Do Mobile Agents Know What to Seek and When to Proact?},
  author  = {Yin, Jie and Qiao, Mu and Gong, Sitong and Gong, Zhiyi and
             Wang, Chengyi and Zhang, Lu and Lu, Huchuan and Zhuge, Yunzhi},
  journal = {arXiv preprint},
  year    = {2026}
}
```

## Contact

For questions regarding ProSeek-Bench or the dataset release, please reach out to [2737515399@mail.dlut.edu.cn](mailto:2737515399@mail.dlut.edu.cn).
