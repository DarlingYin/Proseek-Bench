'use strict';

/* ==========================================================================
   Verified benchmark data from ProSeek-Bench (373 episodes, 472 needs)
   ========================================================================== */

const PIPELINE_FIGURES = {
  construction: {
    title: 'Fig. 2 · ProSeek-Bench Construction Pipeline',
    src: 'assets/fig/construction.webp',
    full: 'assets/fig/construction.webp',
    caption: '(a) 15 synthetic users populate MobileWorld’s 24-app environment into frozen baselines; (b) GPT-5.6 Sol captures GUI streams on an Android emulator reconciled with frame-aligned event logs; (c) independent dual-human annotation and expert adjudication establish reference needs, windows, and claims (84% complete-episode pre-adjudication agreement).'
  },
  loop: {
    title: 'Fig. 4 · Online Evaluation Protocol',
    src: 'assets/fig/decision_loop.webp',
    full: 'assets/fig/decision_loop.webp',
    caption: 'At each step, agents observe up to three recent screenshots, NeedThread working memory, and read-only tools, choosing Search (same frame), Wait (next frame), or Commit (freeze proposals and advance). Submitted proposals undergo nested Need → Time → Evidence checks.'
  },
  categories: {
    title: 'Fig. 3 · Six Assistance Categories (Active Examples)',
    src: 'assets/fig/task_categories_row.webp',
    full: 'assets/fig/task_categories_row.webp',
    caption: 'Each panel links a visible GUI cue, a decisive off-screen fact retrieved via read-only queries, and the reference proposal. Counts indicate reference needs across the 472 positive needs (plus 37 No Intervention controls = 509 coverage units).'
  }
};

const ENVIRONMENT_APPS = [
  { id: 'calendar', name: 'Calendar', cat: '117 eps · Scheduling' },
  { id: 'mail', name: 'Mail', cat: '82 eps · Email' },
  { id: 'messages', name: 'Messages', cat: '114 eps · Chats' },
  { id: 'mattermost', name: 'Mattermost', cat: '60 eps · Team' },
  { id: 'contacts', name: 'Contacts', cat: '44 eps · People' },
  { id: 'clock', name: 'Clock', cat: '35 eps · Alarms' },
  { id: 'mastodon', name: 'Mastodon', cat: '19 eps · Social' },
  { id: 'files', name: 'Files', cat: '152 eps · Local files' },
  { id: 'docreader', name: 'DocReader', cat: '41 eps · PDFs' },
  { id: 'chrome', name: 'Chrome', cat: '47 eps · Web' },
  { id: 'gallery', name: 'Gallery', cat: '36 eps · Photos' },
  { id: 'camera', name: 'Camera', cat: '12 eps · Scan' },
  { id: 'settings', name: 'Settings', cat: '24 eps · Device' },
  { id: 'maps', name: 'Maps', cat: '94 eps · Routes' },
  { id: 'dudu', name: 'Dudu', cat: '40 eps · Driver trips' },
  { id: 'lianqi', name: 'Lianqi', cat: '25 eps · Ride booking' },
  { id: 'starrail', name: 'StarRail', cat: '28 eps · Train tickets' },
  { id: 'babaquna', name: 'Babaquna', cat: '21 eps · Hotels/flights' },
  { id: 'taodian', name: 'Taodian', cat: '53 eps · Marketplace' },
  { id: 'chilemei', name: 'Chilemei', cat: '36 eps · Food delivery' },
  { id: 'jingdian', name: 'Jingdian', cat: '35 eps · Retail orders' },
  { id: 'tuantuan', name: 'Tuantuan', cat: '26 eps · Group deals' },
  { id: 'wangyiyun', name: 'Wangyiyun', cat: '30 eps · Music' },
  { id: 'chaowei', name: 'Chaowei', cat: '41 eps · Read-later' }
];

