export const PROFILE = {
  heightCm: 170,
  startWeightKg: 83.0,
  startBmi: 28.7,
  target12wKg: 76.0,
  target12wRange: '76.0 至 78.0 kg',
  finalGoalRange: '65 至 70 kg (體脂 12 至 15%)',
  weeklyLossRate: '0.4 至 0.6 kg / 週',
  equipment: '徒手、5 kg 啞鈴 x 2、10 kg 啞鈴 x 1 (無臥推椅)',
  cardioPref: '游泳、騎腳踏車為主力 (兼顧下肢訓練)；跑步無痛漸進',
  ankleNote: '腳踝內側韌帶 (三角韌帶) 舊傷：每次重訓前必做 3 分鐘護踝熱身，執行紅綠燈無痛管控。',
  dailyTargets: {
    kcalMin: 1850,
    kcalMax: 1950,
    kcalGoal: 1900,
    proteinMin: 130,
    proteinMax: 145,
    proteinGoal: 135,
    fatRange: '50 至 60 g',
    carbRange: '190 至 210 g',
    waterGoalMl: 2750,
    waterRange: '2,500 至 3,000 ml',
    stepsRange: '8,000 至 10,000 步'
  }
};

export const DAY_LABELS = ['週一', '週二', '週三', '週四', '週五', '週六', '週日'];

export const ANKLE_RULES = [
  {
    level: 'green',
    name: '綠燈 (0 至 1 分無痛)',
    symptom: '平常與運動中完全無痛、隔天起床無腫脹緊繃。',
    action: '照課表完整執行，重訓前確實完成 3 分鐘護踝熱身，有氧嚴守護踝原則。'
  },
  {
    level: 'yellow',
    name: '黃燈 (2 分微緊痠脹)',
    symptom: '內側韌帶出現輕微緊繃、發熱或隱約存在感，但未達明顯疼痛。',
    action: '立刻取消跑步改游泳或低阻騎車；重訓將站姿動作全改坐姿或仰臥 (地板胸推/飛鳥、坐姿肩推/彎舉、仰臥三頭伸展與躺姿核心)，伏地挺身與棒式改跪姿，組數減 20%。'
  },
  {
    level: 'red',
    name: '紅燈 (3 分以上或隔天微腫)',
    symptom: '當下痛感達 3/10 以上，或隔天早起踩地內踝緊痛、外觀微腫。',
    action: '立即停止所有站姿負重與跑步，僅保留仰臥或坐姿上肢與躺姿核心；抬高冰敷或尋求物理治療評估，連續 48 小時完全無痛後才降階恢復。'
  }
];

export const ANKLE_WARMUP = [
  {
    id: 'wu-calf',
    name: '慢速雙腳墊腳尖',
    load: '徒手',
    sets: 1,
    reps: '15 次',
    tempo: '上 2 秒 / 停 1 秒 / 下 3 秒',
    timerSec: 0,
    cues: '赤腳站立與骨盆同寬，重心壓在第一與第二趾球上慢推慢放，喚醒脛後肌穩定內側足弓。',
    mistakes: '避免腳踝外翻成鐮刀腳、避免彈跳上下、避免膝蓋往後鎖死。',
    ankleTip: '若頂端內踝微緊，將踮起幅度降至 70% 或改坐姿墊腳尖。'
  },
  {
    id: 'wu-shortfoot',
    name: '縮足運動 (足弓拱起)',
    load: '徒手',
    sets: 1,
    reps: '每腳 10 次 x 停 5 秒',
    tempo: '收緊 5 秒 / 放鬆 2 秒',
    timerSec: 0,
    cues: '腳趾放鬆平貼地面不捲曲，想像把大拇趾球往腳跟方向吸近，感覺足底內側自然拱起。',
    mistakes: '避免五根腳趾用力抓地、避免大拇趾球離地翹起、避免膝蓋大幅晃動。',
    ankleTip: '零衝擊且直接訓練內側支撐，預防站姿俯身飛鳥、步行與有氧時足弓內塌。'
  },
  {
    id: 'wu-balance',
    name: '單腳靜態平衡',
    load: '徒手 (手扶牆備用)',
    sets: 2,
    reps: '每腳 30 秒',
    tempo: '穩定呼吸',
    timerSec: 30,
    cues: '先啟動縮足讓足底三點踩穩再抬起對側腳，視線看前方固定點，保持骨盆水平。',
    mistakes: '避免支撐腳足弓瞬間塌陷、避免骨盆歪斜、避免腳趾死命抓地。',
    ankleTip: '舊傷腳初期不穩時改每腳 15 秒，手指輕扶牆面輔助。'
  },
  {
    id: 'wu-mobility',
    name: '腳踝無痛畫圓與靠牆膝碰牆',
    load: '徒手',
    sets: 1,
    reps: '雙向各 10 圈 + 推牆 8 次',
    tempo: '慢速無痛範圍',
    timerSec: 0,
    cues: '固定小腿用腳掌畫最大無痛圓；靠牆前推時腳跟絕不離地，膝蓋對齊第二腳趾輕觸牆面。',
    mistakes: '避免膝蓋往內側偏斜、避免腳跟偷離地、避免硬越過卡點痛點。',
    ankleTip: '若前側有夾擠感，縮小腳尖離牆距離並減少次數。'
  }
];

export const PHASES = [
  {
    id: 1,
    weeks: [1, 2, 3, 4],
    title: 'Phase 1 (第 1 至 4 週): 打底與姿勢建立期',
    goal: '消除初期水腫，目標降至 80.5 至 81.0 kg，建立胸、肩 (含肩後束防圓肩)、二頭、三頭與純核心標準發力。',
    restGuide: '主項組休 60 秒，核心組休 45 秒',
    overload: '主攻上肢啞鈴與純核心，下肢交給週二／週六騎車與游泳有氧負責，全程嚴守慢離心與護踝原則。'
  },
  {
    id: 2,
    weeks: [5, 6, 7, 8],
    title: 'Phase 2 (第 5 至 8 週): 增量與離心控制期',
    goal: '穩定推進至 78.0 至 79.0 kg，腰圍累計減 4 至 5 cm，5 kg x 2 與 10 kg x 1 啞鈴穩控 3 秒慢離心＋頂停。',
    restGuide: '組間休息縮短至 45 秒',
    overload: '上肢主項增至 4 組並強制 3 秒慢離心與頂峰停頓，導入肩推＋側平舉超級組、單手 10 kg 集中彎舉與 5 kg 負重死蟲。'
  },
  {
    id: 3,
    weeks: [9, 10, 11, 12],
    title: 'Phase 3 (第 9 至 12 週): 上肢高密度超級組＋核心強化期',
    goal: '完成 12 週目標 76.0 至 77.5 kg，腰圍減 5 至 8 cm，縮腹可見上腹輪廓並雕塑立體胸肩手臂線條。',
    restGuide: '配對間休 <= 10 秒，完成一對組間休 45 秒',
    overload: '全面採 A/B 配對超級組與拮抗配對 (胸飛鳥＋後三角、二頭＋三頭充血)，搭配空心支撐、負重捲腹與慢速對角登山者。'
  }
];

export const CORE_TUTORIAL_VIDEOS = {
  birdDog: {
    url: 'https://www.youtube.com/watch?v=Eb9DP2Teu5U',
    title: 'Coach Hank | McGill Big 3 骨盆穩定教學'
  },
  deadBug: {
    url: 'https://www.youtube.com/watch?v=jQrXmr8s8-Y',
    title: '女力健身 Nuli | 防下背痛死蟲式教學'
  },
  crunch: {
    url: 'https://www.youtube.com/watch?v=LDL_ijTBQIw',
    title: '物理治療師 | 改善捲腹脖子痠與下背痛'
  },
  heelTouch: {
    url: 'https://www.youtube.com/watch?v=W5WUHZJw7lI',
    title: 'Heel Touches 側捲腹標準示範'
  },
  reverseCrunch: {
    url: 'https://www.youtube.com/watch?v=fhrkw1aaP8k',
    title: 'ATHLEAN-X | 物理治療師下腹反向捲腹糾錯'
  },
  plank: {
    url: 'https://www.youtube.com/watch?v=fkjglpAWEHs',
    title: 'Squat University | 高張力標準棒式教學'
  },
  sidePlank: {
    url: 'https://www.youtube.com/watch?v=scPAocp-KtA',
    title: 'Side Plank 側棒式標準對齊教學'
  },
  suitcaseHold: {
    url: 'https://www.youtube.com/watch?v=LJaq4BS7KpE',
    title: 'Squat University | Suitcase Carry 側腹抗側屈'
  }
};

// =========================================================================
// NEW v18 Strength A & B (Chest + Shoulders + Biceps + Triceps + Pure Core)
// Uses fresh IDs (p[1-3]-ua*, p[1-3]-ub*) so legacy Gist history never collides
// =========================================================================

