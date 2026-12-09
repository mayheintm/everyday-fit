import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import {
  getDatabase,
  ref,
  push,
  set,
  onValue,
  remove
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js";

// ==========================================
// 1. Firebase Configuration & Initialization
// ==========================================
const firebaseConfig = {
  apiKey: "AIzaSyDssi376jwTZLhwgMKQQ6iUJHBmO2-xyhY",
  authDomain: "everyday-fit-7ff63.firebaseapp.com",
  databaseURL: "https://everyday-fit-7ff63-default-rtdb.firebaseio.com",
  projectId: "everyday-fit-7ff63",
  storageBucket: "everyday-fit-7ff63.firebasestorage.app",
  messagingSenderId: "613178768631",
  appId: "1:613178768631:web:1d5f6eec830d8c2318a7f2"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getDatabase(app);

// ==========================================
// 2. Global State Variables
// ==========================================
let currentUserId = null;
let historyRecords = [];
let historyUnsubscribe = null;

let waterCount = 0;
let waterHistorySavedForCurrentRun = false;
let waterAutoResetTimer = null;

let workoutCompletedCount = 0;
let workoutHistorySavedForCurrentRun = false;
let workoutResetTimer = null;
let currentWorkoutSetIndex = 0;

let activeChartMetric = "weight"; // 'weight' | 'calories' | 'sleep' | 'water' | 'workout'
let activeChartType = "line";     // 'line' | 'bar'
let historyChartInstance = null;

// ==========================================
// 3. Multi-Language Dictionary (EN / MY / JA)
// ==========================================
const translations = {
  en: {
    txtSubtitle: "Health, Nutrition & Wellness Dashboard",
    txtWelcome: "Welcome",
    txtMealPlanPage: "Meal Plan Page",
    themeDark: "Dark Mode",
    themeLight: "Light Mode",
    txtLogout: "Logout",
    txtBodyMetrics: "⚙️ Body Metrics & Goal Settings",
    lblGender: "Gender",
    lblWeight: "Weight (kg)",
    lblHeight: "Height (cm)",
    lblAge: "Age (years)",
    lblActivity: "Activity Level",
    lblGoal: "Weight Goal",
    btnCalculate: "Calculate & Generate Plan",
    lblBmi: "Your BMI",
    lblBmiStatus: "Normal Weight",
    lblTargetCal: "Daily Target Calories",
    lblIdealWeight: "Ideal Weight Range",
    lblIdealSub: "Based on height",
    txtWaterTracker: "💧 Daily Water Intake Tracker",
    btnResetWater: "Reset Water",
    btnSaveWater: "✅ Done",
    txtWaterDesc: "Target: 2.5 Liters (10 glasses). Click glasses as you drink!",
    txtGlassesTotal: "10 glasses consumed",
    waterGoalReachedResetting: "🎉 Daily Goal Reached! Resetting to start fresh...",
    waterPartialSaved: "Saved water log!",
    txtSleepTracker: "😴 Sleep Tracker",
    txtSleepTargetBadge: "Target: 7-8 Hours",
    lblSleepInput: "Last Night Sleep (Hours):",
    btnSaveSleep: "Save Sleep",
    sleepGood: "Great job! You got enough rest.",
    sleepLow: "Try to get 7-8 hours of sleep for better recovery.",
    txtWorkout: "🏋️ Today's Workout Routine",
    btnResetWorkout: "Reset Workout",
    btnSaveWorkout: "✅ Done",
    btnSwapWorkout: "🔄 Change Exercises",
    lblWorkoutProgress: "Workout Progress",
    workoutCompletedSuffix: "Completed",
    workoutAllCompletedResetting: "🎉 All workouts completed! Resetting...",
    workoutPartialSaved: "Saved workout progress!",
    exCompletedBadge: "✓ Completed",
    txtHistory: "📊 Calculation & Health History",
    btnClearHistory: "Clear History",
    tabWeight: "Weight (kg)",
    tabCalories: "Calories (kcal)",
    tabSleep: "Sleep (hrs)",
    tabWater: "Water (glasses)",
    tabWorkout: "Workout",
    lblLineChart: "Line",
    lblBarChart: "Bar",
    chartTitleWeight: "Weight Progress Trend (kg)",
    chartTitleCalories: "Daily Target Calories Trend (kcal)",
    chartTitleSleep: "Sleep Duration Trend (hrs)",
    chartTitleWater: "Water Intake Trend (glasses)",
    chartTitleWorkout: "Workout Completion Trend (%)",
    chartNoDataMsg: "No records yet for this metric",
    thDateTime: "Date & Time",
    thType: "Type / Metric",
    thDetails: "Details / Value",
    thBmi: "BMI / Target",
    thCalories: "Calories / Status",
    thGoal: "Goal / Summary"
  },
  my: {
    txtSubtitle: "ကျန်းမာရေး၊ အာဟာရနှင့် နေထိုင်မှုစနစ် ထိန်းချုပ်ခန်း",
    txtWelcome: "ကြိုဆိုပါတယ်",
    txtMealPlanPage: "အစားအသောက် အစီအစဉ်",
    themeDark: "Dark Mode",
    themeLight: "Light Mode",
    txtLogout: "ထွက်ရန်",
    txtBodyMetrics: "⚙️ ခန္ဓာကိုယ် အချက်အလက်နှင့် ပန်းတိုင် သတ်မှတ်ချက်",
    lblGender: "လိင်",
    lblWeight: "ကိုယ်အလေးချိန် (kg)",
    lblHeight: "အရပ် (cm)",
    lblAge: "အသက် (နှစ်)",
    lblActivity: "လှုပ်ရှားမှု အဆင့်",
    lblGoal: "ကိုယ်အလေးချိန် ပန်းတိုင်",
    btnCalculate: "တွက်ချက်ပြီး အစီအစဉ်ထုတ်မည်",
    lblBmi: "သင့် BMI",
    lblBmiStatus: "ပုံမှန် ကိုယ်အလေးချိန်",
    lblTargetCal: "နေ့စဉ် လိုအပ်သော ကယ်လိုရီ",
    lblIdealWeight: "သင့်တင့်သော ကိုယ်အလေးချိန်",
    lblIdealSub: "အရပ်အပေါ် မူတည်၍",
    txtWaterTracker: "💧 နေ့စဉ် ရေသောက် မှတ်တမ်း",
    btnResetWater: "ရေပြန်စမည်",
    btnSaveWater: "✅ မှတ်မည်",
    txtWaterDesc: "ပန်းတိုင်: ၂.၅ လီတာ (၁၀ ခွက်)။ သောက်သည့်အခါ ခွက်များကို နှိပ်ပါ။",
    txtGlassesTotal: "၁၀ ခွက် သောက်ပြီးပါပြီ",
    waterGoalReachedResetting: "🎉 ရေသောက်ပန်းတိုင် ပြည့်ပါပြီ! အစက ပြန်စပါမည်...",
    waterPartialSaved: "ရေသောက်မှတ်တမ်း သိမ်းပြီးပါပြီ!",
    txtSleepTracker: "😴 အိပ်ချိန် မှတ်တမ်း",
    txtSleepTargetBadge: "ပန်းတိုင်: ၇-၈ နာရီ",
    lblSleepInput: "ယမန်ည အိပ်ချိန် (နာရီ):",
    btnSaveSleep: "အိပ်ချိန် သိမ်းမည်",
    sleepGood: "ကောင်းမွန်ပါတယ်! လုံလောက်စွာ အနားယူနိုင်ခဲ့ပါတယ်။",
    sleepLow: "ကျန်းမာရေးအတွက် ၇-၈ နာရီခန့် အိပ်စက်ရန် ကြိုးစားပါ။",
    txtWorkout: "🏋️ ယနေ့ လေ့ကျင့်ခန်း အစီအစဉ်",
    btnResetWorkout: "ပြန်စမည်",
    btnSaveWorkout: "✅ မှတ်မည်",
    btnSwapWorkout: "🔄 လေ့ကျင့်ခန်း ပြောင်းမည်",
    lblWorkoutProgress: "လေ့ကျင့်ခန်း ပြီးစီးမှု",
    workoutCompletedSuffix: "ပြီးစီး",
    workoutAllCompletedResetting: "🎉 လေ့ကျင့်ခန်း ၃ ခုလုံး ပြီးပါပြီ! အစက ပြန်စပါမည်...",
    workoutPartialSaved: "လေ့ကျင့်ခန်း မှတ်တမ်း သိမ်းပြီးပါပြီ!",
    exCompletedBadge: "✓ ပြီးပါပြီ",
    txtHistory: "📊 တွက်ချက်မှုနှင့် ကျန်းမာရေး မှတ်တမ်းများ",
    btnClearHistory: "မှတ်တမ်း ရှင်းမည်",
    tabWeight: "ကိုယ်အလေးချိန် (kg)",
    tabCalories: "ကယ်လိုရီ (kcal)",
    tabSleep: "အိပ်ချိန် (နာရီ)",
    tabWater: "ရေခွက် (ခွက်)",
    tabWorkout: "လေ့ကျင့်ခန်း",
    lblLineChart: "မျဉ်းဂရပ်",
    lblBarChart: "တိုင်ဂရပ်",
    chartTitleWeight: "ကိုယ်အလေးချိန် ပြောင်းလဲမှု ဂရပ် (kg)",
    chartTitleCalories: "နေ့စဉ် ကယ်လိုရီ ဂရပ် (kcal)",
    chartTitleSleep: "အိပ်ချိန် ဂရပ် (နာရီ)",
    chartTitleWater: "ရေသောက် မှတ်တမ်း ဂရပ် (ခွက်)",
    chartTitleWorkout: "လေ့ကျင့်ခန်း ပြီးစီးမှု ဂရပ် (%)",
    chartNoDataMsg: "ဤအမျိုးအစားအတွက် မှတ်တမ်း မရှိသေးပါ",
    thDateTime: "နေ့စွဲနှင့် အချိန်",
    thType: "အမျိုးအစား",
    thDetails: "အသေးစိတ်",
    thBmi: "BMI / ပန်းတိုင်",
    thCalories: "ကယ်လိုရီ / အခြေအနေ",
    thGoal: "ရည်မှန်းချက် / အကျဉ်းချုပ်"
  },
  ja: {
    txtSubtitle: "健康・栄養・ウェルネス ダッシュボード",
    txtWelcome: "ようこそ",
    txtMealPlanPage: "食事プランページ",
    themeDark: "Dark Mode",
    themeLight: "Light Mode",
    txtLogout: "ログアウト",
    txtBodyMetrics: "⚙️ 身体データ・目標設定",
    lblGender: "性別",
    lblWeight: "体重 (kg)",
    lblHeight: "身長 (cm)",
    lblAge: "年齢 (歳)",
    lblActivity: "活動レベル",
    lblGoal: "体重目標",
    btnCalculate: "計算してプラン作成",
    lblBmi: "あなたのBMI",
    lblBmiStatus: "標準体重",
    lblTargetCal: "1日の目標カロリー",
    lblIdealWeight: "理想体重の目安",
    lblIdealSub: "身長に基づく目安",
    txtWaterTracker: "💧 1日の水分補給トラッカー",
    btnResetWater: "水分リセット",
    btnSaveWater: "✅ 記録",
    txtWaterDesc: "目標: 2.5L（コップ10杯）。飲んだらコップをクリック！",
    txtGlassesTotal: "10杯 摂取済み",
    waterGoalReachedResetting: "🎉 目標達成！リセットして最初から再開します...",
    waterPartialSaved: "水分記録を保存しました！",
    txtSleepTracker: "😴 睡眠トラッカー",
    txtSleepTargetBadge: "目標: 7〜8時間",
    lblSleepInput: "昨晩の睡眠時間（時間）:",
    btnSaveSleep: "睡眠を保存",
    sleepGood: "素晴らしいです！十分な休息がとれています。",
    sleepLow: "回復のために7〜8時間の睡眠を目指しましょう。",
    txtWorkout: "🏋️ 今日のワークアウト",
    btnResetWorkout: "リセット",
    btnSaveWorkout: "✅ 記録",
    btnSwapWorkout: "🔄 種目を変更",
    lblWorkoutProgress: "ワークアウト進捗",
    workoutCompletedSuffix: "完了",
    workoutAllCompletedResetting: "🎉 全エクササイズ完了！リセットします...",
    workoutPartialSaved: "ワークアウト記録を保存しました！",
    exCompletedBadge: "✓ 完了",
    txtHistory: "📊 計算・健康履歴",
    btnClearHistory: "履歴を削除",
    tabWeight: "体重 (kg)",
    tabCalories: "カロリー (kcal)",
    tabSleep: "睡眠 (時間)",
    tabWater: "水分 (杯)",
    tabWorkout: "ワークアウト",
    lblLineChart: "折れ線",
    lblBarChart: "棒グラフ",
    chartTitleWeight: "体重推移グラフ (kg)",
    chartTitleCalories: "目標カロリー推移グラフ (kcal)",
    chartTitleSleep: "睡眠時間推移グラフ (時間)",
    chartTitleWater: "水分摂取推移グラフ (杯)",
    chartTitleWorkout: "ワークアウト達成率グラフ (%)",
    chartNoDataMsg: "この項目の履歴データはまだありません",
    thDateTime: "日時",
    thType: "種別 / 項目",
    thDetails: "詳細 / 値",
    thBmi: "BMI / 目標",
    thCalories: "カロリー / 状態",
    thGoal: "目標 / 概要"
  }
};

// ==========================================
// 4. Workout Exercise Sets (3 Sets)
// ==========================================
const workoutSets = [
  [
    { name: "Light Jogging", desc: "20 Mins • ~150 kcal" },
    { name: "Bodyweight Squats", desc: "3 Sets x 15 Reps" },
    { name: "Full Body Stretching", desc: "10 Mins Relax" }
  ],
  [
    { name: "Brisk Walking", desc: "25 Mins • ~130 kcal" },
    { name: "Push-Ups / Knee Push-Ups", desc: "3 Sets x 10 Reps" },
    { name: "Core Plank Hold", desc: "3 Rounds x 30 Secs" }
  ],
  [
    { name: "Jumping Jacks", desc: "3 Sets x 30 Secs" },
    { name: "Lunges", desc: "3 Sets x 12 Reps (Each Leg)" },
    { name: "Yoga Mobility Flow", desc: "15 Mins Stretch" }
  ]
];

// ==========================================
// 5. Helper Functions
// ==========================================
function getElement(id) {
  return document.getElementById(id);
}

function getCurrentLang() {
  const select = getElement('langSelect');
  const val = select?.value || localStorage.getItem('everydayFitLang') || 'en';
  return translations[val] ? val : 'en';
}

function getText(key) {
  const lang = getCurrentLang();
  return translations[lang]?.[key] ?? translations.en[key] ?? key;
}

function formatDateTime(dateObj) {
  const pad = (n) => String(n).padStart(2, '0');
  const yyyy = dateObj.getFullYear();
  const mm = pad(dateObj.getMonth() + 1);
  const dd = pad(dateObj.getDate());
  const hh = pad(dateObj.getHours());
  const min = pad(dateObj.getMinutes());
  const ss = pad(dateObj.getSeconds());
  return `${yyyy}/${mm}/${dd} ${hh}:${min}:${ss}`;
}

function setTextById(id, text) {
  const el = getElement(id);
  if (el && typeof text === 'string') {
    el.textContent = text;
  }
}

// ==========================================
// 6. Language Application & UI Sync
// ==========================================
function applyLanguage() {
  const lang = getCurrentLang();
  localStorage.setItem('everydayFitLang', lang);

  const select = getElement('langSelect');
  if (select && select.value !== lang) {
    select.value = lang;
  }

  const keysToSync = [
    'txtSubtitle', 'txtWelcome', 'txtMealPlanPage', 'txtLogout',
    'txtBodyMetrics', 'lblGender', 'lblWeight', 'lblHeight', 'lblAge',
    'lblActivity', 'lblGoal', 'btnCalculate', 'lblBmi', 'lblBmiStatus',
    'lblTargetCal', 'lblIdealWeight', 'lblIdealSub', 'txtWaterTracker',
    'btnResetWater', 'btnSaveWater', 'txtWaterDesc', 'txtGlassesTotal',
    'txtSleepTracker', 'txtSleepTargetBadge', 'lblSleepInput', 'btnSaveSleep',
    'txtWorkout', 'btnResetWorkout', 'btnSaveWorkout', 'btnSwapWorkout',
    'lblWorkoutProgress', 'txtHistory', 'btnClearHistory', 'tabWeight',
    'tabCalories', 'tabSleep', 'tabWater', 'tabWorkout', 'lblLineChart',
    'lblBarChart', 'chartNoDataMsg', 'thDateTime', 'thType', 'thDetails',
    'thBmi', 'thCalories', 'thGoal'
  ];

  keysToSync.forEach((key) => setTextById(key, getText(key)));

  [1, 2, 3].forEach((n) => {
    setTextById(`exBadge${n}`, getText('exCompletedBadge'));
  });

  const goalVal = getElement('goal')?.value || 'Gain Weight';
  setTextById('calorieGoalSub', `kcal / day (${goalVal})`);

  const isDark = document.documentElement.classList.contains('dark');
  setTextById('themeText', isDark ? getText('themeLight') : getText('themeDark'));

  renderWaterGlasses();
  updateWorkoutProgressUIOnly();
  renderHistoryTable();
  renderHistoryChart();
}

// ==========================================
// 7. Authentication & Realtime History Sync
// ==========================================
function initAuthAndHistory() {
  const historyRef = ref(db, 'everydayFit/history');

  function subscribeHistory(uid) {
    if (historyUnsubscribe) {
      historyUnsubscribe();
      historyUnsubscribe = null;
    }

    historyUnsubscribe = onValue(historyRef, (snapshot) => {
      const list = [];
      snapshot.forEach((childSnap) => {
        const val = childSnap.val() || {};
        // Show records belonging to current user OR legacy records without userId
        if (!uid || !val.userId || val.userId === uid) {
          list.push({
            id: childSnap.key,
            ...val
          });
        }
      });

      list.sort((a, b) => String(b.dateTime || "").localeCompare(String(a.dateTime || "")));
      historyRecords = list;
      renderHistoryTable();
      renderHistoryChart();
    }, (err) => {
      console.error("History listener error:", err);
    });
  }

  onAuthStateChanged(auth, (user) => {
    currentUserId = user ? user.uid : null;
    if (user && user.email) {
      setTextById('userEmailDisplay', user.email.split('@')[0]);
    }
    subscribeHistory(currentUserId);
  });

  subscribeHistory(auth.currentUser?.uid || null);

  const btnClear = getElement('btnClearHistory');
  if (btnClear) {
    btnClear.addEventListener('click', async () => {
      const uid = auth.currentUser?.uid || currentUserId;
      try {
        if (!uid) {
          await remove(historyRef);
          return;
        }
        const toDelete = historyRecords.filter((rec) => !rec.userId || rec.userId === uid);
        await Promise.all(
          toDelete.map((rec) => remove(ref(db, `everydayFit/history/${rec.id}`)))
        );
      } catch (err) {
        console.error("Clear history error:", err);
      }
    });
  }
}

function saveHistoryEntry(payload) {
  const uid = auth.currentUser?.uid || currentUserId || null;
  const historyRef = ref(db, 'everydayFit/history');
  return set(push(historyRef), {
    userId: uid,
    dateTime: formatDateTime(new Date()),
    ...payload
  }).catch((err) => console.error("History save error:", err));
}

// ==========================================
// 8. BMI & Calorie Calculator
// ==========================================
function initCalculator() {
  const btnCalc = getElement('btnCalculate');
  if (!btnCalc) return;

  btnCalc.addEventListener('click', () => {
    const gender = getElement('gender')?.value || 'Female';
    const weight = parseFloat(getElement('weight')?.value);
    const height = parseFloat(getElement('height')?.value);
    const age = parseInt(getElement('age')?.value, 10) || 27;
    const activity = getElement('activity')?.value || 'Lightly Active';
    const goal = getElement('goal')?.value || 'Gain Weight';

    if (!weight || !height || weight <= 0 || height <= 0) return;

    const heightM = height / 100;
    const bmi = Number((weight / (heightM * heightM)).toFixed(1));

    const activityFactors = {
      "Sedentary": 1.2,
      "Lightly Active": 1.375,
      "Moderately Active": 1.55,
      "Very Active": 1.725
    };
    const factor = activityFactors[activity] || 1.375;

    let bmr = 10 * weight + 6.25 * height - 5 * age;
    bmr += gender === 'Male' ? 5 : -161;
    let targetCalories = Math.round(bmr * factor);

    if (goal === "Lose Weight") targetCalories -= 300;
    if (goal === "Gain Weight") targetCalories += 300;

    const minIdeal = Math.round(18.5 * heightM * heightM);
    const maxIdeal = Math.round(24.9 * heightM * heightM);

    setTextById('bmiDisplay', String(bmi));
    setTextById('calorieDisplay', String(targetCalories));
    setTextById('calorieGoalSub', `kcal / day (${goal})`);
    setTextById('idealWeightValue', `${minIdeal} - ${maxIdeal}`);

    saveHistoryEntry({
      type: "Body Metrics",
      weight,
      height,
      bmi,
      calories: targetCalories,
      goal
    });
  });
}

// ==========================================
// 9. Water Tracker (Partial Done + 10 Glasses Auto-Save & Auto-Reset)
// ==========================================
function renderWaterGlasses() {
  const container = getElement('waterContainer');
  const countEl = getElement('waterConsumedCount');
  const alertEl = getElement('waterAlert');
  if (!container) return;

  container.innerHTML = "";
  for (let i = 1; i <= 10; i++) {
    const filled = i <= waterCount;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `px-3 py-2 rounded-xl border text-xs font-bold transition cursor-pointer ${
      filled
        ? 'bg-sky-500 text-white border-sky-600 shadow-sm'
        : 'bg-gray-50 dark:bg-gray-700 text-gray-600 dark:text-gray-300 border-gray-200 dark:border-gray-600 hover:border-sky-400'
    }`;
    btn.textContent = `${filled ? '🥛' : '🫗'} ${i}`;
    btn.onclick = () => {
      if (waterAutoResetTimer) {
        clearTimeout(waterAutoResetTimer);
        waterAutoResetTimer = null;
      }
      waterCount = (waterCount === i) ? i - 1 : i;
      if (waterCount < 10) {
        waterHistorySavedForCurrentRun = false;
      }
      if (alertEl && alertEl.textContent === getText('waterPartialSaved')) {
        alertEl.textContent = "";
      }
      renderWaterGlasses();
    };
    container.appendChild(btn);
  }

  if (countEl) countEl.textContent = String(waterCount);
  if (alertEl && waterCount >= 10) {
    alertEl.textContent = getText('waterGoalReachedResetting');
  }

  if (waterCount >= 10) {
    if (!waterHistorySavedForCurrentRun) {
      waterHistorySavedForCurrentRun = true;
      saveHistoryEntry({
        type: "Water Tracker",
        glasses: 10,
        status: "Goal Met"
      });
    }

    if (!waterAutoResetTimer) {
      waterAutoResetTimer = setTimeout(() => {
        waterCount = 0;
        waterHistorySavedForCurrentRun = false;
        waterAutoResetTimer = null;
        if (alertEl && alertEl.textContent === getText('waterGoalReachedResetting')) {
          alertEl.textContent = "";
        }
        renderWaterGlasses();
      }, 1200);
    }
  }
}

function initWaterTracker() {
  const btnSaveWater = getElement('btnSaveWater');
  const btnResetWater = getElement('btnResetWater');
  const alertEl = getElement('waterAlert');

  renderWaterGlasses();

  if (btnSaveWater) {
    btnSaveWater.addEventListener('click', async () => {
      if (waterCount <= 0) return;

      if (waterAutoResetTimer) {
        clearTimeout(waterAutoResetTimer);
        waterAutoResetTimer = null;
      }

      const savedGlasses = waterCount;
      await saveHistoryEntry({
        type: "Water Tracker",
        glasses: savedGlasses,
        status: savedGlasses >= 10 ? "Goal Met" : `${savedGlasses} / 10 Glasses`
      });

      waterCount = 0;
      waterHistorySavedForCurrentRun = false;
      if (alertEl) {
        alertEl.textContent = getText('waterPartialSaved');
      }
      renderWaterGlasses();
    });
  }

  if (btnResetWater) {
    btnResetWater.addEventListener('click', () => {
      if (waterAutoResetTimer) {
        clearTimeout(waterAutoResetTimer);
        waterAutoResetTimer = null;
      }
      waterCount = 0;
      waterHistorySavedForCurrentRun = false;
      if (alertEl) {
        alertEl.textContent = "";
      }
      renderWaterGlasses();
    });
  }
}

// ==========================================
// 10. Sleep Tracker
// ==========================================
function initSleepTracker() {
  const btnSaveSleep = getElement('btnSaveSleep');
  if (!btnSaveSleep) return;

  btnSaveSleep.addEventListener('click', () => {
    const hours = parseFloat(getElement('sleepInput')?.value);
    if (!hours || hours <= 0) return;

    const isGood = hours >= 7 && hours <= 9;
    setTextById('sleepStatus', isGood ? getText('sleepGood') : getText('sleepLow'));

    saveHistoryEntry({
      type: "Sleep Tracker",
      hours,
      status: isGood ? "Optimal Rest" : "Needs Adjustment"
    });
  });
}

// ==========================================
// 11. Workout Routine (Swap + Partial Done + Auto-Save & Auto-Reset on 3/3)
// ==========================================
function getWorkoutCheckboxes() {
  return [getElement('chkEx1'), getElement('chkEx2'), getElement('chkEx3')].filter(Boolean);
}

function updateWorkoutProgressUIOnly() {
  const checkboxes = getWorkoutCheckboxes();
  const completed = checkboxes.filter((c) => c.checked).length;
  workoutCompletedCount = completed;

  setTextById('workoutProgressText', `${completed} / ${checkboxes.length} ${getText('workoutCompletedSuffix')}`);
  const progressBar = getElement('workoutProgressBar');
  if (progressBar) {
    progressBar.style.width = `${checkboxes.length ? (completed / checkboxes.length) * 100 : 0}%`;
  }

  [1, 2, 3].forEach((n) => {
    const badge = getElement(`exBadge${n}`);
    const chk = getElement(`chkEx${n}`);
    if (badge && chk) {
      badge.classList.toggle('hidden', !chk.checked);
    }
  });
}

function applyWorkoutSet(setIndex) {
  const exercises = workoutSets[setIndex % workoutSets.length];
  exercises.forEach((ex, idx) => {
    const num = idx + 1;
    setTextById(`exName${num}`, ex.name);
    setTextById(`exDesc${num}`, ex.desc);
    const chkEl = getElement(`chkEx${num}`);
    if (chkEl) chkEl.checked = false;
  });

  workoutCompletedCount = 0;
  workoutHistorySavedForCurrentRun = false;
  if (workoutResetTimer) {
    clearTimeout(workoutResetTimer);
    workoutResetTimer = null;
  }
  setTextById('workoutAlert', "");
  updateWorkoutProgressUIOnly();
}

function initWorkoutTracker() {
  const checkboxes = getWorkoutCheckboxes();
  const btnResetWorkout = getElement('btnResetWorkout');
  const btnSaveWorkout = getElement('btnSaveWorkout');
  const btnSwapWorkout = getElement('btnSwapWorkout');

  function handleWorkoutChange() {
    updateWorkoutProgressUIOnly();
    const completed = checkboxes.filter((c) => c.checked).length;

    if (completed === checkboxes.length && checkboxes.length > 0) {
      if (!workoutHistorySavedForCurrentRun) {
        workoutHistorySavedForCurrentRun = true;
        setTextById('workoutAlert', getText('workoutAllCompletedResetting'));

        const doneNames = [1, 2, 3]
          .filter((n) => getElement(`chkEx${n}`)?.checked)
          .map((n) => getElement(`exName${n}`)?.textContent || `Exercise ${n}`);

        saveHistoryEntry({
          type: "Workout Routine",
          completedCount: completed,
          totalCount: checkboxes.length,
          exercises: doneNames,
          status: "Completed"
        });
      }

      if (!workoutResetTimer) {
        workoutResetTimer = setTimeout(() => {
          checkboxes.forEach((chk) => { chk.checked = false; });
          workoutHistorySavedForCurrentRun = false;
          workoutResetTimer = null;
          setTextById('workoutAlert', "");
          updateWorkoutProgressUIOnly();
        }, 1200);
      }
    } else {
      if (workoutResetTimer) {
        clearTimeout(workoutResetTimer);
        workoutResetTimer = null;
      }
      if (completed < checkboxes.length) {
        workoutHistorySavedForCurrentRun = false;
        const alertEl = getElement('workoutAlert');
        if (alertEl && alertEl.textContent === getText('workoutAllCompletedResetting')) {
          alertEl.textContent = "";
        }
      }
    }
  }

  checkboxes.forEach((chk) => chk.addEventListener('change', handleWorkoutChange));

  if (btnSaveWorkout) {
    btnSaveWorkout.addEventListener('click', async () => {
      const completed = checkboxes.filter((c) => c.checked).length;
      if (completed <= 0) return;

      if (workoutResetTimer) {
        clearTimeout(workoutResetTimer);
        workoutResetTimer = null;
      }

      const doneNames = [1, 2, 3]
        .filter((n) => getElement(`chkEx${n}`)?.checked)
        .map((n) => getElement(`exName${n}`)?.textContent || `Exercise ${n}`);

      await saveHistoryEntry({
        type: "Workout Routine",
        completedCount: completed,
        totalCount: checkboxes.length,
        exercises: doneNames,
        status: completed === checkboxes.length ? "Completed" : `${completed} / ${checkboxes.length} Done`
      });

      setTextById('workoutAlert', getText('workoutPartialSaved'));
      checkboxes.forEach((chk) => { chk.checked = false; });
      workoutHistorySavedForCurrentRun = false;
      updateWorkoutProgressUIOnly();
    });
  }

  if (btnSwapWorkout) {
    btnSwapWorkout.addEventListener('click', () => {
      currentWorkoutSetIndex = (currentWorkoutSetIndex + 1) % workoutSets.length;
      applyWorkoutSet(currentWorkoutSetIndex);
    });
  }

  if (btnResetWorkout) {
    btnResetWorkout.addEventListener('click', () => {
      checkboxes.forEach((chk) => { chk.checked = false; });
      workoutHistorySavedForCurrentRun = false;
      setTextById('workoutAlert', "");
      if (workoutResetTimer) {
        clearTimeout(workoutResetTimer);
        workoutResetTimer = null;
      }
      updateWorkoutProgressUIOnly();
    });
  }

  updateWorkoutProgressUIOnly();
}

// ==========================================
// 12. History Table & Chart.js Visualization
// ==========================================
function renderHistoryTable() {
  const tbody = getElement('historyTable');
  if (!tbody) return;

  if (!historyRecords.length) {
    tbody.innerHTML = `
      <tr>
        <td colspan="6" class="p-4 text-center text-gray-400 italic">${getText('chartNoDataMsg')}</td>
      </tr>
    `;
    return;
  }

  tbody.innerHTML = "";
  historyRecords.forEach((rec) => {
    let details = "-";
    let bmiOrTarget = "-";
    let calOrStatus = "-";
    let goalOrSummary = "-";

    if (rec.type === "Body Metrics") {
      details = `Weight: ${rec.weight ?? "-"}kg, Height: ${rec.height ?? "-"}cm`;
      bmiOrTarget = `BMI: ${rec.bmi ?? "-"}`;
      calOrStatus = `${rec.calories ?? "-"} kcal`;
      goalOrSummary = rec.goal || "-";
    } else if (rec.type === "Water Tracker") {
      details = `${rec.glasses ?? 0} glasses`;
      bmiOrTarget = "Target: 10 glasses";
      calOrStatus = rec.status || "Logged";
      goalOrSummary = "Hydration";
    } else if (rec.type === "Sleep Tracker") {
      details = `${rec.hours ?? "-"} hours`;
      bmiOrTarget = "Target: 7-8 hrs";
      calOrStatus = rec.status || "Logged";
      goalOrSummary = "Sleep";
    } else if (rec.type === "Workout Routine") {
      const done = rec.completedCount ?? 0;
      const total = rec.totalCount ?? 3;
      details = `${done} / ${total} exercises`;
      bmiOrTarget = `${Math.round((done / total) * 100)}%`;
      calOrStatus = rec.status || "Logged";
      goalOrSummary = Array.isArray(rec.exercises) && rec.exercises.length
        ? rec.exercises.join(", ")
        : "Workout";
    }

    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td class="p-3.5">${rec.dateTime || "-"}</td>
      <td class="p-3.5 font-semibold text-gray-800 dark:text-white">${rec.type || "-"}</td>
      <td class="p-3.5">${details}</td>
      <td class="p-3.5">${bmiOrTarget}</td>
      <td class="p-3.5 text-emerald-600 dark:text-emerald-400 font-bold">${calOrStatus}</td>
      <td class="p-3.5 text-emerald-600 dark:text-emerald-400 font-bold">${goalOrSummary}</td>
    `;
    tbody.appendChild(tr);
  });
}

function extractSeriesForMetric(metric) {
  const filtered = historyRecords
    .filter((rec) => {
      if (metric === 'weight') return rec.type === 'Body Metrics' && typeof rec.weight === 'number';
      if (metric === 'calories') return rec.type === 'Body Metrics' && typeof rec.calories === 'number';
      if (metric === 'sleep') return rec.type === 'Sleep Tracker' && typeof rec.hours === 'number';
      if (metric === 'water') return rec.type === 'Water Tracker';
      if (metric === 'workout') return rec.type === 'Workout Routine';
      return false;
    })
    .slice()
    .reverse();

  const labels = filtered.map((rec) => rec.dateTime || "");
  const values = filtered.map((rec) => {
    if (metric === 'weight') return rec.weight;
    if (metric === 'calories') return rec.calories;
    if (metric === 'sleep') return rec.hours;
    if (metric === 'water') return rec.glasses ?? 0;
    if (metric === 'workout') {
      const done = rec.completedCount ?? 0;
      const total = rec.totalCount ?? 3;
      return Math.round((done / total) * 100);
    }
    return 0;
  });

  return { labels, values };
}

function getChartTitleByMetric(metric) {
  const map = {
    weight: getText('chartTitleWeight'),
    calories: getText('chartTitleCalories'),
    sleep: getText('chartTitleSleep'),
    water: getText('chartTitleWater'),
    workout: getText('chartTitleWorkout')
  };
  return map[metric] || metric;
}

function renderHistoryChart() {
  const canvas = getElement('historyChart');
  const noDataEl = getElement('chartNoDataMsg');
  setTextById('chartTitleText', getChartTitleByMetric(activeChartMetric));

  if (!canvas || typeof Chart === 'undefined') return;

  const { labels, values } = extractSeriesForMetric(activeChartMetric);
  if (noDataEl) {
    noDataEl.classList.toggle('hidden', values.length > 0);
  }

  if (historyChartInstance) {
    historyChartInstance.destroy();
    historyChartInstance = null;
  }

  historyChartInstance = new Chart(canvas.getContext('2d'), {
    type: activeChartType,
    data: {
      labels,
      datasets: [
        {
          label: getChartTitleByMetric(activeChartMetric),
          data: values,
          borderColor: "#10b981",
          backgroundColor: activeChartType === 'bar' ? "rgba(16, 185, 129, 0.55)" : "#10b981",
          borderWidth: 2,
          tension: 0.3,
          fill: false
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        y: { beginAtZero: true }
      }
    }
  });
}

function syncMetricTabStyles() {
  document.querySelectorAll('.history-metric-btn').forEach((btn) => {
    const isActive = btn.getAttribute('data-metric') === activeChartMetric;
    btn.classList.toggle('bg-emerald-600', isActive);
    btn.classList.toggle('text-white', isActive);
    btn.classList.toggle('shadow-sm', isActive);
    btn.classList.toggle('bg-white', !isActive);
    btn.classList.toggle('text-gray-600', !isActive);
  });

  const btnLine = getElement('btnChartLine');
  const btnBar = getElement('btnChartBar');
  if (btnLine && btnBar) {
    const lineActive = activeChartType === 'line';
    btnLine.classList.toggle('bg-emerald-100', lineActive);
    btnLine.classList.toggle('text-emerald-700', lineActive);
    btnBar.classList.toggle('bg-emerald-100', !lineActive);
    btnBar.classList.toggle('text-emerald-700', !lineActive);
  }
}

function initChartControls() {
  document.querySelectorAll('.history-metric-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const metric = btn.getAttribute('data-metric');
      if (metric) {
        activeChartMetric = metric;
        syncMetricTabStyles();
        renderHistoryChart();
      }
    });
  });

  const btnLine = getElement('btnChartLine');
  const btnBar = getElement('btnChartBar');

  if (btnLine) {
    btnLine.addEventListener('click', () => {
      activeChartType = 'line';
      syncMetricTabStyles();
      renderHistoryChart();
    });
  }

  if (btnBar) {
    btnBar.addEventListener('click', () => {
      activeChartType = 'bar';
      syncMetricTabStyles();
      renderHistoryChart();
    });
  }

  syncMetricTabStyles();
}

// ==========================================
// 13. Dark Mode Toggle
// ==========================================
function initDarkMode() {
  const btnDark = getElement('btnToggleDarkMode');
  const savedTheme = localStorage.getItem('everydayFitTheme');
  if (savedTheme === 'dark') {
    document.documentElement.classList.add('dark');
    setTextById('themeIcon', '☀️');
  }

  if (btnDark) {
    btnDark.addEventListener('click', () => {
      const isDark = document.documentElement.classList.toggle('dark');
      localStorage.setItem('everydayFitTheme', isDark ? 'dark' : 'light');
      setTextById('themeIcon', isDark ? '☀️' : '🌙');
      setTextById('themeText', isDark ? getText('themeLight') : getText('themeDark'));
    });
  }
}

// ==========================================
// 14. DOMContentLoaded Entry Point
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
  const langSelect = getElement('langSelect');
  const savedLang = localStorage.getItem('everydayFitLang');
  if (langSelect && savedLang && translations[savedLang]) {
    langSelect.value = savedLang;
  }
  if (langSelect) {
    langSelect.addEventListener('change', applyLanguage);
  }

  initDarkMode();
  initAuthAndHistory();
  initCalculator();
  initWaterTracker();
  initSleepTracker();
  initWorkoutTracker();
  initChartControls();
  applyLanguage();
});