/* Exact numbers from fig/main_results_table.tex & supp/C_main_table_float.tex */
const LEADERBOARD_TIERS = [
  {
    tier: 'Frontier models (API)',
    models: [
      {
        name: 'GPT-6.1 Sol', highlight: true, falseAlarms: '9/37',
        all:      { nP: 54.8, nR: 68.9, nF: 61.0, tP: 45.7, tR: 57.4, tF: 50.9, eP: 38.3, eR: 48.1, eF: 42.6, step: 9.96 },
        gui:      { nP: 56.8, nR: 77.5, nF: 65.6, tP: 44.6, tR: 60.8, tF: 51.5, eP: 38.1, eR: 52.0, eF: 44.0, step: 6.45 },
        active:   { nP: 57.7, nR: 67.6, nF: 62.3, tP: 48.1, tR: 56.4, tF: 51.9, eP: 40.2, eR: 47.1, eF: 43.3, step: 9.89 },
        longterm: { nP: 50.2, nR: 65.1, nF: 56.7, tP: 43.7, tR: 56.6, tF: 49.3, eP: 36.3, eR: 47.0, eF: 40.9, step: 16.46 }
      },
      {
        name: 'Kimi-K3.1 Pro', falseAlarms: '28/37',
        all:      { nP: 32.3, nR: 59.5, nF: 41.8, tP: 26.5, tR: 48.9, tF: 34.4, eP: 20.4, eR: 37.7, eF: 26.5, step: 5.83 },
        gui:      { nP: 34.4, nR: 71.6, nF: 46.5, tP: 26.4, tR: 54.9, tF: 35.7, eP: 21.7, eR: 45.1, eF: 29.3, step: 3.85 },
        active:   { nP: 32.8, nR: 54.4, nF: 41.0, tP: 28.1, tR: 46.6, tF: 35.1, eP: 20.4, eR: 33.8, eF: 25.5, step: 5.46 },
        longterm: { nP: 30.2, nR: 58.4, nF: 39.8, tP: 24.9, tR: 48.2, tF: 32.9, eP: 19.6, eR: 38.0, eF: 25.9, step: 10.37 }
      },
      {
        name: 'DeepSeek-V4.1-Flash', falseAlarms: '18/37',
        all:      { nP: 30.2, nR: 58.3, nF: 39.7, tP: 24.7, tR: 47.7, tF: 32.5, eP: 16.9, eR: 32.6, eF: 22.3, step: 7.41 },
        gui:      { nP: 34.3, nR: 72.5, nF: 46.5, tP: 26.4, tR: 55.9, tF: 35.8, eP: 19.0, eR: 40.2, eF: 25.8, step: 5.47 },
        active:   { nP: 29.2, nR: 49.0, nF: 36.6, tP: 24.8, tR: 41.7, tF: 31.1, eP: 17.5, eR: 29.4, eF: 21.9, step: 6.50 },
        longterm: { nP: 28.6, nR: 60.8, nF: 38.9, tP: 23.5, tR: 50.0, tF: 32.0, eP: 15.0, eR: 31.9, eF: 20.4, step: 13.34 }
      },
      {
        name: 'Qwen3.8-Flash', falseAlarms: '15/37',
        all:      { nP: 32.4, nR: 51.5, nF: 39.8, tP: 24.9, tR: 39.6, tF: 30.6, eP: 16.9, eR: 26.9, eF: 20.8, step: 4.92 },
        gui:      { nP: 33.1, nR: 55.9, nF: 41.6, tP: 25.6, tR: 43.1, tF: 32.1, eP: 18.0, eR: 30.4, eF: 22.6, step: 3.30 },
        active:   { nP: 31.0, nR: 48.5, nF: 37.9, tP: 25.1, tR: 39.2, tF: 30.6, eP: 16.0, eR: 25.0, eF: 19.5, step: 4.91 },
        longterm: { nP: 33.6, nR: 52.4, nF: 40.9, tP: 24.3, tR: 38.0, tF: 29.6, eP: 17.4, eR: 27.1, eF: 21.2, step: 7.88 }
      },
      {
        name: 'Doubao-Seed-2.1-Pro', falseAlarms: '32/37',
        all:      { nP: 25.3, nR: 53.0, nF: 34.2, tP: 20.0, tR: 41.9, tF: 27.1, eP: 14.9, eR: 31.1, eF: 20.1, step: 6.37 },
        gui:      { nP: 28.1, nR: 66.7, nF: 39.5, tP: 21.1, tR: 50.0, tF: 29.7, eP: 16.1, eR: 38.2, eF: 22.7, step: 4.08 },
        active:   { nP: 25.1, nR: 47.5, nF: 32.8, tP: 21.2, tR: 40.2, tF: 27.7, eP: 15.5, eR: 29.4, eF: 20.3, step: 6.10 },
        longterm: { nP: 23.6, nR: 51.2, nF: 32.3, tP: 18.1, tR: 39.2, tF: 24.7, eP: 13.3, eR: 28.9, eF: 18.3, step: 11.21 }
      },
      {
        name: 'GLM-5.3-Flash', falseAlarms: '19/37',
        all:      { nP: 26.4, nR: 50.2, nF: 34.6, tP: 20.3, tR: 38.6, tF: 26.6, eP: 13.5, eR: 25.6, eF: 17.7, step: 4.35 },
        gui:      { nP: 31.0, nR: 61.8, nF: 41.3, tP: 23.6, tR: 47.1, tF: 31.5, eP: 16.3, eR: 32.4, eF: 21.6, step: 2.54 },
        active:   { nP: 25.6, nR: 43.6, nF: 32.3, tP: 20.5, tR: 34.8, tF: 25.8, eP: 12.4, eR: 21.1, eF: 15.6, step: 4.19 },
        longterm: { nP: 24.5, nR: 51.2, nF: 33.1, tP: 18.2, tR: 38.0, tF: 24.6, eP: 13.0, eR: 27.1, eF: 17.5, step: 8.04 }
      }
    ]
  },
  {
    tier: 'Open-weight models, medium size (27–35B)',
    models: [
      {
        name: 'Qwen3.8-27B', falseAlarms: '21/37',
        all:      { nP: 26.8, nR: 36.2, nF: 30.8, tP: 19.0, tR: 25.6, tF: 21.8, eP: 12.1, eR: 16.3, eF: 13.9, step: 3.66 },
        gui:      { nP: 30.7, nR: 46.1, nF: 36.9, tP: 20.9, tR: 31.4, tF: 25.1, eP: 14.4, eR: 21.6, eF: 17.3, step: 2.09 },
        active:   { nP: 24.0, nR: 28.9, nF: 26.2, tP: 17.5, tR: 21.1, tF: 19.1, eP: 10.6, eR: 12.7, eF: 11.6, step: 3.45 },
        longterm: { nP: 27.3, nR: 39.2, nF: 32.2, tP: 19.3, tR: 27.7, tF: 22.8, eP: 12.2, eR: 17.5, eF: 14.4, step: 7.04 }
      },
      {
        name: 'Gemma-4-31B-IT', falseAlarms: '25/37',
        all:      { nP: 21.0, nR: 24.4, nF: 22.5, tP: 13.5, tR: 15.7, tF: 14.5, eP: 7.3, eR: 8.5, eF: 7.8, step: 2.45 },
        gui:      { nP: 22.3, nR: 30.4, nF: 25.7, tP: 14.4, tR: 19.6, tF: 16.6, eP: 10.8, eR: 14.7, eF: 12.4, step: 1.93 },
        active:   { nP: 18.6, nR: 19.1, nF: 18.8, tP: 14.8, tR: 15.2, tF: 15.0, eP: 7.1, eR: 7.4, eF: 7.2, step: 2.61 },
        longterm: { nP: 22.6, nR: 27.1, nF: 24.7, tP: 11.6, tR: 13.9, tF: 12.6, eP: 5.0, eR: 6.0, eF: 5.5, step: 2.94 }
      },
      {
        name: 'Qwen3.5-35B-A3B', falseAlarms: '30/37',
        all:      { nP: 14.3, nR: 13.6, nF: 13.9, tP: 8.7, tR: 8.3, tF: 8.5, eP: 4.5, eR: 4.2, eF: 4.3, step: 4.65 },
        gui:      { nP: 18.7, nR: 22.5, nF: 20.4, tP: 10.6, tR: 12.7, tF: 11.6, eP: 4.9, eR: 5.9, eF: 5.3, step: 4.39 },
        active:   { nP: 8.8, nR: 9.3, nF: 9.0, tP: 6.9, tR: 7.4, tF: 7.1, eP: 3.7, eR: 3.9, eF: 3.8, step: 4.68 },
        longterm: { nP: 20.2, nR: 13.3, nF: 16.0, tP: 10.1, tR: 6.6, tF: 8.0, eP: 5.5, eR: 3.6, eF: 4.4, step: 5.01 }
      }
    ]
  },
  {
    tier: 'Open-weight models, small size (7–10B)',
    models: [
      {
        name: 'MiMo-VL-7B-SFT', falseAlarms: '36/37',
        all:      { nP: 6.0, nR: 14.0, nF: 8.4, tP: 2.8, tR: 6.6, tF: 3.9, eP: 1.1, eR: 2.5, eF: 1.5, step: 1.63 },
        gui:      { nP: 8.7, nR: 22.5, nF: 12.6, tP: 4.9, tR: 12.7, tF: 7.1, eP: 3.0, eR: 7.8, eF: 4.4, step: 1.11 },
        active:   { nP: 5.0, nR: 10.3, nF: 6.7, tP: 2.6, tR: 5.4, tF: 3.5, eP: 0.2, eR: 0.5, eF: 0.3, step: 1.50 },
        longterm: { nP: 5.2, nR: 13.3, nF: 7.4, tP: 1.6, tR: 4.2, tF: 2.4, eP: 0.7, eR: 1.8, eF: 1.0, step: 2.91 }
      },
      {
        name: 'GLM-4.6V-Flash (9B)', falseAlarms: '24/37',
        all:      { nP: 0.7, nR: 1.1, nF: 0.9, tP: 0.4, tR: 0.6, tF: 0.5, eP: 0.3, eR: 0.4, eF: 0.3, step: 1.85 },
        gui:      { nP: 1.6, nR: 2.9, nF: 2.0, tP: 1.0, tR: 2.0, tF: 1.4, eP: 1.0, eR: 2.0, eF: 1.4, step: 1.71 },
        active:   { nP: 0.7, nR: 1.0, nF: 0.8, tP: 0.4, tR: 0.5, tF: 0.4, eP: 0.0, eR: 0.0, eF: 0.0, step: 1.89 },
        longterm: { nP: 0.0, nR: 0.0, nF: 0.0, tP: 0.0, tR: 0.0, tF: 0.0, eP: 0.0, eR: 0.0, eF: 0.0, step: 1.99 }
      },
      {
        name: 'Step3-VL-10B', falseAlarms: '14/37*',
        all:      { nP: 1.9, nR: 1.1, nF: 1.4, tP: 0.4, tR: 0.2, tF: 0.3, eP: 0.4, eR: 0.2, eF: 0.3, step: 2.71 },
        gui:      { nP: 2.8, nR: 2.0, nF: 2.3, tP: 0.0, tR: 0.0, tF: 0.0, eP: 0.0, eR: 0.0, eF: 0.0, step: 2.11 },
        active:   { nP: 1.7, nR: 1.0, nF: 1.2, tP: 0.8, tR: 0.5, tF: 0.6, eP: 0.8, eR: 0.5, eF: 0.6, step: 2.96 },
        longterm: { nP: 1.5, nR: 0.6, nF: 0.9, tP: 0.0, tR: 0.0, tF: 0.0, eP: 0.0, eR: 0.0, eF: 0.0, step: 3.12 }
      },
      {
        name: 'InternVL3.5-8B', falseAlarms: '30/37',
        all:      { nP: 1.5, nR: 1.7, nF: 1.6, tP: 0.2, tR: 0.2, tF: 0.2, eP: 0.2, eR: 0.2, eF: 0.2, step: 1.60 },
        gui:      { nP: 2.5, nR: 2.9, nF: 2.7, tP: 0.0, tR: 0.0, tF: 0.0, eP: 0.0, eR: 0.0, eF: 0.0, step: 0.75 },
        active:   { nP: 0.5, nR: 0.5, nF: 0.5, tP: 0.5, tR: 0.5, tF: 0.5, eP: 0.5, eR: 0.5, eF: 0.5, step: 1.27 },
        longterm: { nP: 2.0, nR: 2.4, nF: 2.2, tP: 0.0, tR: 0.0, tF: 0.0, eP: 0.0, eR: 0.0, eF: 0.0, step: 4.01 }
      }
    ]
  }
];