function getStrengthA(phase) {
  if (phase === 1) {
    return [
      {
        id: 'p1-ua1',
        code: 'A1',
        name: '地板啞鈴胸推',
        load: '5 kg x 2',
        sets: 3,
        reps: '12 至 15 次',
        tempo: '3-1-1 慢離心',
        restSec: 60,
        timerSec: 0,
        cues: '仰臥屈膝平踩地面，肩胛骨微收貼地，手肘與身體夾角約 45 度花 3 秒慢放至上臂輕觸地停 1 秒，再垂直推起。',
        mistakes: '避免手肘張成 90 度壓迫肩膀、避免砸地反彈、避免下背過度拱起。',
        ankleTip: '仰臥完全零腳踝壓力，專注胸肌慢離心控制。'
      },
      {
        id: 'p1-ua2',
        code: 'A2',
        name: '雙手 10 kg 窄距夾胸推 / 伏地挺身',
        load: '10 kg x 1 雙手合捧 或 徒手伏地挺身',
        sets: 3,
        reps: '10 至 14 次',
        tempo: '3-1-1',
        restSec: 60,
        timerSec: 0,
        cues: '仰臥雙手用力向中間夾緊單顆 10 kg 啞鈴於胸口正上方推起 (補足胸肌張力)；或改做標準／上斜伏地挺身，手肘收 45 度。',
        mistakes: '避免夾胸推只輕拿未向內擠壓、避免伏地挺身先塌腰、避免手肘外張 90 度。',
        ankleTip: '夾胸推為仰臥零負擔；伏地挺身若腳尖撐地微緊，改跪姿或直接做 10 kg 夾胸推。'
      },
      {
        id: 'p1-ua3',
        code: 'A3',
        name: '坐姿啞鈴肩推',
        load: '5 kg x 2',
        sets: 3,
        reps: '10 至 12 次',
        tempo: '2-0-1',
        restSec: 60,
        timerSec: 0,
        cues: '坐於穩固椅面或床沿，肋骨下壓核心收緊，手肘略往前收約 20 至 30 度，吐氣垂直上推至頭頂不鎖死。',
        mistakes: '避免腰往後仰助推、避免聳肩靠近耳朵、避免手肘往正兩側打開造成肩夾擠。',
        ankleTip: '坐姿零腳踝負荷，全程雙腳平踩地面。'
      },
      {
        id: 'p1-ua4',
        code: 'A4',
        name: '啞鈴側平舉',
        load: '5 kg x 2',
        sets: 3,
        reps: '12 至 15 次',
        tempo: '上 1 秒微停 / 下放 2 秒不聳肩',
        restSec: 60,
        timerSec: 0,
        cues: '建議坐姿執行最防借力；沉肩收腹、手肘微彎 15 至 20 度，用手肘引導往斜前方 20 至 30 度平舉至與肩同高微停 1 秒，再慢放 2 秒。',
        mistakes: '避免聳肩用斜方肌拉起、避免身體晃動甩重、避免舉高過肩或手腕高於手肘。',
        ankleTip: '坐姿執行完全零腳踝負擔；若 5 kg 末段偏重可微加大屈肘縮短力臂。'
      },
      {
        id: 'p1-ua5',
        code: 'A5',
        name: '雙手過頭啞鈴三頭屈伸',
        load: '10 kg x 1 雙手捧 或 單手 5 kg',
        sets: 3,
        reps: '12 至 15 次',
        tempo: '2-1-1',
        restSec: 60,
        timerSec: 0,
        cues: '坐姿核心鎖緊不挺腰，雙手合捧 10 kg 啞鈴內側舉過頭頂，手肘貼耳不外張，慢放至腦後充分拉伸三頭長頭再推直。',
        mistakes: '避免手肘往兩側大幅外開、避免腰椎反弓頂肚子、避免下放太快撞頸後。',
        ankleTip: '坐姿零腳踝壓力；若肩活動度偏緊可直接改單手 5 kg 交替執行。'
      },
      {
        id: 'p1-ua6',
        code: 'A6',
        name: '死蟲式 (徒手核心)',
        load: '徒手',
        sets: 3,
        reps: '每邊 8 至 10 次',
        tempo: '慢速 3 秒延伸',
        restSec: 45,
        timerSec: 0,
        cues: '骨盆後傾把下背死壓在墊子上，緩慢伸展對側手腳並吐氣，下背絕不離地。',
        mistakes: '避免下背騰空代償、避免速度太快用甩的、避免下巴後仰抬頭。',
        ankleTip: '仰臥零風險；初學可先屈膝腳跟輕點地降階。',
        videoUrl: CORE_TUTORIAL_VIDEOS.deadBug.url,
        videoTitle: CORE_TUTORIAL_VIDEOS.deadBug.title
      },
      {
        id: 'p1-ua7',
        code: 'A7',
        name: '肘撐棒式 (徒手核心)',
        load: '徒手',
        sets: 3,
        reps: '30 至 40 秒',
        tempo: '骨盆微後傾 / 全程緊繃',
        restSec: 45,
        timerSec: 35,
        cues: '手肘在肩下、夾臀並微骨盆後傾，想像手肘往腳尖拉產生全身腹壁張力。',
        mistakes: '避免塌腰壓迫下背、避免屁股翹成倒 V、避免憋氣或抬頭看前方。',
        ankleTip: '若腳趾背屈讓內踝不適，改為跪姿棒式。',
        videoUrl: CORE_TUTORIAL_VIDEOS.plank.url,
        videoTitle: CORE_TUTORIAL_VIDEOS.plank.title
      }
    ];
  }
  if (phase === 2) {
    return [
      {
        id: 'p2-ua1',
        code: 'A1',
        name: '地板啞鈴胸推',
        load: '5 kg x 2',
        sets: 4,
        reps: '15 至 18 次',
        tempo: '3 秒慢下 / 底停 1 秒',
        restSec: 45,
        timerSec: 0,
        cues: '延長 3 秒慢離心並在手肘輕觸地板時停滿 1 秒消除反彈，再用胸肌穩定推起。',
        mistakes: '避免手肘外張 90 度、避免偷快下放、避免肩胛骨鬆散。',
        ankleTip: '仰臥零腳踝壓力。'
      },
      {
        id: 'p2-ua2',
        code: 'A2',
        name: '慢離心標準伏地挺身 / 雙手 10 kg 夾胸推',
        load: '徒手 或 10 kg x 1',
        sets: 4,
        reps: '12 至 15 次',
        tempo: '3 秒慢下 / 底停 1 秒',
        restSec: 45,
        timerSec: 0,
        cues: '每下控制 3 秒慢放，胸口近地停 1 秒再爆發推起；或採仰臥雙手互壓 10 kg 窄距夾胸推維持高張力。',
        mistakes: '避免先塌腰再下胸、避免半程點頭、避免手肘外開。',
        ankleTip: '腳踝微緊時改跪姿伏地挺身或直接做仰臥 10 kg 夾胸推。'
      },
      {
        id: 'p2-ua3',
        code: 'A3',
        name: '坐姿啞鈴肩推＋側平舉超級組',
        load: '5 kg x 2',
        sets: 3,
        reps: '12 次肩推 + 12 次側平舉',
        tempo: '2-0-1 / 1-1-2',
        restSec: 45,
        timerSec: 0,
        cues: '完成 12 下坐姿肩推後不休直接接 12 下控制側平舉，沉肩微前傾不聳肩，完成後休 45 秒。',
        mistakes: '避免側平舉用身體晃動甩起、避免舉高過肩、避免肋骨外翻後仰。',
        ankleTip: '坐姿零腳踝負擔。'
      },
      {
        id: 'p2-ua4',
        code: 'A4',
        name: '雙手 10 kg 過頭三頭屈伸',
        load: '10 kg x 1',
        sets: 4,
        reps: '12 至 15 次',
        tempo: '2-1-1 (底停 1 秒)',
        restSec: 45,
        timerSec: 0,
        cues: '手肘貼耳不外張，腦後最低點確實停足 1 秒充分拉伸三頭長頭再吐氣伸直。',
        mistakes: '避免手肘外張變肩推、避免下背前挺、避免動作過快借慣性。',
        ankleTip: '坐姿零腳踝壓力；肩緊時改單手 5 kg 慢離心交替。'
      },
      {
        id: 'p2-ua5',
        code: 'A5',
        name: '負重死蟲式',
        load: '5 kg x 1 (雙手舉)',
        sets: 3,
        reps: '每邊 8 至 10 次',
        tempo: '3 秒慢伸',
        restSec: 45,
        timerSec: 0,
        cues: '雙手共握 5 kg 啞鈴舉於胸口上方微往頭頂帶，配合單腳緩慢下放，下背緊貼墊面。',
        mistakes: '避免腳一低腰就離地、避免啞鈴帶太後方拉扯肩膀、避免憋氣。',
        ankleTip: '仰臥安全，若下背難貼地先退回徒手死蟲。',
        videoUrl: CORE_TUTORIAL_VIDEOS.deadBug.url,
        videoTitle: CORE_TUTORIAL_VIDEOS.deadBug.title
      },
      {
        id: 'p2-ua6',
        code: 'A6',
        name: '動態棒式交替摸肩',
        load: '徒手',
        sets: 3,
        reps: '16 至 20 次總計',
        tempo: '2 秒穩定觸肩 / 骨盆不晃',
        restSec: 45,
        timerSec: 0,
        cues: '高棒式雙腳略寬增加穩定，慢速單手輕觸對側肩膀，骨盆想像放了一杯水絕不傾斜。',
        mistakes: '避免左右扭屁股、避免塌腰、避免速度太快靠慣性。',
        ankleTip: '若腳尖支撐不適，改跪姿摸肩一樣有效。'
      }
    ];
  }
  return [
    {
      id: 'p3-ua1',
      code: 'A1a',
      name: '慢離心伏地挺身 (配對 A1b)',
      load: '徒手 (標準或窄距)',
      sets: 4,
      reps: '12 至 15 次',
      tempo: '3-1-1',
      restSec: 45,
      timerSec: 0,
      cues: '身體如棒式繃緊、3 秒慢下胸口近地停 1 秒推起；完成後 <= 10 秒直接仰臥接 A1b 地板胸推。',
      mistakes: '避免先塌腰、避免手肘外開 90 度、避免低頭縮脖子。',
      ankleTip: '腳尖撐地若有壓迫改跪姿伏地挺身。'
    },
    {
      id: 'p3-ua2',
      code: 'A1b',
      name: '地板啞鈴胸推力竭補組 (配對 A1a)',
      load: '5 kg x 2',
      sets: 4,
      reps: '12 至 15 次',
      tempo: '3-1-1',
      restSec: 45,
      timerSec: 0,
      cues: '緊接伏地挺身後榨乾胸肌與前束張力，手肘 45 度輕觸地板停 1 秒再推起，完成一對休 45 秒。',
      mistakes: '避免疲勞後手肘砸地反彈、避免聳肩代償。',
      ankleTip: '仰臥零腳踝壓力。'
    },
    {
      id: 'p3-ua3',
      code: 'A2a',
      name: '坐姿啞鈴肩推 (配對 A2b)',
      load: '5 kg x 2',
      sets: 4,
      reps: '12 至 15 次',
      tempo: '2-0-1',
      restSec: 45,
      timerSec: 0,
      cues: '坐穩收腹壓低肋骨垂直上推，完成後 <= 10 秒直接接 A2b 啞鈴側平舉。',
      mistakes: '避免後仰借力、避免聳肩、避免憋氣。',
      ankleTip: '坐姿零腳踝風險。'
    },
    {
      id: 'p3-ua4',
      code: 'A2b',
      name: '啞鈴側平舉 (配對 A2a)',
      load: '5 kg x 2',
      sets: 4,
      reps: '12 至 15 次',
      tempo: '1-1-2',
      restSec: 45,
      timerSec: 0,
      cues: '不聳肩、手肘微彎往斜前外側平舉頂停 1 秒慢放 2 秒，完成一對休 45 秒。',
      mistakes: '避免身體甩動借力、避免手高過肩。',
      ankleTip: '坐姿執行零腳踝壓力。'
    },
    {
      id: 'p3-ua5',
      code: 'A3a',
      name: '雙手 10 kg 過頭三頭屈伸 (配對 A3b)',
      load: '10 kg x 1',
      sets: 4,
      reps: '15 次',
      tempo: '2-1-1',
      restSec: 45,
      timerSec: 0,
      cues: '手肘貼耳拉長三頭肌長頭並底停 1 秒，完成後 <= 10 秒直接仰臥拿同顆 10 kg 接 A3b。',
      mistakes: '避免手肘外開、避免挺腰代償。',
      ankleTip: '坐姿零腳踝負擔。'
    },
    {
      id: 'p3-ua6',
      code: 'A3b',
      name: '地板窄距夾胸推 (配對 A3a)',
      load: '10 kg x 1',
      sets: 4,
      reps: '12 至 15 次',
      tempo: '3-1-1',
      restSec: 45,
      timerSec: 0,
      cues: '仰臥雙手用力向內夾緊 10 kg 啞鈴，手肘貼身慢放至胸前再推直，同時補滿胸中縫與三頭充血，完成一對休 45 秒。',
      mistakes: '避免手未往內擠壓、避免下放過快。',
      ankleTip: '仰臥完全零腳踝負擔。'
    },
    {
      id: 'p3-ua7',
      code: 'A4a',
      name: '空心支撐 Hollow Body Hold (配對 A4b)',
      load: '徒手',
      sets: 4,
      reps: '25 至 35 秒',
      tempo: '等長緊繃',
      restSec: 45,
      timerSec: 30,
      cues: '下背死貼地面、肩胛離地、雙腿離地伸直 (若腰離地立刻屈膝一腳降階)，完成後接 A4b。',
      mistakes: '避免下背拱出空隙、避免脖子過度用力拉扯、避免憋氣。',
      ankleTip: '仰臥零腳踝壓力，高張力打造整片腹直肌。'
    },
    {
      id: 'p3-ua8',
      code: 'A4b',
      name: '啞鈴負重捲腹 (配對 A4a)',
      load: '5 kg x 1',
      sets: 4,
      reps: '12 至 15 次',
      tempo: '1-1-2',
      restSec: 45,
      timerSec: 0,
      cues: '雙手捧 5 kg 啞鈴往正上方天花板推舉，吐氣把肋骨捲向骨盆，肩胛離地即停 1 秒慢放，完成一對休 45 秒。',
      mistakes: '避免坐成仰臥起坐、避免下巴緊夾胸口拉脖子、避免猛甩啞鈴。',
      ankleTip: '仰臥安全，下背緊貼地面保護腰椎。',
      videoUrl: CORE_TUTORIAL_VIDEOS.crunch.url,
      videoTitle: CORE_TUTORIAL_VIDEOS.crunch.title
    }
  ];
}

