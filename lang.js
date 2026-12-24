(function () {
  'use strict';

  // English lives in index.html. To change the Chinese, edit the text below;
  // each key matches a data-i18n attribute in index.html.
  var zh = {
    nav_about: '關於我',
    nav_experience: '工作經歷',
    nav_education: '學歷',
    nav_activities: '活動',
    nav_projects: '專案',
    nav_contact: '聯絡',
    nav_menu: '選單',
    eyebrow: '成功大學 · 研究生',
    name: '劉淯善',
    skill_programming: '程式語言',
    skill_ml: '機器學習與資料',
    skill_systems: '系統與嵌入式',
    skill_finance: '金融與研究',
    skill_languages: '語言能力',
    skill_interests: '興趣',
    tag_kernel: 'Linux 核心模組',
    tag_equity: '個股研究',
    tag_industry: '產業分析',
    tag_mandarin: '中文（母語）',
    tag_english: '英文（TOEIC 700+）',
    tag_hiking: '登山',
    tag_cycling: '騎自行車',
    tag_traveling: '旅行',
    about: '關於我',
    about_1: '我是劉淯善。我對新事物充滿好奇，喜歡學習、探索，也樂於接受新的挑戰。',
    about_2: '目前就讀成功大學電機工程學系碩士班，主要專注於機器學習與資料庫，未來希望從事 AI、軟體或韌體開發。研究所期間，我修習了機器學習、AI 部署等相關課程，並透過實作專案累積經驗。',
    about_3: '為了了解自己部署的服務底層如何運作，我也做更接近系統的 side project：改進 Linux kernel 內 HTTP server 的效能，以及用 STM32 開發防遺失裝置，從接線、韌體到 Android App 都自己完成。',
    about_4: '課業之外，我對產業與個股研究很有興趣。半導體業的工作經驗讓我能從實務角度看產業趨勢，對投資的興趣也讓我開始接觸交易與 IPO 研究。',
    about_5: '學習和研究之餘，我喜歡動起來。大學時曾擔任登山社幹部，參與登山活動與社務運作；我也喜歡騎自行車，享受運動帶來的快樂與自由。',
    experience: '工作經歷',
    mxic: '旺宏電子',
    mxic_role: '擴散設備工程師',
    mxic_desc: '主要負責設備維護與管理，包括例行保養、故障排除與功能改善，並參與製程優化、設備穩定性與降低成本等專案，與跨部門團隊合作，提升設備效能與生產效率。',
    mxic_1: '<strong>廠級的設備體質增強計畫</strong>：優化設備 PM 流程，並與自動化部門合作建立製程監測系統，精準掌握保養時程並降低非預期停機。提升 Key Product 良率 2%，每年約省下新台幣 1,000 萬元，每月機台使用率達 90% 以上。',
    mxic_2: '<strong>石英耗材再生與成本優化專案</strong>：透過重複性實驗與良率驗證，建立石英耗材厚度標準與檢測 SOP，將單次拋棄改為依厚度判斷是否續用。每月節省約新台幣 30 萬元（15%）的採購支出。',
    education: '學歷',
    ncku: '成功大學',
    ncku_role: '電機工程學系碩士班',
    ncku_desc: '研究所期間主要專注於機器學習與軟體開發，深入學習深度學習演算法的核心原理，以及模型壓縮、效能優化與模型部署等實務技術。此外，因對金融市場有高度興趣，也修習投資銀行與投資策略相關課程，學習 IPO 分析、企業評價及金融市場相關知識。',
    ncku_1: '<strong>成大 AI 攻頂計畫</strong>（2026.02 – 至今）：與光電所、工科所合作，針對太陽能板材料進行跨領域研究。',
    ncku_2: '<strong>代謝體與癌症關聯性預測平台</strong>（2025.12 – 2026.06）：以機器學習為基礎，用於癌症研究的代謝體篩選平台。',
    ncku_3: '<strong>UAV 語意分割競賽</strong>：以深度學習模型分割空拍影像，在 69 隊中獲得第 4 名。',
    tku: '淡江大學',
    tku_role: '航空與太空工程學系學士',
    tku_desc: '大學期間主要修習航太工程相關課程，涵蓋電子、控制系統與流體力學等領域，建立扎實的工程基礎，並培養分析與解決問題的能力。',
    tku_1: '<strong>綠能無人機之太陽能板電源量測系統</strong>，專題（2020）：以 Arduino 與 C++ 建置太陽能無人機電力量測系統，量測 MPPT 輸入／輸出電壓、電流與光照強度，分析太陽能轉換效率。',
    present_ncku: '2025.09 – 至今',
    present_tmba: '2026.07 – 至今',
    activities: '活動',
    tmba_role: '封測組 · 日月光個股研究',
    tmba_1: '撰寫日月光（ASE）個股研究報告，分析封測產業趨勢與競爭格局，並評估公司的成長動能與領先地位。',
    tmba_2: '延伸研究印能科技，評估其技術優勢、市場需求，以及先進翹曲解決方案帶來的成長潛力。',
    club: '淡江大學登山社',
    club_role: '嚮導長、檔案管理幹部',
    club_1: '帶領 4 次登山活動，負責行前準備、隊伍管理及突發狀況處理。',
    club_2: '規劃並執行登山社嚮導培訓，傳授登山技能，協助學弟妹成為能獨立帶隊的嚮導。',
    projects: '專案',
    filter_all: '全部',
    filter_systems: '系統與嵌入式',
    filter_ml: '機器學習與軟體',
    filter_research: '金融與個股研究',
    view_report: '查看報告 →',
    view_code: '查看程式碼 →',
    open_site: '<span class="live-dot"></span> 開啟網站 ↗',
    khttpd: 'kHTTPd：Linux Kernel HTTP Server 效能分析與改進',
    khttpd_desc: '分析並改進在 Linux kernel 內執行的 HTTP server。把 thread-per-connection 改成 CMWQ，以 ftrace 找出瓶頸，再加入以 RCU 保護的回應快取與 scatter-gather I/O。在 50 萬次請求的壓測下，總耗時從 8.2 秒降到 2.6 秒，吞吐量約為原本的 3.1 倍。',
    khttpd_stack: 'C · Linux 核心模組',
    race_title: '50 萬次請求，改進前後比一比',
    race_before: '原始版本，一條連線一個 thread',
    race_after: '改進後，CMWQ 加上快取與 scatter-gather I/O',
    race_note: '依我實測的 htstress 結果，以實際時間重播。',
    stm: '智慧防遺失提醒裝置',
    stm_desc: '以 STM32 整合藍牙模組與加速度計，開發類似 AirTag 的防遺失原型。結合藍牙訊號強度與移動狀態，區分物品是「遺忘」還是「被偷」，並發出不同的警示。獨立完成硬體接線、中斷驅動的韌體與 Android App。',
    sim_title: '拖曳手機或物品',
    sim_you: '你',
    sim_item: '物品',
    sim_distance: '距離',
    sim_rssi: '平均 RSSI',
    sim_motion: '物品狀態',
    sim_walk: '走遠',
    sim_steal: '偷走物品',
    sim_b1: '按下 B1',
    sim_reset: '重設',
    sim_note: '使用我韌體裡的模式規則與門檻。訊號為模擬值，以 2 倍速執行。',
    futex: 'futex_lab：Mutex、Condition Variable 與 PI Mutex',
    futex_desc: '直接以 Linux futex 與 C11 atomics 實作同步機制的練習專案。Mutex 會先短暫自旋，需要等待時才進入 kernel；PI mutex 則以優先權繼承避免優先權反轉。與夥伴共同完成，參考 jserv 老師的並行程式設計教材。',
    fx_title: '三個執行緒、一顆 CPU、一把鎖',
    fx_plain: '一般 mutex',
    fx_pi: 'PI mutex',
    fx_high: '高',
    fx_medium: '中',
    fx_low: '低',
    fx_time: '時間',
    fx_run: '執行中',
    fx_hold: '持有鎖並執行',
    fx_ready: '就緒，等 CPU',
    fx_wait: '等待鎖',
    fx_note: '依我的 test_pi.c 簡化。事件順序為真實順序，時間長度僅為示意。',
    dem: 'DEM Screener：代謝體與癌症關聯性預測平台',
    dem_desc: '以機器學習（AUC、Feature Importance、Fold Change 與統計顯著性檢定）從大量未驗證的代謝體資料中，優先篩選出可能與癌症相關的候選代謝體，縮小後續實驗驗證範圍。大幅節省研究人員數週的篩選時間，並降低逐一驗證的成本。',
    dem_stack: 'Python · scikit-learn · Django',
    uav: 'UAV 語意分割競賽',
    uav_desc: '建立深度學習語意分割模型，辨識無人機空拍影像中的樹木、道路、建築物及車輛等物件，在 69 隊中獲得 private leaderboard 第 4 名。',
    uav_stack: 'Python · 深度學習',
    summit: '成大 AI 攻頂計畫',
    summit_desc: '與光電所、工科所合作，針對鈣鈦礦、矽晶等太陽能板材料進行跨領域研究，預測不同分子結構的材料在特定環境條件（日照、濕度、能見度、溫度等）下的效能表現。',
    summit_stack: 'Python · scikit-learn · 進行中',
    ase: '日月光投控（3711.TW）個股研究報告',
    ase_desc: '日月光投控的個股研究報告，內容涵蓋半導體封測產業、公司的競爭優勢與成長動能。',
    apt: '印能科技（7734.TWO）個股研究報告',
    apt_desc: '印能科技的個股研究報告，內容涵蓋產業概況、公司的競爭優勢與成長動能。',
    contact: '聯絡',
    label_filter: '專案分類',
    label_phone: '手機位置',
    label_item: '物品位置',
    label_lock: '鎖的種類'
  };
  var titles = { en: document.title, zh: '劉淯善 — 個人作品集' };
  var english = {};
  var toggle = document.getElementById('langToggle');

  function apply(lang) {
    window.siteLang = lang;
    document.documentElement.lang = lang === 'zh' ? 'zh-Hant' : 'en';
    document.title = titles[lang];
    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      var key = el.getAttribute('data-i18n');
      if (!(key in english)) english[key] = el.innerHTML;
      el.innerHTML = lang === 'zh' ? zh[key] : english[key];
    });
    document.querySelectorAll('[data-i18n-label]').forEach(function (el) {
      var key = el.getAttribute('data-i18n-label');
      if (!(key in english)) english[key] = el.getAttribute('aria-label');
      el.setAttribute('aria-label', lang === 'zh' ? zh[key] : english[key]);
    });
    toggle.textContent = lang === 'zh' ? 'EN' : '中文';
    toggle.lang = lang === 'zh' ? 'en' : 'zh-Hant';
    toggle.setAttribute('aria-label', lang === 'zh' ? 'Switch to English' : '切換到中文');
    document.dispatchEvent(new Event('langchange'));
  }

  // ?lang=zh or ?lang=en in the link wins, then the last choice, then the browser language
  function firstLang() {
    var asked = new URLSearchParams(location.search).get('lang');
    if (asked === 'zh' || asked === 'en') return asked;
    try {
      var saved = localStorage.getItem('lang');
      if (saved === 'zh' || saved === 'en') return saved;
    } catch (e) { /* storage can be blocked */ }
    return /^zh/i.test(navigator.language || '') ? 'zh' : 'en';
  }

  toggle.addEventListener('click', function () {
    var next = window.siteLang === 'zh' ? 'en' : 'zh';
    try { localStorage.setItem('lang', next); } catch (e) { /* storage can be blocked */ }
    apply(next);
  });

  apply(firstLang());
})();