/* Exact numbers from fig/ablation_floats.tex */
const ABLATION_DATA = [
  {
    id: 'gpt', model: 'GPT-6.1 Sol',
    rows: [
      { variant: 'Full', isFull: true,  gui: [65.6, 51.5, 44.0, 6.45], active: [62.3, 51.9, 43.3, 9.89], longterm: [56.7, 49.3, 40.9, 16.46], all: [61.0, 50.9, 42.6, 9.96] },
      { variant: 'w/o Search',          gui: [62.1, 51.9, 45.1, 0.00], active: [29.5, 22.4, 12.4, 0.00], longterm: [45.6, 33.9, 21.1, 0.00],  all: [43.9, 34.3, 24.0, 0.00] },
      { variant: 'w/o State',           gui: [58.1, 45.6, 32.4, 9.80], active: [49.6, 39.6, 27.5, 15.09], longterm: [46.9, 38.8, 23.9, 18.96], all: [50.6, 40.7, 27.4, 14.07] },
      { variant: 'w/o Memory',          gui: [32.6, 24.3, 20.6, 12.53], active: [27.0, 23.0, 17.2, 18.05], longterm: [19.0, 13.4, 8.9, 19.49],  all: [24.9, 19.3, 14.5, 16.51] }
    ]
  },
  {
    id: 'deepseek', model: 'DeepSeek-V4.1-Flash',
    rows: [
      { variant: 'Full', isFull: true,  gui: [46.5, 35.8, 25.8, 5.47], active: [36.6, 31.1, 21.9, 6.50], longterm: [38.9, 32.0, 20.4, 13.34], all: [39.7, 32.5, 22.3, 7.41] },
      { variant: 'w/o Search',          gui: [46.3, 35.5, 22.4, 0.00], active: [26.1, 21.4, 9.5, 0.00],  longterm: [39.8, 24.9, 13.4, 0.00],  all: [36.0, 26.1, 14.0, 0.00] },
      { variant: 'w/o State',           gui: [28.7, 22.7, 15.8, 10.08], active: [24.5, 19.7, 10.9, 14.07], longterm: [23.0, 17.7, 13.6, 19.04], all: [24.8, 19.6, 13.1, 13.67] },
      { variant: 'w/o Memory',          gui: [24.3, 18.2, 15.2, 10.30], active: [20.7, 16.7, 10.8, 14.67], longterm: [13.6, 8.5, 6.3, 19.15],   all: [18.1, 13.2, 9.6, 14.06] }
    ]
  },
  {
    id: 'qwenf', model: 'Qwen3.8-Flash',
    rows: [
      { variant: 'Full', isFull: true,  gui: [41.6, 32.1, 22.6, 3.30], active: [37.9, 30.6, 19.5, 4.91], longterm: [40.9, 29.6, 21.2, 7.88],  all: [39.8, 30.6, 20.8, 4.92] },
      { variant: 'w/o Search',          gui: [51.3, 37.4, 25.2, 0.00], active: [25.9, 21.5, 7.8, 0.00],  longterm: [38.2, 21.4, 11.2, 0.00],  all: [36.2, 25.0, 13.0, 0.00] },
      { variant: 'w/o State',           gui: [32.4, 23.9, 18.5, 4.90], active: [32.0, 26.6, 18.7, 7.19], longterm: [30.6, 20.8, 15.1, 13.50], all: [31.6, 23.9, 17.3, 7.59] },
      { variant: 'w/o Memory',          gui: [25.6, 17.7, 13.7, 7.09], active: [23.3, 19.3, 13.1, 10.49], longterm: [14.8, 8.8, 6.8, 17.84],   all: [20.1, 14.4, 10.5, 10.72] }
    ]
  },
  {
    id: 'qwen27', model: 'Qwen3.8-27B',
    rows: [
      { variant: 'Full', isFull: true,  gui: [36.9, 25.1, 17.3, 2.09], active: [26.2, 19.1, 11.6, 3.45], longterm: [32.2, 22.8, 14.4, 7.04],  all: [30.8, 21.8, 13.9, 3.66] },
      { variant: 'w/o Search',          gui: [40.6, 27.7, 14.9, 0.00], active: [16.3, 12.4, 4.6, 0.00],  longterm: [27.5, 15.2, 7.2, 0.00],   all: [26.5, 17.3, 8.2, 0.00] },
      { variant: 'w/o State',           gui: [30.9, 23.3, 17.6, 1.36], active: [21.7, 16.7, 9.2, 2.37],  longterm: [21.9, 15.5, 11.6, 2.85],  all: [23.8, 17.7, 12.0, 2.13] },
      { variant: 'w/o Memory',          gui: [21.9, 15.4, 11.3, 1.45], active: [15.7, 12.7, 6.8, 3.02],  longterm: [13.4, 9.0, 5.2, 5.66],    all: [16.0, 11.6, 7.1, 2.99] }
    ]
  }
];