function getStrengthB(phase) {
  if (phase === 1) {
    return [
      {
        id: 'p1-ub1',
        code: 'B1',
        name: '地板啞鈴飛鳥',
        load: '5 kg x 2',
        sets: 3,
        reps: '12 至 15 次',
        tempo: '3-1-1',
        restSec: 60,
        timerSec: 0,
        cues: '仰臥屈膝踩地、掌心相對、手肘微彎 15 至 20 度像抱大樹；花 3 秒畫弧展開至上臂輕觸地停 1 秒，再夾胸收合。',
        mistakes: '避免下放變成屈肘胸推、避免手肘打直鎖死、避免重砸地板靠反彈。',
        ankleTip: '仰臥零腳踝壓力，地板天然保護肩前囊不過度拉傷。'
      },
      {
        id: 'p1-ub2',
        code: 'B2',
        name: '站姿 / 坐姿啞鈴二頭彎舉',
        load: '5 kg x 2',
        sets: 3,
        reps: '12 至 15 次',
        tempo: '頂峰停 1 秒 / 慢放 3 秒',
        restSec: 60,
        timerSec: 0,
        cues: '大臂貼穩肋骨兩側不前甩，吐氣彎舉至肩前頂峰用力擠壓停 1 秒，再花 3 秒極慢速下放不借力甩腰。',
        mistakes: '避免腰部後仰借力甩起、避免手肘往前抬高變練前肩、避免自由落體下放。',
        ankleTip: '建議直接採坐姿執行，零腳踝負擔且完全鎖死身體不晃動。'
      },
      {
        id: 'p1-ub3',
        code: 'B3',
        name: '啞鈴錘式彎舉 Hammer Curl (或單手 10 kg 集中彎舉)',
        load: '5 kg x 2 (或單手 10 kg x 1)',
        sets: 3,
        reps: '12 至 15 次 (10 kg 集中彎舉 8 至 10 次)',
        tempo: '1-1-2',
        restSec: 60,
        timerSec: 0,
        cues: '錘式彎舉全程掌心相對、大拇指朝上補強二頭厚度與前臂；或坐姿單手 10 kg 大臂抵大腿內側做孤立集中彎舉。',
        mistakes: '避免聳肩借力、避免手腕向內勾曲、避免集中彎舉時大臂離開大腿。',
        ankleTip: '坐姿執行完全零腳踝壓力。'
      },
      {
        id: 'p1-ub4',
        code: 'B4',
        name: '仰臥地板啞鈴三頭伸展 Skull Crusher',
        load: '5 kg x 2',
        sets: 3,
        reps: '12 至 15 次',
        tempo: '3-0-1',
        restSec: 60,
        timerSec: 0,
        cues: '仰臥掌心相對，大臂垂直地面固定不動，慢放 3 秒將啞鈴帶至耳朵兩側上方 (絕不砸臉)，再伸直手肘推回。',
        mistakes: '避免手肘往兩側大幅張開、避免大臂跟著前後大擺盪、避免放太快撞額頭。',
        ankleTip: '仰臥零腳踝壓力，與週一過頭屈伸完美互補三頭肌。'
      },
      {
        id: 'p1-ub5',
        code: 'B5',
        name: '俯身啞鈴後三角飛鳥 (防圓肩)',
        load: '5 kg x 2',
        sets: 3,
        reps: '12 至 15 次',
        tempo: '1-1-2',
        restSec: 60,
        timerSec: 0,
        cues: '微屈膝髖鉸鏈俯身 (或採坐姿前傾胸貼大腿更護踝)，背打直沉肩，手肘微彎往斜後方 45 至 60 度掃出停 1 秒慢放，強化肩後束預防圓肩。',
        mistakes: '避免聳肩用斜方肌硬扯、避免圓背或用腰甩重、避免做成屈肘划船。',
        ankleTip: '推薦採「坐姿前傾」版本，零腳踝負擔且消除下背代償。'
      },
      {
        id: 'p1-ub6',
        code: 'B6',
        name: '仰臥反向捲腹 (徒手核心)',
        load: '徒手',
        sets: 3,
        reps: '10 至 12 次',
        tempo: '1-1-3 (3 秒慢放不甩腿)',
        restSec: 45,
        timerSec: 0,
        cues: '屈膝抬腿，吐氣靠下腹力量將骨盆尾椎捲離地面，停 1 秒後花 3 秒極慢速放回。',
        mistakes: '避免靠甩腿彈起來、避免雙腳放太低拱腰、避免雙手猛壓地板借力。',
        ankleTip: '完全仰臥零腳踝風險，專攻下腹線條。',
        videoUrl: CORE_TUTORIAL_VIDEOS.reverseCrunch.url,
        videoTitle: CORE_TUTORIAL_VIDEOS.reverseCrunch.title
      },
      {
        id: 'p1-ub7',
        code: 'B7',
        name: '跪姿側棒式 (徒手核心)',
        load: '徒手',
        sets: 3,
        reps: '每邊 25 至 30 秒',
        tempo: '骨盆水平不掉',
        restSec: 45,
        timerSec: 30,
        cues: '手肘在肩下、雙膝彎曲 90 度跪地，推髖向前夾臀，使頭、背、大腿呈一直線。',
        mistakes: '避免臀部往後折疊、避免下側聳肩壓肩關節、避免骨盆下墜。',
        ankleTip: 'Phase 1 嚴格採跪姿，完全避開腳踝側面受力。',
        videoUrl: CORE_TUTORIAL_VIDEOS.sidePlank.url,
        videoTitle: CORE_TUTORIAL_VIDEOS.sidePlank.title
      }
    ];
  }
  if (phase === 2) {
    return [
      {
        id: 'p2-ub1',
        code: 'B1',
        name: '地板啞鈴飛鳥',
        load: '5 kg x 2',
        sets: 4,
        reps: '15 次',
        tempo: '慢離心 3 秒',
        restSec: 45,
        timerSec: 0,
        cues: '手肘固定微彎，3 秒慢展開至上臂輕觸地停 1 秒，再靠胸大肌強力夾胸收合。',
        mistakes: '避免下放太快砸地、避免屈肘成胸推、避免肩前側聳起。',
        ankleTip: '仰臥零腳踝壓力。'
      },
      {
        id: 'p2-ub2',
        code: 'B2',
        name: '啞鈴二頭彎舉',
        load: '5 kg x 2',
        sets: 4,
        reps: '12 至 15 次',
        tempo: '頂峰停 1.5 秒 / 下放 3 秒',
        restSec: 45,
        timerSec: 0,
        cues: '頂峰全力收縮二頭停足 1.5 秒，再默數 3 秒極慢下放，用 5 kg 榨出超強充血泵感。',
        mistakes: '避免身體搖晃借力、避免手肘往前跑、避免急放。',
        ankleTip: '坐姿執行零腳踝負擔。'
      },
      {
        id: 'p2-ub3',
        code: 'B3',
        name: '單手 10 kg 集中彎舉 / 5 kg x 2 錘式彎舉',
        load: '10 kg x 1 或 5 kg x 2',
        sets: 4,
        reps: '每邊 8 至 10 次 (10 kg) 或 15 次 (5 kg x 2)',
        tempo: '1-1-3',
        restSec: 45,
        timerSec: 0,
        cues: '坐於椅邊將上臂穩抵大腿內側孤立彎舉 10 kg，控制 3 秒慢下放；或做 5 kg x 2 15 次慢離心錘式彎舉。',
        mistakes: '避免扭腰甩起 10 kg、避免大臂離開大腿支撐、避免聳肩。',
        ankleTip: '坐姿執行完全零腳踝負擔。'
      },
      {
        id: 'p2-ub4',
        code: 'B4',
        name: '仰臥地板三頭伸展 Skull Crusher',
        load: '5 kg x 2',
        sets: 4,
        reps: '12 至 15 次',
        tempo: '慢放 3 秒',
        restSec: 45,
        timerSec: 0,
        cues: '大臂固定垂直地面 (或微往頭傾 10 度保持張力)，花 3 秒慢放至耳側再推直。',
        mistakes: '避免手肘外開、避免大臂擺盪、避免手腕反折。',
        ankleTip: '仰臥零腳踝壓力。'
      },
      {
        id: 'p2-ub5',
        code: 'B5',
        name: '俯身後三角飛鳥＋側平舉',
        load: '5 kg x 2',
        sets: 3,
        reps: '12 至 15 次',
        tempo: '1-1-2',
        restSec: 45,
        timerSec: 0,
        cues: '先做俯身／坐姿前傾後三角飛鳥，緊接挺直上身接側平舉，連續雕塑後束與中束立體肩型。',
        mistakes: '避免聳肩代償、避免俯身圓背、避免甩重。',
        ankleTip: '坐姿執行前傾飛鳥＋坐姿側平舉最保護腳踝與腰背。'
      },
      {
        id: 'p2-ub6',
        code: 'B6',
        name: '仰臥反向捲腹 (捲起骨盆離地)',
        load: '徒手',
        sets: 4,
        reps: '12 至 15 次',
        tempo: '1-1-3 (慢放不落地)',
        restSec: 45,
        timerSec: 0,
        cues: '確實捲起骨盆離地，3 秒慢放回垂直角，全程維持下腹持續張力。',
        mistakes: '避免甩腿慣性、避免下背離地反弓、避免手猛壓地。',
        ankleTip: '仰臥零風險。',
        videoUrl: CORE_TUTORIAL_VIDEOS.reverseCrunch.url,
        videoTitle: CORE_TUTORIAL_VIDEOS.reverseCrunch.title
      },
      {
        id: 'p2-ub7',
        code: 'B7',
        name: '直腿側棒式 (若腳踝壓迫改回跪姿)',
        load: '徒手',
        sets: 3,
        reps: '每邊 30 至 40 秒',
        tempo: '全程直挺',
        restSec: 45,
        timerSec: 35,
        cues: '雙腳前後錯開踩地比疊放更保護腳踝，推髖向上維持側面一直線。',
        mistakes: '避免掉屁股、避免身體前傾、避免下肩聳起。',
        ankleTip: '若直腿讓下側腳踝有壓迫感，立刻改回跪姿側棒式。',
        videoUrl: CORE_TUTORIAL_VIDEOS.sidePlank.url,
        videoTitle: CORE_TUTORIAL_VIDEOS.sidePlank.title
      }
    ];
  }
  return [
    {
      id: 'p3-ub1',
      code: 'B1a',
      name: '地板啞鈴飛鳥 (配對 B1b)',
      load: '5 kg x 2',
      sets: 4,
      reps: '15 次',
      tempo: '3-1-1',
      restSec: 45,
      timerSec: 0,
      cues: '慢放 3 秒輕觸地後夾胸收合，完成後 <= 10 秒接 B1b 俯身後三角飛鳥做胸／後肩拮抗配對。',
      mistakes: '避免屈肘成胸推、避免手肘砸地。',
      ankleTip: '仰臥零腳踝壓力。'
    },
    {
      id: 'p3-ub2',
      code: 'B1b',
      name: '俯身後三角飛鳥 (配對 B1a)',
      load: '5 kg x 2',
      sets: 4,
      reps: '15 次',
      tempo: '1-1-2',
      restSec: 45,
      timerSec: 0,
      cues: '胸前側與肩後束拮抗配對，坐姿前傾或俯身打直背往斜後方展開停 1 秒，完成一對休 45 秒。',
      mistakes: '避免聳肩用斜方肌硬拉、避免用腰甩重、避免圓背。',
      ankleTip: '坐姿前傾執行完全零腳踝負擔。'
    },
    {
      id: 'p3-ub3',
      code: 'B2a',
      name: '啞鈴二頭彎舉 (配對 B2b)',
      load: '5 kg x 2',
      sets: 4,
      reps: '12 至 15 次',
      tempo: '1-1-3',
      restSec: 45,
      timerSec: 0,
      cues: '大臂貼身不晃動，頂峰停 1 秒慢放 3 秒，完成後 <= 10 秒仰臥直接接 B2b 仰臥三頭伸展。',
      mistakes: '避免借力甩腰、避免下放過快。',
      ankleTip: '坐姿執行零腳踝負擔。'
    },
    {
      id: 'p3-ub4',
      code: 'B2b',
      name: '仰臥地板三頭伸展 (配對 B2a)',
      load: '5 kg x 2',
      sets: 4,
      reps: '12 至 15 次',
      tempo: '3-0-1',
      restSec: 45,
      timerSec: 0,
      cues: '二三頭超級組充血！大臂固定垂直地面、慢放至耳側再推直，完成一對休 45 秒。',
      mistakes: '避免手肘外張、避免大臂前後擺動。',
      ankleTip: '仰臥完全零腳踝壓力。'
    },
    {
      id: 'p3-ub5',
      code: 'B3a',
      name: '錘式彎舉 / 單手 10 kg 集中彎舉 (配對 B3b)',
      load: '5 kg x 2 或 10 kg x 1',
      sets: 4,
      reps: '10 至 15 次',
      tempo: '1-1-2',
      restSec: 45,
      timerSec: 0,
      cues: '錘式彎舉強化二頭厚度與前臂，或單手 10 kg 集中彎舉孤立衝擊，完成後 <= 10 秒接 B3b。',
      mistakes: '避免聳肩、避免身體扭轉借力。',
      ankleTip: '坐姿執行零腳踝負荷。'
    },
    {
      id: 'p3-ub6',
      code: 'B3b',
      name: '俯身啞鈴三頭臂屈伸 Kickback (配對 B3a)',
      load: '5 kg x 2',
      sets: 4,
      reps: '12 至 15 次',
      tempo: '1-1-2',
      restSec: 45,
      timerSec: 0,
      cues: '俯身或坐姿前傾打直背，大臂夾緊身體與地平行固定不動，向後完全伸直手肘擠壓三頭停 1 秒再慢回，完成一對休 45 秒。',
      mistakes: '避免大臂下垂前後甩重、避免手肘沒完全打直、避免圓背聳肩。',
      ankleTip: '坐姿前傾或單手扶椅交替可完全零腳踝負擔。'
    },
    {
      id: 'p3-ub7',
      code: 'B4a',
      name: '懸空反向捲腹 (配對 B4b)',
      load: '徒手',
      sets: 4,
      reps: '15 次',
      tempo: '1-1-3 (慢放 3 秒)',
      restSec: 45,
      timerSec: 0,
      cues: '雙腿微彎不完全著地，下腹發力捲骨盆再 3 秒慢放，完成後 <= 10 秒接 B4b。',
      mistakes: '避免下背彈起、避免甩腿、避免雙手用力撐地。',
      ankleTip: '仰臥零腳踝壓力。',
      videoUrl: CORE_TUTORIAL_VIDEOS.reverseCrunch.url,
      videoTitle: CORE_TUTORIAL_VIDEOS.reverseCrunch.title
    },
    {
      id: 'p3-ub8',
      code: 'B4b',
      name: '慢速對角登山者 (配對 B4a)',
      load: '徒手',
      sets: 4,
      reps: '16 至 20 次',
      tempo: '極慢速輕放不跳躍',
      restSec: 45,
      timerSec: 0,
      cues: '高棒式將右膝緩慢帶往左手肘停 1 秒輕放回，再換邊，零跳躍衝擊，完成一對休 45 秒。',
      mistakes: '避免快速跳躍震動腳踝、避免塌腰、避免肩膀後退離開手腕正上方。',
      ankleTip: '禁止任何彈跳，腳尖輕點輕放；不適改回死蟲式。'
    }
  ];
}

// =========================================================================
// LEGACY v1-v17 Strength A & B Lookup (Backward compatibility for Gist logs
// recorded with p1-a1..p1-a6, p1-a1-fri..p1-a6-fri, p1-b1..p1-b6, etc.)
// =========================================================================

function getLegacyStrengthA(phase) {
  if (phase === 1) {
    return [
      {
        id: 'p1-a1',
        code: 'A1',
        name: '高腳杯深蹲',
        load: '10 kg x 1',
        sets: 3,
        reps: '10 至 12 次',
        tempo: '3-1-1',
        restSec: 60,
        timerSec: 0,
        cues: '平底鞋或赤腳站立，雙手捧 10 kg 貼胸，吸氣收核心往後坐，膝蓋全程對齊第二與第三腳趾。',
        mistakes: '避免膝蓋內扣足弓塌陷、避免蹲到底圓腰、避免腳跟離地。',
        ankleTip: '三點踩穩絕不內塌；黃燈日改坐箱深蹲或改仰臥臀橋。'
      },
      {
        id: 'p1-a2',
        code: 'A2',
        name: '地板啞鈴胸推',
        load: '5 kg x 2',
        sets: 3,
        reps: '12 至 15 次',
        tempo: '3-1-1',
        restSec: 60,
        timerSec: 0,
        cues: '仰臥屈膝踩地，手肘與身體夾角約 45 度慢放至上臂輕觸地板停 1 秒，再垂直推起。',
        mistakes: '避免手肘張成 90 度壓迫肩膀、避免砸地反彈、避免下背過度拱起。',
        ankleTip: '仰臥零腳踝壓力，可安心專注慢離心控制。'
      },
      {
        id: 'p1-a3',
        code: 'A3',
        name: '仰臥負重臀橋 (替代弓箭步)',
        load: '10 kg x 1',
        sets: 3,
        reps: '12 至 15 次',
        tempo: '1-2-2',
        restSec: 60,
        timerSec: 0,
        cues: '10 kg 啞鈴墊毛巾放髖摺處，腳跟蹬地推起至肩髖膝成一直線，頂端全力夾臀停 2 秒。',
        mistakes: '避免頂太高反弓下背、避免雙腳放太遠腿後抽筋、避免膝蓋內倒。',
        ankleTip: '前 4 週完美取代弓箭步，避開單腳落地的內側韌帶剪力。'
      },
      {
        id: 'p1-a4',
        code: 'A4',
        name: '坐姿啞鈴肩推',
        load: '5 kg x 2',
        sets: 3,
        reps: '10 至 12 次',
        tempo: '1-0-2',
        restSec: 60,
        timerSec: 0,
        cues: '坐於穩固椅面，肋骨下壓核心收緊，手肘略往前收 30 度，吐氣垂直上推。',
        mistakes: '避免腰往後仰助推、避免聳肩靠近耳朵、避免手肘往正兩側打開。',
        ankleTip: '坐姿零腳踝負荷，全程雙腳平踩地面。'
      },
      {
        id: 'p1-a5',
        code: 'A5',
        name: '死蟲式 (核心基礎)',
        load: '徒手',
        sets: 3,
        reps: '每邊 8 至 10 次',
        tempo: '慢速 3 秒延伸',
        restSec: 45,
        timerSec: 0,
        cues: '骨盆後傾把下背死壓在墊子上，緩慢伸展對側手腳並吐氣，下背絕不離地。',
        mistakes: '避免下背騰空代償、避免速度太快用甩的、避免下巴後仰抬頭。',
        ankleTip: '仰臥安全動作；初學可先屈膝腳跟輕點地降階。',
        videoUrl: CORE_TUTORIAL_VIDEOS.deadBug.url,
        videoTitle: CORE_TUTORIAL_VIDEOS.deadBug.title
      },
      {
        id: 'p1-a6',
        code: 'A6',
        name: '肘撐棒式',
        load: '徒手',
        sets: 3,
        reps: '30 至 40 秒',
        tempo: '全程緊繃',
        restSec: 45,
        timerSec: 35,
        cues: '手肘在肩下、夾臀並微骨盆後傾，想像手肘往腳尖拉產生全身腹壁張力。',
        mistakes: '避免塌腰壓迫下背、避免屁股翹成倒 V、避免憋氣或抬頭看前方。',
        ankleTip: '若腳趾背屈讓內踝不適，改為跪姿棒式。',
        videoUrl: CORE_TUTORIAL_VIDEOS.plank.url,
        videoTitle: CORE_TUTORIAL_VIDEOS.plank.title
      }
    ];
  }
  if (phase === 2) {
    return [
      {
        id: 'p2-a1',
        code: 'A1',
        name: '高腳杯深蹲 (慢離心停頓)',
        load: '10 kg x 1',
        sets: 4,
        reps: '12 至 15 次',
        tempo: '3-1.5-1',
        restSec: 45,
        timerSec: 0,
        cues: '下放滿 3 秒並在底部完全停住 1.5 秒消除反彈，三點踩穩用力站起。',
        mistakes: '避免底停時放鬆塌腰、避免膝蓋內扣、避免重心偏到前腳掌。',
        ankleTip: '全程盯緊足弓不內塌；黃燈日改坐箱深蹲。'
      },
      {
        id: 'p2-a2',
        code: 'A2',
        name: '地板啞鈴胸推 (慢離心)',
        load: '5 kg x 2',
        sets: 4,
        reps: '15 至 18 次',
        tempo: '3-1-1',
        restSec: 45,
        timerSec: 0,
        cues: '延長 3 秒下放增加胸肌張力時間，上臂輕觸地板即穩推回起點。',
        mistakes: '避免手肘外張 90 度、避免偷快下放、避免肩胛骨鬆散。',
        ankleTip: '仰臥零腳踝壓力。'
      },
      {
        id: 'p2-a3',
        code: 'A3',
        name: '負重臀橋 (高次數頂峰停頓)',
        load: '10 kg x 1',
        sets: 4,
        reps: '15 次',
        tempo: '1-2-2',
        restSec: 45,
        timerSec: 0,
        cues: '每下頂峰用力夾臀停足 2 秒，感受臀大肌強烈酸脹而非下背出力。',
        mistakes: '避免過度挺腰、避免膝蓋向外散開、避免下降時直接砸回地面。',
        ankleTip: '比弓箭步更穩且對腳踝極友善；綠燈可嘗試最後一組徒手單腳臀橋。'
      },
      {
        id: 'p2-a4',
        code: 'A4',
        name: '坐姿肩推 + 側平舉超級組',
        load: '5 kg x 2',
        sets: 3,
        reps: '12 次肩推 + 10 次側平舉',
        tempo: '2-0-1',
        restSec: 50,
        timerSec: 0,
        cues: '完成 12 下坐姿肩推後不休息直接接 10 下控制側平舉，肩膀微前傾不聳肩。',
        mistakes: '避免側平舉用身體晃動甩起、避免手舉高過肩、避免肋骨外翻。',
        ankleTip: '坐姿零腳踝負擔。'
      },
      {
        id: 'p2-a5',
        code: 'A5',
        name: '負重死蟲式',
        load: '5 kg x 1',
        sets: 3,
        reps: '每邊 8 至 10 次',
        tempo: '3 秒慢伸',
        restSec: 45,
        timerSec: 0,
        cues: '雙手共握 5 kg 啞鈴舉於胸口上方微往頭頂帶，配合單腳緩慢下放，下背緊貼墊面。',
        mistakes: '避免腳一低腰就離地、避免啞鈴帶太後方拉扯肩膀、避免憋氣。',
        ankleTip: '仰臥安全，若下背難貼地先退回徒手死蟲。',
        videoUrl: CORE_TUTORIAL_VIDEOS.deadBug.url,
        videoTitle: CORE_TUTORIAL_VIDEOS.deadBug.title
      },
      {
        id: 'p2-a6',
        code: 'A6',
        name: '棒式交替摸肩',
        load: '徒手',
        sets: 3,
        reps: '16 至 20 次 (左右總計)',
        tempo: '2 秒穩定觸肩',
        restSec: 45,
        timerSec: 0,
        cues: '高棒式雙腳略寬增加穩定，慢速單手輕觸對側肩膀，骨盆想像放了一杯水絕不傾斜。',
        mistakes: '避免左右扭屁股、避免塌腰、避免速度太快靠慣性。',
        ankleTip: '若腳尖支撐不適，改跪姿摸肩一樣有效。'
      }
    ];
  }
  return [
    {
      id: 'p3-a1',
      code: 'A1a',
      name: '高腳杯深蹲 (配對 A1b)',
      load: '10 kg x 1',
      sets: 4,
      reps: '15 次',
      tempo: '3-2-1',
      restSec: 45,
      timerSec: 0,
      cues: '3 秒慢下、底部停 2 秒，完成後 10 秒內切換 A1b 伏地挺身。',
      mistakes: '避免膝蓋內扣、避免底停鬆掉核心、避免趕速度破壞姿勢。',
      ankleTip: '三點踩穩與護踝優先，絕不因疲勞放掉足弓控制。'
    },
    {
      id: 'p3-a2',
      code: 'A1b',
      name: '伏地挺身 (配對 A1a)',
      load: '徒手 (力竭可接地板胸推)',
      sets: 4,
      reps: '12 至 15 次',
      tempo: '2-1-1',
      restSec: 45,
      timerSec: 0,
      cues: '身體全程如棒式繃緊，手肘 45 度下放胸口近地停 1 秒推起，完成一對休 45 秒。',
      mistakes: '避免先塌腰再下胸、避免手肘外開 90 度、避免低頭縮脖子。',
      ankleTip: '若腳尖背屈有壓迫，改為跪姿伏地挺身。'
    },
    {
      id: 'p3-a3',
      code: 'A2a',
      name: '1.5 次韻律負重臀橋 (配對 A2b)',
      load: '10 kg x 1',
      sets: 4,
      reps: '15 次',
      tempo: '頂端半程再夾緊',
      restSec: 45,
      timerSec: 0,
      cues: '推到頂點後微降三分之一再夾回頂點算一次，全程不放鬆臀部。',
      mistakes: '避免反弓腰椎、避免膝蓋晃動、避免雙腳太遠。',
      ankleTip: '零腳踝衝擊的高代謝下肢動作。'
    },
    {
      id: 'p3-a4',
      code: 'A2b',
      name: '坐姿啞鈴肩推 (配對 A2a)',
      load: '5 kg x 2',
      sets: 4,
      reps: '12 至 15 次',
      tempo: '2-0-1',
      restSec: 45,
      timerSec: 0,
      cues: '坐穩收腹垂直上推，與臀橋配對完成一對後休息 45 秒。',
      mistakes: '避免後仰借力、避免聳肩、避免憋氣。',
      ankleTip: '坐姿零腳踝風險。'
    },
    {
      id: 'p3-a5',
      code: 'A3a',
      name: '空心支撐 (配對 A3b)',
      load: '徒手',
      sets: 4,
      reps: '25 至 35 秒',
      tempo: '等長緊繃',
      restSec: 45,
      timerSec: 30,
      cues: '下背死貼地面、肩胛離地、雙腿離地伸直 (若腰離地立刻屈膝一腳降階)。',
      mistakes: '避免下背拱出空隙、避免脖子過度用力拉扯、避免憋氣。',
      ankleTip: '仰臥零腳踝壓力，高張力打造整片腹直肌。'
    },
    {
      id: 'p3-a6',
      code: 'A3b',
      name: '啞鈴負重捲腹 (配對 A3a)',
      load: '5 kg x 1',
      sets: 4,
      reps: '12 至 15 次',
      tempo: '1-1-2',
      restSec: 45,
      timerSec: 0,
      cues: '雙手捧 5 kg 啞鈴往正上方天花板推舉，吐氣把肋骨捲向骨盆，肩胛離地即停 1 秒慢放。',
      mistakes: '避免坐成仰臥起坐、避免下巴緊夾胸口拉脖子、避免猛甩啞鈴。',
      ankleTip: '仰臥安全，下背緊貼地面保護腰椎。',
      videoUrl: CORE_TUTORIAL_VIDEOS.crunch.url,
      videoTitle: CORE_TUTORIAL_VIDEOS.crunch.title
    }
  ];
}