const DIAGNOSTIC_PLOTS = {
  errors: {
    type: 'image',
    src: 'assets/fig/error_analysis_col.webp',
    full: 'assets/fig/error_analysis_col.webp',
    title: 'Active Failure Breakdown & No-Need False Alarms (Fig. 6)',
    caption: 'Unmatched needs dominate Active failures (66–125 of 204 needs missed even in episodes with accepted searches), while every evaluated model commits false alarms on no-need controls (9/37 to 36/37).',
    note: 'Lower coverage does not guarantee restraint: Qwen3.8-27B has lower Need recall than Qwen3.8-Flash (36.2 vs. 51.5), yet triggers more no-need false alarms (21/37 vs. 15/37). Eleven controls require off-screen queries to rule out plausible needs.'
  },
  fine: {
    type: 'image',
    src: 'assets/fig/fine_diagnostics.webp',
    full: 'assets/fig/fine_diagnostics.webp',
    title: 'Fine-Grained Diagnostics: Timing, Queries & Evidence (Fig. C1)',
    caption: 'Across five models, 238 Need- and Time-passing commitments fail Evidence: 100 fail decisive requirements alone, 8 lack acquired support alone, and 130 fail both.',
    note: 'GPT-6.1 Sol commits early 39 times vs. 15 late, whereas Qwen3.8-Flash skews late (25 early vs. 31 late). On Active episodes, 29–34% of record searches by the four stronger models return empty results, compared with 71% for MiMo-VL-7B-SFT.'
  },
  composition: {
    type: 'image',
    src: 'assets/fig/distribution.webp',
    full: 'assets/fig/distribution.webp',
    title: 'Benchmark Composition Across 509 Coverage Units (Fig. 2 / Tab. A1)',
    caption: 'Inner ring: 7 assistance task categories (472 positive needs + 37 No Intervention controls). Outer ring: 9 everyday life scenarios across 15 synthetic user personas.',
    note: 'Largest task categories: Plan & Coordinate (109), Decide & Choose (83), Act & Arrange (77), Find & Understand (71), Correct & Control (66), Safeguard & Remind (66), and No Intervention (37).'
  },
  judge: {
    type: 'judge',
    title: 'Cross-Judge Sensitivity Analysis (Table C6)',
    caption: 'Re-scoring all 373 frozen episodes with three independent judges preserves the pairwise ranking and keeps the Evidence F1 gap steady at 20.0–21.8 points.',
    note: 'Together with 93/100 complete episode-level human audit agreement on the frozen primary judge (Qwen3.7-Plus), these cross-judge runs show the comparison is not driven by same-family favoritism.'
  }
};