function getLegacyStrengthB(phase) {
  if (phase === 1) {
    return [
      {
        id: 'p1-b1',
        code: 'B1',
        name: '啞鈴羅馬尼亞硬舉 (RDL)',
        load: '5 kg x 2 (或單顆 10 kg)',
        sets: 3,
        reps: '12 次',
        tempo: '3-1-1',
        restSec: 60,
        timerSec: 0,
        cues: '膝微彎固定約 15 度，臀部水平後推、啞鈴貼腿下滑至小腿中段感受腿後緊繃再夾臀站起。',
        mistakes: '避免蹲成深蹲、避免下背圓起、避免啞鈴離腿太遠。',
        ankleTip: '雙腳三點踩穩不前傾；黃燈日改仰臥長距離腿後側臀橋。'
      },
      {
        id: 'p1-b2',
        code: 'B2',
        name: '單手支撐啞鈴划船',
        load: '10 kg x 1',
        sets: 3,
        reps: '每邊 10 至 12 次',
        tempo: '1-1-2',
        restSec: 60,
        timerSec: 0,
        cues: '一手扶穩固床沿或椅子，背部打平，用手肘往後上方褲袋方向拉起停 1 秒夾背。',
        mistakes: '避免扭轉軀幹借力、避免聳肩拉向腋下、避免圓背低頭。',
        ankleTip: '採雙腳平踩微彎或單膝跪床支撐，完全零腳踝壓力。'
      },
      {
        id: 'p1-b3',
        code: 'B3',
        name: '伏地挺身 (標準或上斜)',
        load: '徒手',
        sets: 3,
        reps: '8 至 12 次',
        tempo: '2-1-1',
        restSec: 60,
        timerSec: 0,
        cues: '雙手微外旋穩定肩胛，身體保持棒式一直線，胸口控制下放至近地再推起。',
        mistakes: '避免塌腰、避免手肘外開 90 度、避免只做半程點頭。',
        ankleTip: '標準撐地若腳踝微緊，改扶穩固桌沿上斜或跪姿執行。'
      },
      {
        id: 'p1-b4',
        code: 'B4',
        name: '仰臥反向捲腹',
        load: '徒手',
        sets: 3,
        reps: '10 至 12 次',
        tempo: '1-1-3',
        restSec: 45,
        timerSec: 0,
        cues: '屈膝抬腿，吐氣靠下腹力量將骨盆尾椎捲離地面，停 1 秒後花 3 秒極慢速放回。',
        mistakes: '避免靠甩腿彈起來、避免雙腳放太低拱腰、避免雙手猛壓地板借力。',
        ankleTip: '完全仰臥零腳踝風險，專攻下腹線條。',
        videoUrl: CORE_TUTORIAL_VIDEOS.reverseCrunch.url,
        videoTitle: CORE_TUTORIAL_VIDEOS.reverseCrunch.title
      },
      {
        id: 'p1-b5',
        code: 'B5',
        name: '跪姿側棒式 (保護腳踝)',
        load: '徒手',
        sets: 3,
        reps: '每邊 25 至 30 秒',
        tempo: '骨盆水平不掉',
        restSec: 45,
        timerSec: 30,
        cues: '手肘在肩下、雙膝彎曲 90 度跪地，推髖向前夾臀，使頭、背、大腿呈一直線。',
        mistakes: '避免臀部往後折疊、避免下側聳肩壓肩關節、避免骨盆下墜。',
        ankleTip: 'Phase 1 嚴格採跪姿，完全避開腳踝側面受力。',
        videoUrl: CORE_TUTORIAL_VIDEOS.sidePlank.url,
        videoTitle: CORE_TUTORIAL_VIDEOS.sidePlank.title
      },
      {
        id: 'p1-b6',
        code: 'B6',
        name: '站定單手提重抗側屈 (替代行走)',
        load: '10 kg x 1',
        sets: 3,
        reps: '每邊 30 秒',
        tempo: '站定不動',
        restSec: 45,
        timerSec: 30,
        cues: '雙腳平踩三點穩定站立，單手提 10 kg 啞鈴微離大腿，對抗歪斜保持雙肩完全水平。',
        mistakes: '避免倒向負重側或刻意過度歪向對側、避免啞鈴貼死大腿借力、避免內側足弓塌陷。',
        ankleTip: '原地站定取代單手農夫走路，消除步行單腳剪力。',
        videoUrl: CORE_TUTORIAL_VIDEOS.suitcaseHold.url,
        videoTitle: CORE_TUTORIAL_VIDEOS.suitcaseHold.title
      }
    ];
  }
  if (phase === 2) {
    return [
      {
        id: 'p2-b1',
        code: 'B1',
        name: '啞鈴羅馬尼亞硬舉 (慢離心)',
        load: '5 kg x 2',
        sets: 4,
        reps: '15 次',
        tempo: '3-1-1',
        restSec: 45,
        timerSec: 0,
        cues: '3 秒極慢推臀下放，底部停 1 秒感受大腿後側強力拉伸再夾臀起立。',
        mistakes: '避免圓腰、避免膝蓋大幅前移、避免啞鈴離腿。',
        ankleTip: '三點踩穩不內塌；黃燈日改仰臥臀橋。'
      },
      {
        id: 'p2-b2',
        code: 'B2',
        name: '單手支撐啞鈴划船 (頂峰停頓)',
        load: '10 kg x 1',
        sets: 4,
        reps: '每邊 12 至 15 次',
        tempo: '1-1.5-2',
        restSec: 45,
        timerSec: 0,
        cues: '拉至下胸外側停足 1.5 秒夾背闊肌，慢放伸展不甩身體。',
        mistakes: '避免轉體甩重、避免聳肩、避免二頭肌硬扯。',
        ankleTip: '可採單膝跪床三點支撐，零腳踝負擔。'
      },
      {
        id: 'p2-b3',
        code: 'B3',
        name: '標準伏地挺身 (3 秒慢下)',
        load: '徒手',
        sets: 4,
        reps: '10 至 15 次',
        tempo: '3-1-1',
        restSec: 45,
        timerSec: 0,
        cues: '每下控制 3 秒下放，核心與臀部如棒式鎖定。',
        mistakes: '避免塌腰、避免半程、避免手肘外翻。',
        ankleTip: '腳踝微緊時改跪姿執行。'
      },
      {
        id: 'p2-b4',
        code: 'B4',
        name: '仰臥反向捲腹 (慢放不落地)',
        load: '徒手',
        sets: 4,
        reps: '12 至 15 次',
        tempo: '1-1-3',
        restSec: 45,
        timerSec: 0,
        cues: '確實捲起骨盆離地，3 秒慢放回垂直角，全程維持下腹持續張力。',
        mistakes: '避免甩腿慣性、避免下背離地反弓、避免手猛壓地。',
        ankleTip: '仰臥零風險。',
        videoUrl: CORE_TUTORIAL_VIDEOS.reverseCrunch.url,
        videoTitle: CORE_TUTORIAL_VIDEOS.reverseCrunch.title
      },
      {
        id: 'p2-b5',
        code: 'B5',
        name: '直腿側棒式 (或維持跪姿)',
        load: '徒手',
        sets: 3,
        reps: '每邊 30 至 40 秒',
        tempo: '全程直挺',
        restSec: 45,
        timerSec: 35,
        cues: '雙腳前後錯開踩地比疊放更保護腳踝，推髖向上維持側面一直線。',
        mistakes: '避免掉屁股、避免身體前傾、避免下肩聳起。',
        ankleTip: '若直腿讓下側腳踝有壓迫感，立刻改回跪姿側棒式。',
        videoUrl: CORE_TUTORIAL_VIDEOS.sidePlank.url,
        videoTitle: CORE_TUTORIAL_VIDEOS.sidePlank.title
      },
      {
        id: 'p2-b6',
        code: 'B6',
        name: '單手提重抗側屈 (綠燈可微踏步)',
        load: '10 kg x 1',
        sets: 3,
        reps: '每邊 35 至 40 秒',
        tempo: '軀幹完全直立',
        restSec: 45,
        timerSec: 35,
        cues: '單手提 10 kg 保持雙肩水平；腳踝全綠燈時可極慢速原地小幅抬膝踏步。',
        mistakes: '避免身體歪斜、避免重踩地板、避免足弓塌陷。',
        ankleTip: '任何一絲不確定就維持雙腳站定不動。',
        videoUrl: CORE_TUTORIAL_VIDEOS.suitcaseHold.url,
        videoTitle: CORE_TUTORIAL_VIDEOS.suitcaseHold.title
      }
    ];
  }
  return [
    {
      id: 'p3-b1',
      code: 'B1a',
      name: '啞鈴羅馬尼亞硬舉 (配對 B1b)',
      load: '5 kg x 2',
      sets: 4,
      reps: '15 至 18 次',
      tempo: '3-1-1',
      restSec: 45,
      timerSec: 0,
      cues: '3 秒慢下＋底部停 1 秒，完成後 10 秒內接單手划船。',
      mistakes: '避免圓背、避免蹲成深蹲、避免重心前移。',
      ankleTip: '三點踩穩；黃燈日改仰臥臀橋。'
    },
    {
      id: 'p3-b2',
      code: 'B1b',
      name: '單手支撐啞鈴划船 (配對 B1a)',
      load: '10 kg x 1',
      sets: 4,
      reps: '每邊 15 次',
      tempo: '1-1-2',
      restSec: 45,
      timerSec: 0,
      cues: '頂端夾背停 1 秒，左右完成後休 45 秒。',
      mistakes: '避免轉腰借力、避免聳肩、避免動作急促。',
      ankleTip: '採三點支撐或穩定雙腳平踩。'
    },
    {
      id: 'p3-b3',
      code: 'B2a',
      name: '啞鈴俯身飛鳥 (配對 B2b)',
      load: '5 kg x 2',
      sets: 3,
      reps: '12 至 15 次',
      tempo: '1-1-2',
      restSec: 45,
      timerSec: 0,
      cues: '坐姿前傾或俯身背部打平，微彎手肘往斜後方展開練三角肌後束與上背。',
      mistakes: '避免聳肩用斜方肌硬拉、避免用腰甩重、避免圓背。',
      ankleTip: '坐姿前傾執行完全零腳踝負擔。'
    },
    {
      id: 'p3-b4',
      code: 'B2b',
      name: '站定單手 10 kg 抗側屈 (配對 B2a)',
      load: '10 kg x 1',
      sets: 3,
      reps: '每邊 40 秒',
      tempo: '核心靜態鎖定',
      restSec: 45,
      timerSec: 40,
      cues: '雙腳平踩對抗 10 kg 側拉重量，強化側腹人魚線防線。',
      mistakes: '避免歪肩、避免啞鈴貼腿借力、避免憋氣。',
      ankleTip: '雙腳穩定平踩不移動，保護內側韌帶。',
      videoUrl: CORE_TUTORIAL_VIDEOS.suitcaseHold.url,
      videoTitle: CORE_TUTORIAL_VIDEOS.suitcaseHold.title
    },
    {
      id: 'p3-b5',
      code: 'B3a',
      name: '懸空反向捲腹 (配對 B3b)',
      load: '徒手',
      sets: 4,
      reps: '15 次',
      tempo: '1-1-3',
      restSec: 45,
      timerSec: 0,
      cues: '雙腿微彎不完全著地，下腹發力捲骨盆再 3 秒慢放。',
      mistakes: '避免下背彈起、避免甩腿、避免雙手用力撐地。',
      ankleTip: '仰臥零腳踝壓力。',
      videoUrl: CORE_TUTORIAL_VIDEOS.reverseCrunch.url,
      videoTitle: CORE_TUTORIAL_VIDEOS.reverseCrunch.title
    },
    {
      id: 'p3-b6',
      code: 'B3b',
      name: '慢速對角登山者 (配對 B3a)',
      load: '徒手',
      sets: 4,
      reps: '16 至 20 次 (左右總計)',
      tempo: '極慢速輕放不跳躍',
      restSec: 45,
      timerSec: 0,
      cues: '高棒式將右膝緩慢帶往左手肘停 1 秒輕放回，再換邊，零跳躍衝擊。',
      mistakes: '避免快速跳躍震動腳踝、避免塌腰、避免肩膀後退離開手腕正上方。',
      ankleTip: '禁止任何彈跳，腳尖輕點輕放；不適改回死蟲式。'
    }
  ];
}

function buildLegacyExerciseLookup() {
  const map = {};
  for (const phase of [1, 2, 3]) {
    for (const ex of getLegacyStrengthA(phase)) {
      map[ex.id] = { ...ex, phase, group: 'A', isFri: false };
      const friId = `${ex.id}-fri`;
      map[friId] = { ...ex, id: friId, phase, group: 'A', isFri: true };
    }
    for (const ex of getLegacyStrengthB(phase)) {
      map[ex.id] = { ...ex, phase, group: 'B', isFri: false };
    }
  }
  return map;
}

export const LEGACY_EXERCISE_LOOKUP = buildLegacyExerciseLookup();

const NEW_STRENGTH_ID_RE = /^p[123]-u[ab]\d+(?:-fri)?$/;

export function getLegacyDayPlan(weekNum, dayIndex) {
  const phase = weekNum <= 4 ? 1 : weekNum <= 8 ? 2 : 3;
  if (dayIndex === 0) {
    return {
      dayIndex,
      phase,
      type: 'strength',
      supportsRainyMode: false,
      isRainyMode: false,
      isLegacyPlan: true,
      title: '重訓 A (下肢對稱與推＋核心)',
      duration: '40 至 45 分鐘',
      needsWarmup: true,
      summary: '歷史紀錄還原：舊版重訓 A 課表（含高腳杯深蹲、胸推、臀橋、肩推與核心）。',
      exercises: getLegacyStrengthA(phase)
    };
  }
  if (dayIndex === 2) {
    return {
      dayIndex,
      phase,
      type: 'strength',
      supportsRainyMode: false,
      isRainyMode: false,
      isLegacyPlan: true,
      title: '重訓 B (後側鏈與拉＋抗旋轉核心)',
      duration: '40 至 45 分鐘',
      needsWarmup: true,
      summary: '歷史紀錄還原：舊版重訓 B 課表（含羅馬尼亞硬舉、單手划船、伏地挺身與核心）。',
      exercises: getLegacyStrengthB(phase)
    };
  }
  if (dayIndex === 4) {
    return {
      dayIndex,
      phase,
      type: 'strength',
      supportsRainyMode: false,
      isRainyMode: false,
      isLegacyPlan: true,
      title: '重訓 A (週五漸進挑戰)',
      duration: '40 至 45 分鐘',
      needsWarmup: true,
      summary: '歷史紀錄還原：舊版週五重訓 A 課表（含高腳杯深蹲、胸推、臀橋、肩推與核心）。',
      exercises: getLegacyStrengthA(phase).map((ex) => ({ ...ex, id: `${ex.id}-fri` }))
    };
  }
  return getDayPlan(weekNum, dayIndex);
}

export function extractRecordExerciseIds(dayRec) {
  if (!dayRec || typeof dayRec !== 'object') return [];
  const ids = new Set();
  if (dayRec.setsDone && typeof dayRec.setsDone === 'object') {
    for (const [key, val] of Object.entries(dayRec.setsDone)) {
      if (!val) continue;
      const baseId = key.replace(/_\d+$/, '');
      if (baseId) ids.add(baseId);
    }
  }
  if (dayRec.skippedEx && typeof dayRec.skippedEx === 'object') {
    for (const [exId, val] of Object.entries(dayRec.skippedEx)) {
      if (val && exId) ids.add(exId);
    }
  }
  return Array.from(ids);
}

export function hasLegacyStrengthRecord(dayRec) {
  const ids = extractRecordExerciseIds(dayRec);
  if (ids.length === 0) return false;
  let hasLegacy = false;
  for (const id of ids) {
    if (NEW_STRENGTH_ID_RE.test(id)) return false;
    if (Object.prototype.hasOwnProperty.call(LEGACY_EXERCISE_LOOKUP, id)) {
      hasLegacy = true;
    }
  }
  return hasLegacy;
}

export function resolveDayPlanForRecord(dayRec, fallbackWeek = 1, fallbackDayIndex = 0, options = {}) {
  const useExplicit = Boolean(options && options.useExplicitSelection);
  const week = useExplicit
    ? Number(fallbackWeek) >= 1 && Number(fallbackWeek) <= 12
      ? Number(fallbackWeek)
      : 1
    : dayRec && Number(dayRec.week) >= 1 && Number(dayRec.week) <= 12
      ? Number(dayRec.week)
      : Number(fallbackWeek) >= 1 && Number(fallbackWeek) <= 12
        ? Number(fallbackWeek)
        : 1;
  const dayIndex = useExplicit
    ? typeof fallbackDayIndex === 'number' && fallbackDayIndex >= 0 && fallbackDayIndex <= 6
      ? fallbackDayIndex
      : 0
    : dayRec && typeof dayRec.dayIndex === 'number' && dayRec.dayIndex >= 0 && dayRec.dayIndex <= 6
      ? dayRec.dayIndex
      : typeof fallbackDayIndex === 'number' && fallbackDayIndex >= 0 && fallbackDayIndex <= 6
        ? fallbackDayIndex
        : 0;
  const rainyMode =
    options && typeof options.rainyMode === 'boolean'
      ? options.rainyMode
      : Boolean(dayRec && dayRec.rainyMode);

  if (!rainyMode && dayRec) {
    const activeIds = extractRecordExerciseIds(dayRec);
    const hasNewStrength = activeIds.some((id) => NEW_STRENGTH_ID_RE.test(id));
    if (!hasNewStrength) {
      const matchedLegacyIds = activeIds.filter((id) =>
        Object.prototype.hasOwnProperty.call(LEGACY_EXERCISE_LOOKUP, id)
      );
      if (matchedLegacyIds.length > 0) {
        if (dayIndex === 0 || dayIndex === 2 || dayIndex === 4) {
          const candidate = getLegacyDayPlan(week, dayIndex);
          const candidateSet = new Set(candidate.exercises.map((ex) => ex.id));
          if (matchedLegacyIds.some((id) => candidateSet.has(id))) {
            return candidate;
          }
        }
        const firstMeta = LEGACY_EXERCISE_LOOKUP[matchedLegacyIds[0]];
        const expectedDayIndex = firstMeta.group === 'B' ? 2 : firstMeta.isFri ? 4 : 0;
        if (!useExplicit || dayIndex === expectedDayIndex) {
          const phaseWeek = firstMeta.phase === 1 ? 1 : firstMeta.phase === 2 ? 5 : 9;
          return getLegacyDayPlan(phaseWeek, expectedDayIndex);
        }
      }
    }
  }

  return getDayPlan(week, dayIndex, { rainyMode });
}

export const RAINY_DAY_OPTIONS = [
  {
    id: 'rain-opt-1',
    title: '方案 1 (首選)：室內泳池自由式 35 至 45 分鐘',
    detail: '完全零腳踝衝擊的最高效燃脂；游完可直接按上方「標記今日完訓」，或改執行下方居家循環。'
  },
  {
    id: 'rain-opt-2',
    title: '方案 2 (居家 25 分鐘零跳躍燃脂循環)：RB1 至 RB4 輪流做',
    detail: '每動作 40 秒運動 / 20 秒休息，依序做完 RB1 至 RB4 算 1 輪；Phase 1 完成 4 輪、Phase 2 與 3 拉至 5 輪。'
  },
  {
    id: 'rain-opt-3',
    title: '方案 3 (底線備案)：與週四恢復日對調或室內原地快步走',
    detail: '可室內追劇原地快步走 30 至 40 分鐘；若當天完全沒動，熱量自動切回久坐休息日標準 1,750 至 1,800 kcal (澱粉少半碗、蛋白質照吃滿 135 g)。'
  },
  {
    id: 'rain-opt-4',
    title: '方案 4 (爬山前導模擬)：居家 1 至 2 樓爬樓梯',
    detail: 'Phase 1 (第 1 至 4 週) 徒手一次一階 10 至 15 分 (20 至 30 趟)；Phase 2 (第 5 至 8 週) 15 至 20 分且末段 5 分上樓可跨 2 階；Phase 3 (第 9 至 12 週) 背 3 至 5 kg 水瓶雙肩包 15 至 20 分。黃金原則：上樓當訓練，下樓慢走扶扶手當休息；在家確認樓梯乾燥止滑即可直接赤腳爬 (順便練足底與足弓穩定)，或穿鞋底擦乾淨的一般運動鞋，絕不穿拖鞋或穿襪子；登山鞋留到實際去爬山再穿即可。'
  }
];

function getRainyCircuit(phase) {
  const rounds = phase === 1 ? 4 : 5;
  const stairLoad =
    phase === 1
      ? '徒手 (確認乾燥可赤腳或乾淨運動鞋)'
      : phase === 2
        ? '徒手 (末 5 分上樓跨 2 階)'
        : '3 至 5 kg 水瓶雙肩包';
  const stairReps =
    phase === 1
      ? '10 至 15 分鐘 (20 至 30 趟，一次一階)'
      : phase === 2
        ? '15 至 20 分鐘 (末 5 分上樓跨 2 階)'
        : '15 至 20 分鐘 (負重登階模擬爬山)';
  return [
    {
      id: `p${phase}-rb1`,
      code: 'RB1',
      name: '啞鈴深蹲推舉 Thruster (或坐姿肩推)',
      load: '5 kg x 2',
      sets: rounds,
      reps: '40 秒運動 / 休 20 秒',
      tempo: '穩控流暢不跳躍',
      restSec: 20,
      timerSec: 40,
      cues: '赤腳或平底鞋三點踩穩，雙手持 5 kg 啞鈴於肩前，蹲至大腿平行後順勢站起並垂直上推過頭；若想避開深蹲可直接改做坐姿啞鈴肩推或上斜伏地挺身。',
      mistakes: '避免深蹲時膝蓋內扣足弓內塌、避免推舉時腰椎後仰肋骨外翻、避免動作過快墊腳跳躍。',
      ankleTip: '全程雙腳平踩不墊腳不跳躍；若不想做深蹲或黃燈日，直接改為坐姿啞鈴肩推或上斜伏地挺身。'
    },
    {
      id: `p${phase}-rb2`,
      code: 'RB2',
      name: '徒手原地拳擊燃脂',
      load: '徒手 (零跳躍)',
      sets: rounds,
      reps: '40 秒運動 / 休 20 秒',
      tempo: '快出拳、雙腳平踩',
      restSec: 20,
      timerSec: 40,
      cues: '雙腳略寬於肩微屈膝踩穩地面，核心繃緊，連續快速打出左右直拳與勾拳，利用軀幹微轉動拉高心率。',
      mistakes: '避免墊腳跳步或腳踝劇烈扭轉、避免聳肩甩手沒收核心、避免出拳時完全鎖死手肘。',
      ankleTip: '全程全掌貼地零衝擊，專注上肢頻率與腹斜肌轉動來取代跳繩或開合跳。'
    },
    {
      id: `p${phase}-rb3`,
      code: 'RB3',
      name: '俯身雙手啞鈴划船 (或仰臥負重臀橋)',
      load: '5 kg x 2 (或 10 kg 臀橋)',
      sets: rounds,
      reps: '40 秒運動 / 休 20 秒',
      tempo: '2-1-2 穩定節奏',
      restSec: 20,
      timerSec: 40,
      cues: '髖鉸鏈俯身背部打平，雙手 5 kg 啞鈴往褲袋方向拉起夾背；或改躺地雙腳平踩做 10 kg 負重臀橋讓腳踝完全休息。',
      mistakes: '避免俯身圓背代償、避免聳肩拉向腋下、避免臀橋頂太高反弓下背。',
      ankleTip: '作為循環中的腳踝減壓站；若當日為黃燈或微累，直接選坐姿前傾划船或仰臥臀橋。'
    },
    {
      id: `p${phase}-rb4`,
      code: 'RB4',
      name: '慢速登山者 (嚴禁彈跳)',
      load: '徒手',
      sets: rounds,
      reps: '40 秒運動 / 休 20 秒',
      tempo: '慢帶向胸、輕點輕放',
      restSec: 20,
      timerSec: 40,
      cues: '高棒式手腕在肩下、夾臀收腹，極慢速輪流將膝蓋帶往胸口停半秒，再輕放回原位，全程不離地彈跳。',
      mistakes: '避免快速彈跳震動腳踝韌帶、避免臀部翹高成倒 V、避免塌腰壓迫下背。',
      ankleTip: '嚴禁任何彈跳或猛蹬動作；若腳趾撐地或內踝稍有不適，立刻換成仰臥死蟲式。'
    },
    {
      id: `p${phase}-rb5`,
      code: 'RB5',
      name: '居家 1 至 2 樓爬樓梯 (爬山前導 / 雨天加練或替代)',
      load: stairLoad,
      sets: 1,
      reps: stairReps,
      tempo: '上樓當訓練、下樓慢走扶扶手',
      restSec: 0,
      timerSec: 600,
      cues: '全腳掌平穩踩進階梯、膝蓋對齊第二腳趾、上身微前傾用臀腿推進上樓；下樓永遠放慢速度扶扶手當作主動休息。在家確認樓梯乾燥止滑可直接赤腳爬 (順便練足底與足弓穩定)，或穿鞋底擦乾淨的一般運動鞋。',
      mistakes: '避免只用前腳掌踮著上樓、避免快速衝下樓震傷內側韌帶、避免穿拖鞋或只穿襪子在磁磚或木梯滑倒。',
      ankleTip: '在家確認樓梯乾燥止滑即可赤腳或穿擦乾淨的一般運動鞋，絕不穿拖鞋或穿襪子；下樓永遠一次一階慢走扶扶手，隔天內踝有緊繃痛感即減量回綠燈。登山鞋留到以後實際爬山再搭配一對登山杖使用。'
    }
  ];
}