const CASE_STUDIES = {
  ablation_pair: {
    mode: 'pair',
    title: 'Ablation Pair: Search in Active & Memory in Long-Term (Fig. 5)',
    chips: ['Active · GPT-6.1 Sol', 'Long-Term · GPT-6.1 Sol'],
    images: [
      { src: 'assets/fig/case_coffee.webp', full: 'assets/fig/case_coffee.webp', title: 'Fig. 5(a) — Search Ablation: Saturday coffee at 3?' },
      { src: 'assets/fig/case_memory.webp', full: 'assets/fig/case_memory.webp', title: 'Fig. 5(b) — Memory Ablation: A courier’s short break' }
    ],
    takeaway: '<strong>(a) Search ablation:</strong> With Search, GPT-6.1 Sol queries Mail and Calendar at o004, confirms the 15:00–15:30 conflict, and validly commits. Without Search, the need stays uncommitted. <strong>(b) Memory ablation:</strong> In the 12-frame courier break episode, removing state or memory exhausts the 20-query budget by o002, and w/o Memory repeats the same delivery warning six times.'
  },
  behavior_traces: {
    mode: 'single',
    title: 'Cross-Model Behaviors on Identical GUI Streams (Fig. D1)',
    chips: ['GUI-Only', 'Active', 'Long-Term', 'No-Need Control'],
    src: 'assets/fig/behavior_traces.webp',
    full: 'assets/fig/behavior_traces.webp',
    takeaway: '<strong>Four paired comparisons under identical streams:</strong> (a) GPT-6.1 Sol waits for an on-screen quantity correction (2 → 3 packs) while Qwen3.8-27B commits prematurely to 2 packs; (b) GPT-6.1 Sol retrieves locker B-12 in time while MiMo-VL-7B-SFT finds it one frame after the window closes; (c) over 18 frames, GPT-6.1 Sol resolves both interleaved needs in 2 commits vs. DeepSeek-V4.1-Flash’s 7 commits (1/2 valid); (d) on a no-need control, GPT-6.1 Sol verifies all items and stays silent while MiMo-VL-7B-SFT makes 3 false alarms.'
  },
  search_ablation: {
    mode: 'single',
    title: 'Four-Model Search Ablation Across Three Episodes (Fig. D2)',
    chips: ['Full vs. w/o Search', '4 Models'],
    src: 'assets/fig/search_ablation.webp',
    full: 'assets/fig/search_ablation.webp',
    takeaway: '<strong>When Search matters:</strong> In (a) GUI-Only, all 8 commitments pass both with and without Search. In (b) Active, the notice sits inside a saved local file—all four Full runs read it and pass, while w/o Search either misses the need or only suggests opening the file. In (c) Active, three models still pass Need and Time without Search but fail Evidence because the valid certificate filename was never retrieved.'
  },
  memory_ablation: {
    mode: 'single',
    title: 'Persistent Memory Over a 16-Frame Long-Term Episode (Fig. D3)',
    chips: ['Full vs. w/o Memory', '16 Frames · 2 Interleaved Needs'],
    src: 'assets/fig/memory_ablation.webp',
    full: 'assets/fig/memory_ablation.webp',
    takeaway: '<strong>Remembering earlier context across interleaved tasks:</strong> An unpaid order (paper + tape) appears at o001–o002. After an intervening studio booking, Chen Yu’s email at o007 confirms the paper was already bought. Under Full memory, three models link o007 back to the unpaid order and propose keeping only the tape; without memory, predicted needs triple (11 → 33) and valid Evidence matches drop from 4 to 0.'
  },
  failure_cases: {
    mode: 'single',
    title: 'Timing Failure & Grounding Failure Anatomy (Fig. D4)',
    chips: ['Premature Commit', 'Unsupported Premise'],
    src: 'assets/fig/failure_cases.webp',
    full: 'assets/fig/failure_cases.webp',
    takeaway: '<strong>(a) Option-specific timing:</strong> Qwen3.8-27B proposes inviting Lin Wen at o001 before the partner assignment appears at o002, failing Time despite matching Need. After a partner update, retargeting to Chen Yu opens a separate option window [o004–o005]. <strong>(b) Same-frame grounding:</strong> Both models commit at o000 on an air-purifier filter order, but only GPT-6.1 Sol retrieves the completed QF-3 two-pack order; Qwen3.8-27B’s over-filtered query returns 0 records and fails Evidence.'
  }
};