export function getDayPlan(weekNum, dayIndex, options = {}) {
  const phase = weekNum <= 4 ? 1 : weekNum <= 8 ? 2 : 3;
  const rainyMode = Boolean(options && options.rainyMode);
  if (dayIndex === 0) {
    return {
      dayIndex,
      phase,
      type: 'strength',
      supportsRainyMode: false,
      isRainyMode: false,
      isLegacyPlan: false,
      title: '重訓 A (胸＋肩＋三頭＋核心)',
      duration: '40 至 45 分鐘',
      needsWarmup: true,
      summary: '先完成 3 分鐘護踝熱身，接著主攻胸、肩、三頭與純核心訓練；下肢交給週二／週六騎車與游泳有氧負責。',
      exercises: getStrengthA(phase)
    };
  }
  if (dayIndex === 1) {
    const swimMin = phase === 1 ? '35 至 45 分鐘' : phase === 2 ? '40 至 45 分鐘' : '45 至 50 分鐘';
    const bikeMin = phase === 1 ? '40 至 50 分鐘' : phase === 2 ? '45 至 55 分鐘' : '50 至 60 分鐘';
    const cooldown = {
      id: `p${phase}-tue-2`,
      code: 'C2',
      name: '運動後小腿伸展與腹式呼吸',
      load: '徒手',
      sets: 1,
      reps: '5 分鐘',
      tempo: '每側靜態伸展 30 秒',
      restSec: 0,
      timerSec: 30,
      cues: '推牆伸展小腿腓腸肌與屈膝伸展比目魚肌，搭配 10 次深沉腹式呼吸放鬆交感神經。',
      mistakes: '避免彈震式拉筋、避免拉到刺痛。',
      ankleTip: '保持腳踝周邊肌群柔軟，可顯著減少隔天緊繃。'
    };
    if (rainyMode) {
      const rounds = phase === 1 ? 4 : 5;
      return {
        dayIndex,
        phase,
        type: 'cardio',
        supportsRainyMode: true,
        isRainyMode: true,
        isLegacyPlan: false,
        title: `下雨天室內備案 (零跳躍燃脂 ${rounds} 輪)`,
        duration: '25 至 30 分鐘',
        needsWarmup: false,
        summary: `室內零跳躍燃脂循環：RB1 至 RB4 各做 40 秒休 20 秒共 ${rounds} 輪，結束接小腿伸展與呼吸放鬆。`,
        exercises: [...getRainyCircuit(phase), cooldown]
      };
    }
    return {
      dayIndex,
      phase,
      type: 'cardio',
      supportsRainyMode: true,
      isRainyMode: false,
      isLegacyPlan: false,
      title: '低衝擊主力有氧 (游泳或騎腳踏車)',
      duration: '35 至 55 分鐘',
      needsWarmup: false,
      summary: '主力燃脂兼顧下肢肌耐力，零衝擊或低衝擊優先保護三角韌帶，心率控制在微喘仍可說短句。',
      exercises: [
        {
          id: `p${phase}-tue-1`,
          code: 'C1',
          name: '主力有氧二選一：游泳或騎腳踏車',
          load: '中等強度 (心率 125 至 145)',
          sets: 1,
          reps: `游泳 ${swimMin} 或 騎車 ${bikeMin}`,
          tempo: '穩定節奏',
          restSec: 0,
          timerSec: 0,
          cues: '游泳以自由式流線型踢水為主；騎車選輕中齒比維持高迴轉數 75 至 85 RPM，坐墊調至下死點膝微彎 25 度。',
          mistakes: '避免重齒比站姿抽車、避免蛙式蹬腿扯痛內踝、避免前 10 分鐘衝太快後繼無力。',
          ankleTip: '若蛙式踢水內側有拉扯感，立刻改自由式或改騎腳踏車。'
        },
        cooldown
      ]
    };
  }
  if (dayIndex === 2) {
    return {
      dayIndex,
      phase,
      type: 'strength',
      supportsRainyMode: false,
      isRainyMode: false,
      isLegacyPlan: false,
      title: '重訓 B (二頭＋三頭＋立體肩＋胸變式＋核心)',
      duration: '40 至 45 分鐘',
      needsWarmup: true,
      summary: '先做 3 分鐘護踝熱身，接著主攻地板飛鳥、二頭／三頭手臂雕塑、俯身後三角飛鳥防圓肩與純核心。',
      exercises: getStrengthB(phase)
    };
  }
  if (dayIndex === 3) {
    return {
      dayIndex,
      phase,
      type: 'recovery',
      supportsRainyMode: false,
      isRainyMode: false,
      isLegacyPlan: false,
      title: '主動恢復、步數達標與伸展日',
      duration: '20 至 30 分鐘',
      needsWarmup: false,
      summary: '讓肌腱與肌肉修復，同時透過日常步行累積 8,000 至 10,000 步維持熱量消耗。',
      exercises: [
        {
          id: `p${phase}-thu-1`,
          code: 'R1',
          name: '平路累積日常步數',
          load: '平底支撐步鞋',
          sets: 1,
          reps: '8,000 至 10,000 步',
          tempo: '分散於早午晚三段',
          restSec: 0,
          timerSec: 0,
          cues: '優先走平坦路面，飯後散步 15 分鐘有助穩定血糖並減少內臟脂肪堆積。雨天或想替爬山打底，也可改做居家 1 至 2 樓慢速爬樓梯 10 至 15 分鐘 (上樓訓練、下樓慢走扶扶手)。',
          mistakes: '避免一次硬走 1 小時走到腳踝發緊、避免穿拖鞋長距離步行。',
          ankleTip: '若單次步行微緊，拆成每段 15 至 20 分鐘即可。'
        },
        {
          id: `p${phase}-thu-2`,
          code: 'R2',
          name: '全身伸展與足底筋膜放鬆',
          load: '瑜珈墊 / 網球',
          sets: 1,
          reps: '15 分鐘',
          tempo: '緩慢深呼吸',
          restSec: 0,
          timerSec: 30,
          cues: '依序放鬆胸大肌、肩前側、胸椎轉體、髖屈肌、小腿與坐姿輕滾足底足弓。',
          mistakes: '避免用力猛壓內踝骨頭處、避免憋氣伸展。',
          ankleTip: '滾壓足底能釋放足弓緊繃，提升隔天重訓與日常步行穩定度。'
        }
      ]
    };
  }
  if (dayIndex === 4) {
    return {
      dayIndex,
      phase,
      type: 'strength',
      supportsRainyMode: false,
      isRainyMode: false,
      isLegacyPlan: false,
      title: '重訓 A (週五漸進挑戰 · 胸肩三頭＋核心)',
      duration: '40 至 45 分鐘',
      needsWarmup: true,
      summary: '同週一重訓 A 胸、肩、三頭與純核心結構，在姿勢滿分前提下嘗試多完成 1 至 2 下或更穩的 3 秒慢離心。',
      exercises: getStrengthA(phase).map((ex) => ({ ...ex, id: `${ex.id}-fri` }))
    };
  }
  if (dayIndex === 5) {
    const runRule =
      phase === 1
        ? '若綠燈可選平路超慢跑或跑走交替 (跑 3 分走 2 分 x 4，限 15 至 20 分)'
        : phase === 2
          ? '若連續綠燈可選平路超慢跑 20 至 25 分 (步頻 180 小步幅)'
          : '若綠燈且體重低於 79 kg 可選平路慢跑 25 至 30 分';
    const satCore = [
      {
        id: `p${phase}-sat-2`,
        code: 'K1',
        name: '鳥狗式 (核心抗旋轉穩定)',
        load: '徒手',
        sets: 3,
        reps:
          phase === 1
            ? '每邊 8 至 10 次 (頂停吐氣 2 至 3 秒)'
            : '每邊 10 至 12 次 (頂停吐氣 3 秒)',
        tempo: '水平蹬出 / 頂停吐氣 2 至 3 秒',
        restSec: 30,
        timerSec: 0,
        cues: '先收肋骨鎖緊核心，對側手腳同時伸展、腳跟往正後方牆壁水平蹬出 (勿往上翹高)，在最遠點把氣徹底吐光並停住 2 至 3 秒，骨盆如放一杯水絕不傾斜後慢收回 (不做肘碰膝)。',
        mistakes: '避免腳踢太高塌腰下背代償、避免骨盆翻轉歪斜、避免太快收回沒有吐氣收緊。',
        ankleTip: '四足跪姿零腳踝壓力。',
        videoUrl: CORE_TUTORIAL_VIDEOS.birdDog.url,
        videoTitle: CORE_TUTORIAL_VIDEOS.birdDog.title
      },
      {
        id: `p${phase}-sat-3`,
        code: 'K2',
        name: '上腹捲腹 (慢離心強化)',
        load: '徒手',
        sets: 4,
        reps: phase === 1 ? '15 至 18 次 (做到最後 2 下微灼熱)' : '18 至 20 次',
        tempo: '1-1-2 (頂停擠腹 1 秒 / 慢放 2 秒)',
        restSec: 25,
        timerSec: 0,
        cues: '吐氣吐到底將肋骨往骨盆捲動使肩胛骨離地、頂端停 1 秒再花 2 秒慢放；舌頭輕頂上顎、下巴與胸口間夾一顆拳頭、視線看膝蓋方向以徹底避免脖子前側代償痠痛 (可與 K3 配對連做)。',
        mistakes: '避免雙手抱頭硬拉頸椎、避免抬下巴盯天花板造成下巴與前頸痠痛、避免靠慣性猛甩起身。',
        ankleTip: '完全仰臥安全動作，下背全程緊貼地面。',
        videoUrl: CORE_TUTORIAL_VIDEOS.crunch.url,
        videoTitle: CORE_TUTORIAL_VIDEOS.crunch.title
      },
      {
        id: `p${phase}-sat-4`,
        code: 'K3',
        name: '單手托頭側捲腹 / 仰臥腳跟觸地',
        load: '徒手',
        sets: 4,
        reps: '每邊 10 至 15 次 (可接在 K2 後連做超級組)',
        tempo: '控制側腹擠壓',
        restSec: 25,
        timerSec: 0,
        cues: '建議先單手輕托後腦勺當頭的吊床 (左手托頭、右手去碰右腳跟做完單邊再換邊)，搭配舌頭輕頂上顎、下巴微收，專注側腹擠壓而非頸部撐頭。',
        mistakes: '避免雙手懸空撐到下巴與前頸發痠代償、避免用脖子左右甩動、避免動作過快沒擠壓感；若脖子先痠過腹肌，先放回地面休 3 秒再繼續。',
        ankleTip: '仰臥安全動作，專攻側腹線條。',
        videoUrl: CORE_TUTORIAL_VIDEOS.heelTouch.url,
        videoTitle: CORE_TUTORIAL_VIDEOS.heelTouch.title
      },
      {
        id: `p${phase}-sat-5`,
        code: 'K4',
        name: '仰臥屈膝反向捲腹 (下腹收尾)',
        load: '徒手',
        sets: 3,
        reps: phase === 1 ? '12 至 15 次' : '15 至 18 次',
        tempo: '1-1-2 (慢放不甩腿)',
        restSec: 30,
        timerSec: 0,
        cues: '仰臥雙膝彎曲 90 度，吐氣用下腹發力將骨盆與尾椎微捲離地 2 至 3 公分，頂停 1 秒後花 2 秒慢放回正，補齊上腹、側腹與下腹完整刺激。',
        mistakes: '避免雙腿猛甩借力、避免下背反弓離地、避免雙手死命撐地聳肩。',
        ankleTip: '完全仰臥零腳踝壓力。',
        videoUrl: CORE_TUTORIAL_VIDEOS.reverseCrunch.url,
        videoTitle: CORE_TUTORIAL_VIDEOS.reverseCrunch.title
      }
    ];
    if (rainyMode) {
      const rounds = phase === 1 ? 4 : 5;
      return {
        dayIndex,
        phase,
        type: 'cardio',
        supportsRainyMode: true,
        isRainyMode: true,
        isLegacyPlan: false,
        title: `下雨天室內備案 (零跳躍 ${rounds} 輪＋核心加強)`,
        duration: '35 至 40 分鐘',
        needsWarmup: false,
        summary: `下雨不出門照樣燃脂：RB1 至 RB4 各 40 秒休 20 秒共 ${rounds} 輪 (或選 RB5 爬樓梯)，接續 K1 至 K4 強化核心四連發收尾。`,
        exercises: [...getRainyCircuit(phase), ...satCore]
      };
    }
    return {
      dayIndex,
      phase,
      type: 'cardio',
      supportsRainyMode: true,
      isRainyMode: false,
      isLegacyPlan: false,
      title: '主力有氧 (2) + 核心加強組',
      duration: '45 至 60 分鐘',
      needsWarmup: false,
      summary: '優先騎腳踏車 45 至 60 分鐘或游泳 40 至 50 分鐘 (兼顧下肢肌耐力)，有氧後接 10 分鐘核心收尾。',
      exercises: [
        {
          id: `p${phase}-sat-1`,
          code: 'C1',
          name: '週末有氧主力 (騎車 / 游泳 / 綠燈漸進跑)',
          load: '低衝擊優先',
          sets: 1,
          reps: phase === 1 ? '騎車 45 分或游泳 40 分' : '騎車 55 分 (含間歇) 或游泳 45 分',
          tempo: runRule,
          restSec: 0,
          timerSec: 0,
          cues: 'Phase 2 起騎車可加入 6 趟快踩 1 分鐘加輕鬆踩 2 分鐘間歇，大幅提高燃脂效率。',
          mistakes: '避免在黃燈日硬跑、避免不平石磚路面或急轉彎跑步。',
          ankleTip: '只要隔天早起腳踝微腫或緊痛，下週跑步量直接歸零改游泳騎車。'
        },
        ...satCore
      ]
    };
  }
  return {
    dayIndex,
    phase,
    type: 'measure',
    supportsRainyMode: false,
    isRainyMode: false,
    isLegacyPlan: false,
    title: '空腹量測 SOP + 週日 Meal Prep 備餐',
    duration: '60 分鐘',
    needsWarmup: false,
    summary: '起床如廁後空腹量體重與肚臍腰圍，回顧週平均變化，花 1 小時備好下週高蛋白半成品。',
    exercises: [
      {
        id: `p${phase}-sun-1`,
        code: 'M1',
        name: '空腹量測體重與肚臍腰圍',
        load: '體重計與皮尺',
        sets: 1,
        reps: '記錄至本 App',
        tempo: '自然吐氣不吸肚',
        restSec: 0,
        timerSec: 0,
        cues: '如廁後未喝水前進食前量測；皮尺水平繞過肚臍正中央，貼合皮膚不勒肉。',
        mistakes: '避免刻意吸小腹造假數據、避免因單日水腫漲跌焦慮。',
        ankleTip: '順便檢視本週 7 天腳踝是否全數維持綠燈。'
      },
      {
        id: `p${phase}-sun-2`,
        code: 'M2',
        name: '1 小時 Meal Prep 備餐',
        load: '食物電子秤',
        sets: 1,
        reps: '備妥 3 天份主菜與地瓜水煮蛋',
        tempo: '電鍋與平底鍋同步',
        restSec: 0,
        timerSec: 0,
        cues: '切分 1 kg 雞胸分 2 種醃料、電鍋蒸 6 條地瓜、煮 8 顆水煮蛋、洗切蔬菜吸乾冷藏。',
        mistakes: '避免憑感覺倒油、避免完全不準備導致平日餓到亂吃。',
        ankleTip: '穿室內支撐拖鞋站廚房，備餐結束散步 15 分鐘放鬆。'
      }
    ]
  };
}

export const DIET_OUTSIDE = [
  {
    id: 'cvs',
    category: '7-11 與全家 6 套照買組合',
    rule: '優先看營養標示：單餐蛋白質 20 g 以上、脂肪 15 g 以下；避開麻醬涼麵、焗烤與含糖飲料。',
    items: [
      { id: 'cvs-1', name: '早餐 A：無糖高纖豆漿 1 瓶 + 茶葉蛋 2 顆 + 烤地瓜 150 g', kcal: 500, protein: 30, note: '高纖穩血糖，上班前 3 分鐘買齊' },
      { id: 'cvs-2', name: '早餐 B：雞胸御飯糰 1 顆 + 無糖鮮奶 1 瓶 + 茶葉蛋 1 顆 + 半份舒肥雞胸', kcal: 540, protein: 38, note: '飯糰控首選，補齊早上蛋白缺口' },
      { id: 'cvs-3', name: '午餐 A：健身 G 肉餐盒 (或烤雞腿健康餐盒) + 茶葉蛋 1 顆 + 無糖綠茶', kcal: 650, protein: 45, note: '最省心的標準減脂午餐' },
      { id: 'cvs-4', name: '午餐 B：即食舒肥雞胸 1 包 + 烤地瓜 180 g + 和風沙拉 (醬減半) + 溫泉蛋 1 顆', kcal: 530, protein: 40, note: '低脂高飽足，適合重訓日午餐' },
      { id: 'cvs-5', name: '晚餐：關東煮 (白蘿蔔、菇、高麗菜、豆腐蛋) + 雞胸肉 1 包 + 無糖豆漿 1 瓶', kcal: 500, protein: 47, note: '低碳高蛋白清爽收尾' },
      { id: 'cvs-6', name: '運動後快充：無糖豆漿 450 ml + 水煮蛋 2 顆 (或無糖希臘優格碗)', kcal: 280, protein: 26, note: '補齊每日 135 g 蛋白質目標' }
    ]
  },
  {
    id: 'buffet',
    category: '自助餐與便當店夾菜公式',
    rule: '半飯不淋滷汁 (省 150 kcal) + 去皮非炸主菜 + 多夾 1 顆滷蛋與板豆腐 + 3 樣原型青菜輕壓去油。',
    items: [
      { id: 'buf-1', name: '標準自助餐達標餐：半碗飯 + 去皮滷雞腿 + 滷蛋 + 板豆腐 + 3 樣清炒青菜', kcal: 700, protein: 48, note: '避開茄子、糖醋、三杯、炒冬粉與油炸豆皮' },
      { id: 'buf-2', name: '健康餐盒標準餐：烤雞腿或舒肥雞胸餐盒 + 加購水煮蛋 1 顆', kcal: 620, protein: 44, note: '醬汁減半或不淋厚胡麻醬' }
    ]
  },
  {
    id: 'luwei',
    category: '滷味選料紅綠燈',
    rule: '必說口訣：「醬汁減半、不加香油辣油、加蔥花蒜泥生辣椒」。',
    items: [
      { id: 'lu-1', name: '綠燈高蛋白滷味組合：瘦肉片 + 雞胸或腱子肉 + 滷蛋 + 板豆腐 + 3 樣青菜菇類 + 冬粉', kcal: 560, protein: 45, note: '高飽足又暖胃，晚餐絕佳方案' },
      { id: 'lu-2', name: '紅燈避雷提醒：百頁豆腐 (油脂 50%)、王子麵、甜不辣、貢丸、油炸豆皮、肥腸', kcal: 0, protein: 0, note: '這幾樣一盤就容易破千大卡，減脂期直接跳過' }
    ]
  },
  {
    id: 'hotpot',
    category: '麵攤小吃與火鍋點餐公式',
    rule: '麵攤絕不單點乾麵；火鍋選昆布番茄湯底、低脂肉片、火鍋料換菜、醬油醋蔥蒜沾醬。',
    items: [
      { id: 'hp-1', name: '麵攤達標組合：清湯陽春麵 (半麵不喝湯) + 燙青菜去肉燥 + 嘴邊肉切盤 + 滷蛋豆干', kcal: 620, protein: 38, note: '用小菜補齊蛋白質與纖維' },
      { id: 'hp-2', name: '減脂火鍋標準組：昆布湯底 + 板腱牛或海鮮盤 + 菜盤換全青菜豆腐 + 半碗飯或冬粉', kcal: 720, protein: 52, note: '避開沙茶醬 (1 匙 = 110 kcal) 與牛五花培根牛' }
    ]
  },
  {
    id: 'date',
    category: '約會聚餐與飲品紅綠燈',
    rule: '和女友約會照樣開心吃：早午餐預留 900 kcal 額度、先水後菜肉最後澱粉、甜點炸物兩人分食。',
    items: [
      { id: 'dt-1', name: '約會日早午餐控卡範例：早無糖豆漿加 2 蛋，午雞胸生菜沙拉', kcal: 620, protein: 62, note: '把 1,100 至 1,250 kcal 留給晚餐約會不爆卡' },
      { id: 'dt-2', name: '飲品守則：綠燈選白開水、無糖茶、黑咖啡；紅燈封殺含糖手搖飲與酒精', kcal: 0, protein: 0, note: '隔天若因高鈉微重 1 kg，多喝水至 3,000 ml 兩天即消水腫' }
    ]
  }
];

export const DIET_HOME = [
  {
    id: 'rec-1',
    name: '1. 椒鹽嫩煎雞胸配花椰菜地瓜',
    time: '15 分鐘',
    kcal: 520,
    protein: 46,
    carbs: 48,
    fat: 11,
    ingredients: '雞胸肉 180 g、蒸地瓜 150 g、青花菜 150 g、橄欖油 5 g、米酒 1 小匙、鹽與椒鹽、蒜末。',
    steps: '雞胸橫剖醃 5 分鐘；5 g 油中火煎單面 2.5 分鐘翻面，加 2 大匙水蓋鍋蓋悶煮 3 分鐘保鮮嫩；同鍋川燙花椰菜配地瓜。'
  },
  {
    id: 'rec-2',
    name: '2. 蒜香清蒸鯛魚片豆腐',
    time: '12 分鐘',
    kcal: 510,
    protein: 50,
    carbs: 48,
    fat: 9,
    ingredients: '去刺鯛魚片 200 g、嫩豆腐 150 g、青江菜 150 g、熟白飯 130 g、蒜末、薑絲、薄鹽醬油 1 大匙、米酒 1 小匙。',
    steps: '盤底鋪豆腐放上鯛魚片，淋蒜末醬油米酒，電鍋外鍋 0.8 杯水蒸 10 分鐘起鍋撒蔥花，配燙青江菜與白飯。'
  },
  {
    id: 'rec-3',
    name: '3. 洋蔥低脂豬里肌滑蛋飯',
    time: '15 分鐘',
    kcal: 610,
    protein: 45,
    carbs: 56,
    fat: 19,
    ingredients: '豬里肌或牛板腱 140 g、雞蛋 2 顆、洋蔥 100 g、熟白飯 150 g、橄欖油 5 g、醬油 1 大匙、水 50 ml。',
    steps: '5 g 油炒軟洋蔥加醬油與水煮滾，放肉片煮至 8 分熟，倒入蛋液轉小火蓋鍋悶 45 秒，直接滑鋪於白飯上。'
  },
  {
    id: 'rec-4',
    name: '4. 高蛋白豆腐蔬菜瘦肉湯冬粉',
    time: '12 分鐘',
    kcal: 490,
    protein: 48,
    carbs: 46,
    fat: 11,
    ingredients: '雞胸絲或瘦肉 150 g、板豆腐 120 g、乾冬粉 40 g、高麗菜 150 g、鴻喜菇 80 g、雞蛋 1 顆、薑絲、白胡椒。',
    steps: '500 ml 水與薑絲滾後下青菜菇類板豆腐煮 4 分鐘，入冬粉與瘦肉煮 2 分鐘打蛋花調味，絕不加香油。'
  },
  {
    id: 'rec-5',
    name: '5. 電鍋懶人滑嫩蒸蛋 + 地瓜蔬菜',
    time: '15 分鐘',
    kcal: 540,
    protein: 44,
    carbs: 48,
    fat: 17,
    ingredients: '雞蛋 3 顆、溫水 240 ml、雞胸肉丁 100 g、地瓜 150 g、花椰菜加玉米筍 180 g、鹽與薄鹽醬油。',
    steps: '蛋液加溫水過篩入雞胸丁蓋盤，電鍋外鍋 1 杯水插筷子留縫蒸 12 分鐘，上層蒸架同步蒸地瓜與蔬菜。'
  },
  {
    id: 'rec-6',
    name: '6. 無糖豆漿希臘優格高蛋白碗',
    time: '5 分鐘',
    kcal: 440,
    protein: 29,
    carbs: 48,
    fat: 14,
    ingredients: '無糖希臘優格 180 g、無糖豆漿 250 ml、傳統燕麥片 40 g、奇異果 1 顆 (或香蕉半根)、原味堅果 10 g。',
    steps: '燕麥與優格豆漿拌勻 (可前晚冰成隔夜燕麥)，鋪上水果與堅果；若需更高蛋白可加配 1 顆水煮蛋 (+70 kcal / 7 g 蛋白)。'
  }
];

export const WEEKLY_SHOPPING = [
  '去皮雞胸肉 1.2 至 1.5 kg (分份醃製冷藏與冷凍)',
  '鯛魚片或鮭魚或去皮雞腿排 600 至 800 g',
  '豬里肌或低脂牛板腱肉片 400 至 500 g',
  '雞蛋 2 盒 (20 顆) + 板豆腐／嫩豆腐 3 盒',
  '無糖豆漿 1L x 2 瓶 + 無糖希臘優格 1 桶',
  '地瓜 1.5 kg + 白米／燕麥片／冬粉',
  '高纖蔬菜 2.0 至 2.5 kg (花椰菜、高麗菜、青江菜、洋蔥、菇類)',
  '橄欖油噴油瓶、蒜頭、薑、薄鹽醬油、椒鹽、白胡椒'
];
