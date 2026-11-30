import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { getDatabase, ref, set, push, remove, onValue, query, orderByChild, equalTo } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-database.js";
import { getAuth, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";

// --- Firebase Configuration ---
const firebaseConfig = {
  apiKey: "AIzaSyDssi376jwTZLhwgMKQQ6iUJHBmO2-xyhY",
  authDomain: "everyday-fit-7ff63.firebaseapp.com",
  databaseURL: "https://everyday-fit-7ff63-default-rtdb.firebaseio.com",
  projectId: "everyday-fit-7ff63",
  storageBucket: "everyday-fit-7ff63.firebasestorage.app",
  messagingSenderId: "613178768631",
  appId: "1:613178768631:web:1d5f6eec830d8c2318a7f2"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getDatabase(app);
const auth = getAuth(app);

let currentUserId = null;

// --- Translations Dictionary ---
const translations = {
  en: {
    themeText: "Dark Mode",
    bodyMetrics: "⚙️ Body Metrics & Goal Settings",
    lblGender: "Gender",
    lblWeight: "Weight (kg)",
    lblHeight: "Height (cm)",
    lblAge: "Age (years)",
    lblActivity: "Activity Level",
    lblGoal: "Weight Goal",
    btnCalculate: "Calculate & Generate Plan",
    lblBmi: "Your BMI",
    lblTargetCal: "Daily Target Calories",
    lblIdealWeight: "Ideal Weight Range",
    lblIdealSub: "Based on height",
    tabToday: "Today's Recommended Meals",
    tabWeek: "📅 7-Day Plan",
    tabMonth: "📅 30-Day Full Monthly Plan",
    lblBreakfastTitle: "Breakfast",
    lblLunchTitle: "Lunch",
    lblDinnerTitle: "Dinner",
    lblRecipeHeader: "🍳 Full Recipe & Instructions:",
    btnSwapBf: "🔄 Swap Breakfast",
    btnSwapLu: "🔄 Swap Lunch",
    btnSwapDn: "🔄 Swap Dinner",
    btnViewRecipe: "View Recipe",
    txtWeekDesc: "Detailed 7-Day Structured Meal Schedule with Full Ingredients & Calories:",
    txtMonthDesc: "Full 30-Day Detailed Monthly Nutritional Plan (Click any day to view full recipes):",
    txtWaterTracker: "💧 Daily Water Intake Tracker",
    btnResetWater: "Reset Water",
    txtWaterDesc: "Target: 2.5 Liters (11 glasses). Click glasses as you drink!",
    txtGlassesTotal: "10 glasses consumed",
    txtSleepTracker: "😴 Sleep Tracker",
    txtSleepTargetBadge: "Target: 7-8 Hours",
    lblSleepInput: "Last Night Sleep (Hours):",
    btnSaveSleep: "Save Sleep",
    txtWorkout: "🏋️ Today's Workout Routine",
    btnResetWorkout: "Reset Workout",
    btnSwapWorkout: "🔄 Change Exercises",
    lblWorkoutProgress: "Workout Progress",
    txtHistory: "📊 Calculation & Health History",
    btnClearHistory: "Clear History",
    thDateTime: "Date & Time",
    thType: "Type / Metric",
    thDetails: "Details / Value",
    thBmi: "BMI / Target",
    thCalories: "Calories / Status",
    thGoal: "Goal / Summary",
    modalTitle: "Day Meal Details",
    btnClose: "Close"
  },
  my: {
    themeText: "အမှောင်စနစ်",
    bodyMetrics: "⚙️ ကိုယ်အလေးချိန်နှင့် ပန်းတိုင်သတ်မှတ်ချက်များ",
    lblGender: "ကျား/မ",
    lblWeight: "ကိုယ်အလေးချိန် (ကေဂျီ)",
    lblHeight: "အရပ်အမြင့် (စင်တီမီတာ)",
    lblAge: "အသက် (နှစ်)",
    lblActivity: "လှုပ်ရှားမှုနှုန်း",
    lblGoal: "ကိုယ်အလေးချိန်ပန်းတိုင်",
    btnCalculate: "တွက်ချက်ပြီး အစီအစဉ်ထုတ်မည်",
    lblBmi: "သင့်ရဲ့ BMI",
    lblTargetCal: "နေ့စဥ်စားသုံးရန် ကယ်လိုရီပမာဏ",
    lblIdealWeight: "သင့်လျော်သော ကိုယ်အလေးချိန်အတိုင်းအတာ",
    lblIdealSub: "အရပ်အမြင့်ပေါ်မူတည်သည်",
    tabToday: "ယနေ့အတွက် အကြံပြုအစားအစာများ",
    tabWeek: "📅 ၇ ရက်စာ အစီအစဉ်",
    tabMonth: "📅 ရက်ပေါင်း ၃၀ စာ အစီအစဉ်အပြည့်အစုံ",
    lblBreakfastTitle: "နံနက်စာ",
    lblLunchTitle: "နေ့လယ်စာ",
    lblDinnerTitle: "ညစာ",
    lblRecipeHeader: "🍳 ပြုလုပ်နည်း အပြည့်အစုံ:",
    btnSwapBf: "🔄 နံနက်စာ လဲလှယ်မည်",
    btnSwapLu: "🔄 နေ့လယ်စာ လဲလှယ်မည်",
    btnSwapDn: "🔄 ညစာ လဲလှယ်မည်",
    btnViewRecipe: "ချက်ပြုတ်နည်း ကြည့်ရန်",
    txtWeekDesc: "၇ ရက်စာ စားသောက်မည့် အစီအစဉ် အသေးစိတ်နှင့် ကယ်လိုရီပမာဏများ:",
    txtMonthDesc: "ရက်ပေါင်း ၃၀ စာ အာဟာရအစီအစဉ် (ချက်ပြုတ်နည်းကြည့်ရန် ရက်ကိုနှိပ်ပါ):",
    txtWaterTracker: "💧 နေ့စဥ် ရေသောက်သုံးမှု မှတ်တမ်း",
    btnResetWater: "ရေမှတ်တမ်း ဖျက်မည်",
    txtWaterDesc: "ပန်းတိုင်: ၂.၅ လီတာ (ဖန်ခွက် ၁ ခွက်)။ သောက်ပြီးတိုင်း ခွက်များကို နှိပ်ပါ!",
    txtGlassesTotal: "ဖန်ခွက် သောက်ပြီးစီးသည်",
    txtSleepTracker: "😴 အိပ်စက်ချိန် မှတ်တမ်း",
    txtSleepTargetBadge: "ပန်းတိုင်: ၇-၈ နာရီ",
    lblSleepInput: "မနေ့ညက အိပ်ခဲ့သည့်အချိန် (နာရီ):",
    btnSaveSleep: "အိပ်စက်ချိန် သိမ်းမည်",
    txtWorkout: "🏋️ ယနေ့ လေ့ကျင့်ခန်း အစီအစဉ်",
    btnResetWorkout: "လေ့ကျင့်ခန်း ဖျက်မည်",
    btnSwapWorkout: "🔄 လေ့ကျင့်ခန်းများ ပြောင်းမည်",
    lblWorkoutProgress: "လေ့ကျင့်ခန်း ပြီးစီးမှု",
    txtHistory: "📊 တွက်ချက်မှုနှင့် ကျန်းမာရေး မှတ်တမ်းဟောင်း",
    btnClearHistory: "မှတ်တမ်းဖျက်မည်",
    thDateTime: "ရက်စွဲနှင့် အချိန်",
    thType: "အမျိုးအစား",
    thDetails: "အသေးစိတ်/တန်ဖိုး",
    thBmi: "BMI / ပန်းတိုင်",
    thCalories: "ကယ်လိုရီ / အခြေအနေ",
    thGoal: "ပန်းတိုင် / အနှစ်ချုပ်",
    modalTitle: "နေ့အလိုက် အစားအစာ အသေးစိတ်",
    btnClose: "ပိတ်မည်"
  },
  ja: {
    themeText: "ダークモード",
    bodyMetrics: "⚙️ 身体測定と目標設定",
    lblGender: "性別",
    lblWeight: "体重 (kg)",
    lblHeight: "身長 (cm)",
    lblAge: "年齢 (歳)",
    lblActivity: "活動レベル",
    lblGoal: "体重目標",
    btnCalculate: "計算してプランを作成",
    lblBmi: "あなたのBMI",
    lblTargetCal: "1日の目標カロリー",
    lblIdealWeight: "理想体重範囲",
    lblIdealSub: "身長に基づく",
    tabToday: "本日の推奨メニュー",
    tabWeek: "📅 7日間プラン",
    tabMonth: "📅 30日間月間プラン",
    lblBreakfastTitle: "朝食",
    lblLunchTitle: "昼食",
    lblDinnerTitle: "夕食",
    lblRecipeHeader: "🍳 レシピと作り方:",
    btnSwapBf: "🔄 朝食を変更",
    btnSwapLu: "🔄 昼食を変更",
    btnSwapDn: "🔄 夕食を変更",
    btnViewRecipe: "レシピを見る",
    txtWeekDesc: "詳細な7日間の献立スケジュール（材料とカロリー付き）:",
    txtMonthDesc: "30日間の詳細な栄養プラン（日付をクリックしてレシピを表示）:",
    txtWaterTracker: "💧 水分補給トラッカー",
    btnResetWater: "水分をリセット",
    txtWaterDesc: "目標: 2.5リットル（コップ10杯）。飲んだらグラスをクリック！",
    txtGlassesTotal: "杯 摂取完了",
    txtSleepTracker: "😴 睡眠トラッカー",
    txtSleepTargetBadge: "目標: 7〜8時間",
    lblSleepInput: "昨夜の睡眠時間 (時間):",
    btnSaveSleep: "睡眠を保存",
    txtWorkout: "🏋️ 本日のワークアウト",
    btnResetWorkout: "ワークアウトをリセット",
    btnSwapWorkout: "🔄 エクササイズを変更",
    lblWorkoutProgress: "ワークアウトの進捗",
    txtHistory: "📊 計算・健康履歴",
    btnClearHistory: "履歴をクリア",
    thDateTime: "日時",
    thType: "種類 / 測定値",
    thDetails: "詳細",
    thBmi: "BMI / 目標",
    thCalories: "カロリー / ステータス",
    thGoal: "目標 / 概要",
    modalTitle: "一日の食事詳細",
    btnClose: "閉じる"
  }
};

// --- Helper Functions ---
function getElement(id) {
  return document.getElementById(id);
}

function getCurrentLang() {
  return getElement('langSelect')?.value || 'en';
}

function getMealText(fieldValue, lang = getCurrentLang()) {
  if (fieldValue && typeof fieldValue === 'object') {
    return fieldValue[lang] || fieldValue.en || fieldValue.my || fieldValue.ja || '';
  }
  return fieldValue || '';
}

function formatDateTime(date = new Date()) {
  return `${date.getFullYear()}/${String(date.getMonth() + 1).padStart(2, '0')}/${String(date.getDate()).padStart(2, '0')} ${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}:${String(date.getSeconds()).padStart(2, '0')}`;
}

// --- Meal Datasets (3 Languages: en, my, ja) ---
const breakfastOptions = [
  {
    name: {
      en: "Avocado Toast with Eggs & Honey Yogurt",
      my: "ထောပတ်သီးပေါင်မုန့်ကြက်ဥနှင့် ပျားရည်ဒိန်ချဉ်",
      ja: "アボカドトースト・卵・はちみつヨーグルト"
    },
    cal: 450,
    ing: {
      en: "Whole grain bread, Avocado, 2 Boiled eggs, Greek yogurt, Honey",
      my: "ဂျုံကြမ်းပေါင်မုန့်၊ ထောပတ်သီး၊ ပြုတ်ထားသောကြက်ဥ ၂ လုံး၊ ဂရိဒိန်ချဉ်၊ ပျားရည်",
      ja: "全粒粉パン、アボカド、ゆで卵2個、ギリシャヨーグルト、はちみつ"
    },
    step1: {
      en: "Toast 2 slices of whole grain bread and mash 1/2 ripe avocado on top.",
      my: "ဂျုံကြမ်းပေါင်မုန့် ၂ ချပ်ကို မီးကင်ပြီး မှည့်နေသော ထောပတ်သီးတစ်ခြမ်းကို ချေ၍ အပေါ်မှ တင်ပါ။",
      ja: "全粒粉パン2枚をトーストし、熟したアボカド1/2個をつぶしてのせます。"
    },
    step2: {
      en: "Top with 2 soft-boiled eggs, salt, and pepper.",
      my: "အနှစ်ပျော့ပြုတ်ထားသော ကြက်ဥ ၂ လုံး၊ ဆားနှင့် ငရုတ်ကောင်းမှုန့် အနည်းငယ် ထည့်ပါ။",
      ja: "半熟ゆで卵2個をのせ、塩とこしょうで味を調えます。"
    },
    step3: {
      en: "Serve alongside 150g Greek yogurt drizzled with honey.",
      my: "ဂရိဒိန်ချဉ် ၁၅၀ ဂရမ်ပေါ်တွင် ပျားရည်ဆမ်း၍ တွဲဖက်သုံးဆောင်ပါ။",
      ja: "ギリシャヨーグルト150gにはちみつをかけ、一緒に添えます。"
    }
  },
  {
    name: {
      en: "Oatmeal Banana Bowl with Almond Butter",
      my: "ဗာဒံထောပတ်နှင့် ငှက်ပျောသီးအုတ်ဂျုံပန်းကန်",
      ja: "アーモンドバター＆バナナオートミールボウル"
    },
    cal: 420,
    ing: {
      en: "Rolled oats, Almond milk, 1 Banana, 1 tbsp Almond butter, Chia seeds",
      my: "အုတ်ဂျုံ၊ ဗာဒံနို့၊ ငှက်ပျောသီး ၁ လုံး၊ ဗာဒံထောပတ် စားပွဲဇွန်း ၁ ဇွန်း၊ ချီယာစေ့",
      ja: "ロールドオーツ、アーモンドミルク、バナナ1本、アーモンドバター大さじ1、チアシード"
    },
    step1: {
      en: "Cook rolled oats in almond milk over medium heat.",
      my: "မီးအသင့်တင့်ဖြင့် အုတ်ဂျုံကို ဗာဒံနို့ထဲတွင် ကျက်သည်အထိ ကျိုပါ။",
      ja: "中火でアーモンドミルクを使い、ロールドオーツを煮ます。"
    },
    step2: {
      en: "Top with sliced banana and a tablespoon of almond butter.",
      my: "လှီးထားသော ငှက်ပျောသီးနှင့် ဗာဒံထောပတ် စားပွဲဇွန်း ၁ ဇွန်း ထည့်ပါ။",
      ja: "スライスしたバナナとアーモンドバター大さじ1をのせます。"
    },
    step3: {
      en: "Sprinkle chia seeds and enjoy warm.",
      my: "ချီယာစေ့ဖြူးပြီး ပူပူနွေးနွေး သုံးဆောင်ပါ။",
      ja: "チアシードをふりかけ、温かいうちに召し上がってください。"
    }
  },
  {
    name: {
      en: "Japanese Tamagoyaki & Salmon Breakfast Set",
      my: "ဂျပန်စတိုင် ကြက်ဥလိပ်နှင့် ဆယ်လ်မွန် နံနက်စာအစုံ",
      ja: "だし巻き卵と焼き鮭の和朝食セット"
    },
    cal: 460,
    ing: {
      en: "Grilled Salmon, Rolled Omelet (Tamagoyaki), Steamed Rice, Miso Soup",
      my: "ကင်ထားသော ဆယ်လ်မွန်ငါး၊ ကြက်ဥလိပ် (Tamagoyaki)၊ ထမင်းဖြူ၊ မီဆိုစွပ်ပြုတ်",
      ja: "焼き鮭、だし巻き卵、ご飯、味噌汁"
    },
    step1: {
      en: "Grill a small fillet of salted salmon until crisp.",
      my: "ဆားနယ်ထားသော ဆယ်လ်မွန်ငါးအသားလွှာကို ကြွပ်ရွလာသည်အထိ ကင်ပါ။",
      ja: "塩鮭の切り身を皮がパリッとするまで焼きます。"
    },
    step2: {
      en: "Prepare 2-egg Japanese rolled omelet (tamagoyaki).",
      my: "ကြက်ဥ ၂ လုံးဖြင့် ဂျပန်စတိုင် ကြက်ဥလိပ် ပြုလုပ်ပါ။",
      ja: "卵2個を使ってだし巻き卵を作ります。"
    },
    step3: {
      en: "Serve with a bowl of rice and warm miso soup.",
      my: "ထမင်းတစ်ပန်းကန်၊ မီဆိုစွပ်ပြုတ်ပူပူတို့နှင့် တွဲဖက်သုံးဆောင်ပါ။",
      ja: "ご飯と温かい味噌汁を添えて完成です。"
    }
  }
];

const lunchOptions = [
  {
    name: {
      en: "Chicken Teriyaki Rice Bowl with Broccoli",
      my: "ဘရိုကိုလီနှင့် တယ်ရီယာကီ ကြက်သားထမင်းပန်းကန်",
      ja: "チキン照り焼き丼・ブロッコリー添え"
    },
    cal: 680,
    ing: {
      en: "Grilled Chicken thigh, Japanese White Rice, Broccoli, Teriyaki sauce",
      my: "ကင်ထားသော ကြက်ပေါင်သား၊ ဂျပန်ဆန်ထမင်းဖြူ၊ ဘရိုကိုလီ၊ တယ်ရီယာကီဆော့စ်",
      ja: "鶏もも肉、白米、ブロッコリー、照り焼きソース"
    },
    step1: {
      en: "Pan-sear 180g chicken thigh until golden and glaze with teriyaki sauce.",
      my: "ကြက်ပေါင်သား ၁၈၀ ဂရမ်ကို ရွှေဝါရောင်သန်းလာသည်အထိ ကြော်ပြီး တယ်ရီယာကီဆော့စ် သုတ်ပါ။",
      ja: "鶏もも肉180gを焼き色がつくまで焼き、照り焼きソースを絡めます。"
    },
    step2: {
      en: "Serve over a bowl of steamed white rice (200g).",
      my: "ပေါင်းထားသော ထမင်းဖြူ (၂၀၀ ဂရမ်) ပေါ်တွင် တင်ပါ။",
      ja: "温かい白米（200g）の上に盛り付けます。"
    },
    step3: {
      en: "Add steamed broccoli and sprinkle sesame seeds on top.",
      my: "ပြုတ်ထားသော ဘရိုကိုလီထည့်ပြီး နှမ်းစေ့အနည်းငယ် ဖြူးပါ။",
      ja: "茹でたブロッコリーを添え、ごまをふりかけます。"
    }
  },
  {
    name: {
      en: "Quinoa Salmon Salad with Avocado & Lemon Dressing",
      my: "ထောပတ်သီးနှင့် သံပရာသီးဆော့စ်ပါ ကွီနွာဆယ်လ်မွန်သုပ်",
      ja: "キヌアとサーモンのアボカドサラダ（レモン風味）"
    },
    cal: 620,
    ing: {
      en: "Cooked Quinoa, Grilled Salmon fillet, Mixed greens, Avocado, Olive oil",
      my: "ပြုတ်ပြီးသား ကွီနွာ၊ ကင်ထားသော ဆယ်လ်မွန်ငါး၊ ဟင်းရွက်စုံ၊ ထောပတ်သီး၊ သံလွင်ဆီ",
      ja: "ゆでキヌア、焼きサーモン、葉物野菜、アボカド、オリーブオイル"
    },
    step1: {
      en: "Toss cooked quinoa with fresh mixed greens and cubed avocado.",
      my: "ပြုတ်ထားသော ကွီနွာကို လတ်ဆတ်သော ဟင်းရွက်စုံ၊ အတုံးလေးများတုံးထားသော ထောပတ်သီးတို့နှင့် ရောနယ်ပါ။",
      ja: "ゆでたキヌア、葉物野菜、角切りアボカドを混ぜ合わせます。"
    },
    step2: {
      en: "Top with flaked grilled salmon.",
      my: "ကင်ထားသော ဆယ်လ်မွန်ငါးသားကို အပေါ်မှ ဖြူးတင်ပါ။",
      ja: "ほぐした焼きサーモンを上にのせます。"
    },
    step3: {
      en: "Drizzle with extra virgin olive oil and fresh lemon juice.",
      my: "သံလွင်ဆီစစ်စစ်နှင့် လတ်ဆတ်သော သံပရာရည် ဆမ်း၍ သုံးဆောင်ပါ။",
      ja: "エキストラバージンオリーブオイルとレモン果汁をかけます。"
    }
  },
  {
    name: {
      en: "Beef Bulgogi with Rice and Kimchi",
      my: "ထမင်းနှင့် ကင်မ်ချီပါ ဘူလ်ဂိုဂီ အမဲသားကြော်",
      ja: "牛プルコギ・ご飯・キムチセット"
    },
    cal: 710,
    ing: {
      en: "Marinated Beef slices, Steamed rice, Kimchi, Sesame oil, Spinach",
      my: "နှပ်ထားသော အမဲသားလွှာ၊ ထမင်းဖြူ၊ ကင်မ်ချီ၊ နှမ်းဆီ၊ ဟင်းနုနွယ်ရွက်",
      ja: "味付き牛肉スライス、ご飯、キムチ、ごま油、ほうれん草"
    },
    step1: {
      en: "Stir-fry marinated beef slices with onions and sesame oil.",
      my: "နှပ်ထားသော အမဲသားလွှာများကို ကြက်သွန်နီ၊ နှမ်းဆီတို့နှင့် မွှေးလာသည်အထိ ကြော်ပါ။",
      ja: "味付き牛肉と玉ねぎをごま油で炒めます。"
    },
    step2: {
      en: "Serve hot over steamed rice alongside traditional kimchi.",
      my: "ပူပူနွေးနွေး ထမင်းပေါ်တွင် တင်ပြီး ကင်မ်ချီနှင့် တွဲဖက်ပါ။",
      ja: "温かいご飯にのせ、キムチを添えます。"
    },
    step3: {
      en: "Add seasoned spinach namul on the side.",
      my: "နှမ်းဆီနယ်ထားသော ဟင်းနုနွယ် နာမူလ်ကို ဘေးတွင် ထည့်ပါ။",
      ja: "ほうれん草のナムルを添えて完成です。"
    }
  }
];

const dinnerOptions = [
  {
    name: {
      en: "Beef Steak with Baked Potato & Asparagus",
      my: "ဖုတ်ထားသော အာလူးနှင့် ကညွတ်ပါ အမဲသားစတိတ်",
      ja: "ビーフステーキ・ベイクドポテト・アスパラ添え"
    },
    cal: 650,
    ing: {
      en: "Sirloin steak (180g), Baked Potato, Butter, Roasted Asparagus",
      my: "ဆာလွိုင်းအမဲသားစတိတ် (၁၈၀ ဂရမ်)၊ ဖုတ်ထားသော အာလူး၊ ထောပတ်၊ ကင်ထားသော ကညွတ်",
      ja: "サーロインステーキ（180g）、ベイクドポテト、バター、焼きアスパラ"
    },
    step1: {
      en: "Pan-fry sirloin steak with garlic and butter for 3-4 mins each side.",
      my: "ဆာလွိုင်းအမဲသားစတိတ်ကို ကြက်သွန်ဖြူ၊ ထောပတ်တို့ဖြင့် တစ်ဖက်လျှင် ၃-၄ မိနစ်စီ ကြော်ပါ။",
      ja: "にんにくとバターでサーロインステーキを片面3〜4分ずつ焼きます。"
    },
    step2: {
      en: "Bake 1 medium potato with a dollop of fresh butter.",
      my: "အလတ်စား အာလူး ၁ လုံးကို ဖုတ်ပြီး ထောပတ်အနည်းငယ် ထည့်ပါ။",
      ja: "中サイズのじゃがいも1個を焼き、バターをのせます。"
    },
    step3: {
      en: "Roast asparagus with olive oil and serve warm.",
      my: "ကညွတ်ကို သံလွင်ဆီဖြင့် ကင်ပြီး ပူပူနွေးနွေး သုံးဆောင်ပါ။",
      ja: "アスパラをオリーブオイルで焼き、温かいうちに添えます。"
    }
  },
  {
    name: {
      en: "Baked Lemon Herb Fish with Sweet Potato",
      my: "ကန်စွန်းဥပါ သံပရာသီးနှင့် ဟင်းခတ်မွှေး ငါးဖုတ်",
      ja: "レモンハーブ焼き魚・さつまいも添え"
    },
    cal: 580,
    ing: {
      en: "White fish fillet, Lemon, Herbs, Baked Sweet Potato, Green beans",
      my: "ငါးဖြူအသားလွှာ၊ သံပရာသီး၊ ဟင်းခတ်အမွှေးအကြိုင်၊ ဖုတ်ထားသော ကန်စွန်းဥ၊ ပဲတောင့်ရှည်",
      ja: "白身魚の切り身、レモン、ハーブ、焼きさつまいも、いんげん"
    },
    step1: {
      en: "Season fish fillet with lemon, garlic, herbs, and olive oil.",
      my: "ငါးအသားလွှာကို သံပရာရည်၊ ကြက်သွန်ဖြူ၊ ဟင်းခတ်အမွှေးအကြိုင်၊ သံလွင်ဆီတို့ဖြင့် နယ်ပါ။",
      ja: "白身魚にレモン、にんにく、ハーブ、オリーブオイルで下味をつけます。"
    },
    step2: {
      en: "Bake at 200°C for 15 minutes until tender.",
      my: "၂၀၀°C ဖြင့် ၁၅ မိနစ်ခန့် အသားနူးလာသည်အထိ ဖုတ်ပါ။",
      ja: "200℃のオーブンで15分ほど、火が通るまで焼きます。"
    },
    step3: {
      en: "Serve with a roasted sweet potato and steamed green beans.",
      my: "ဖုတ်ထားသော ကန်စွန်းဥ၊ ပြုတ်ထားသော ပဲတောင့်ရှည်တို့နှင့် တွဲဖက်သုံးဆောင်ပါ။",
      ja: "焼きさつまいもと茹でたいんげんを添えます。"
    }
  },
  {
    name: {
      en: "Tofu Vegetable Stir-fry with Brown Rice",
      my: "ဆန်လုံးညိုထမင်းနှင့် ပဲပြားဟင်းရွက်ကြော်",
      ja: "豆腐と野菜の炒め物・玄米添え"
    },
    cal: 530,
    ing: {
      en: "Firm Tofu, Bell peppers, Zucchini, Mushrooms, Brown rice, Soy sauce",
      my: "ပဲပြားတောင့်၊ ငရုတ်ပွ၊ ဇုကီနီ၊ မှို၊ ဆန်လုံးညိုထမင်း၊ ပဲငံပြာရည်",
      ja: "木綿豆腐、パプリカ、ズッキーニ、きのこ類、玄米、醤油"
    },
    step1: {
      en: "Pan-fry cubed firm tofu until golden brown.",
      my: "အတုံးလေးများတုံးထားသော ပဲပြားကို ရွှေညိုရောင်သန်းလာသည်အထိ ကြော်ပါ။",
      ja: "角切りにした木綿豆腐をきつね色になるまで焼きます。"
    },
    step2: {
      en: "Stir-fry mixed vegetables with garlic and low-sodium soy sauce.",
      my: "ဟင်းရွက်စုံကို ကြက်သွန်ဖြူ၊ ပဲငံပြာရည်အပျော့စားတို့ဖြင့် ကြော်ပါ။",
      ja: "野菜ミックスをにんにくと減塩醤油で炒めます。"
    },
    step3: {
      en: "Serve over a warm bowl of nutrient-rich brown rice.",
      my: "အာဟာရပြည့်ဝသော ဆန်လုံးညိုထမင်းပူပူပေါ်တွင် တင်၍ သုံးဆောင်ပါ။",
      ja: "栄養豊富な温かい玄米と一緒に盛り付けます。"
    }
  }
];

let currentBfIndex = 0;
let currentLuIndex = 0;
let currentDnIndex = 0;

// --- State Variables ---
let waterCount = 0;
let workoutCompletedCount = 0;
let workoutHistorySavedForCurrentRun = false;
let workoutResetTimer = null;

// --- Load History from Firebase Realtime Database filtered by currentUser UID ---
function initHistoryListener() {
  onAuthStateChanged(auth, (user) => {
    currentUserId = user ? user.uid : null;
    const historyTable = getElement('historyTable');
    if (!historyTable) return;
    historyTable.innerHTML = "";

    if (user) {
      const uid = user.uid;
      const historyRef = ref(db, 'everydayFit/history');
      const userHistoryQuery = query(historyRef, orderByChild('userId'), equalTo(uid));

      onValue(userHistoryQuery, (snapshot) => {
        historyTable.innerHTML = "";
        const data = snapshot.val();
        if (data) {
          const entries = Object.entries(data).reverse();
          entries.forEach(([, item]) => {
            const newRow = document.createElement('tr');
            if (item.type === "Sleep Tracker") {
              newRow.innerHTML = `
                <td class="p-3.5">${item.dateTime}</td>
                <td class="p-3.5 font-semibold text-gray-800 dark:text-white">Sleep Tracker</td>
                <td class="p-3.5">Duration: ${item.duration} Hours</td>
                <td class="p-3.5">Target: 7-8h</td>
                <td class="p-3.5 text-blue-600 dark:text-blue-400 font-bold">${item.duration >= 7 && item.duration <= 9 ? 'Good' : 'Check'}</td>
                <td class="p-3.5 text-emerald-600 dark:text-emerald-400 font-bold">${item.status}</td>
              `;
            } else if (item.type === "Workout Routine") {
              const exerciseSummary = Array.isArray(item.exercises) && item.exercises.length > 0
                ? item.exercises.join(', ')
                : `${item.completedCount || 3} / ${item.totalCount || 3} Completed`;
              newRow.innerHTML = `
                <td class="p-3.5">${item.dateTime}</td>
                <td class="p-3.5 font-semibold text-gray-800 dark:text-white">Workout Routine</td>
                <td class="p-3.5">${exerciseSummary}</td>
                <td class="p-3.5">Target: ${item.totalCount || 3} Exercises</td>
                <td class="p-3.5 text-emerald-600 dark:text-emerald-400 font-bold">${item.status || 'Completed'}</td>
                <td class="p-3.5 text-emerald-600 dark:text-emerald-400 font-bold">${item.completedCount || 3}/${item.totalCount || 3} Done</td>
              `;
            } else {
              newRow.innerHTML = `
                <td class="p-3.5">${item.dateTime}</td>
                <td class="p-3.5 font-semibold text-gray-800 dark:text-white">Body Metrics</td>
                <td class="p-3.5">Weight: ${item.weight}kg, Height: ${item.height}cm</td>
                <td class="p-3.5">BMI: ${item.bmi}</td>
                <td class="p-3.5 text-emerald-600 dark:text-emerald-400 font-bold">${item.calories} kcal</td>
                <td class="p-3.5 text-emerald-600 dark:text-emerald-400 font-bold">${item.goal}</td>
              `;
            }
            historyTable.appendChild(newRow);
          });
        }
      }, (error) => {
        console.error("History listener error:", error);
      });
    }
  });
}

// --- Clear Current User's History ---
function clearUserHistory() {
  const userId = auth.currentUser?.uid || currentUserId;
  if (!userId) {
    alert("Please sign in first!");
    return;
  }

  const historyRef = ref(db, 'everydayFit/history');
  const userHistoryQuery = query(historyRef, orderByChild('userId'), equalTo(userId));

  onValue(userHistoryQuery, (snapshot) => {
    const data = snapshot.val();
    if (data) {
      Object.keys(data).forEach((key) => {
        remove(ref(db, `everydayFit/history/${key}`)).catch((err) => {
          console.error("Failed to delete history item:", err);
        });
      });
    }
  }, { onlyOnce: true });
}

// --- Calculations & Firebase Sync with userId ---
function calculateMetrics() {
  const userId = auth.currentUser?.uid || currentUserId;
  if (!userId) {
    alert("Please sign in first!");
    return;
  }

  const weight = parseFloat(getElement('weight').value) || 60;
  const height = parseFloat(getElement('height').value) || 160;
  const age = parseInt(getElement('age').value) || 27;
  const gender = getElement('gender').value;
  const activity = getElement('activity').value;
  const goal = getElement('goal').value;

  const heightM = height / 100;
  const bmi = (weight / (heightM * heightM)).toFixed(1);
  getElement('bmiDisplay').textContent = bmi;

  let bmiStatus = "Normal Weight";
  if (bmi < 18.5) bmiStatus = "Underweight";
  else if (bmi >= 25) bmiStatus = "Overweight";
  getElement('lblBmiStatus').textContent = bmiStatus;

  let bmr = (10 * weight) + (6.25 * height) - (5 * age);
  if (gender === "Female") bmr -= 161;
  else bmr += 5;

  let multiplier = 1.2;
  if (activity === "Lightly Active") multiplier = 1.375;
  else if (activity === "Moderately Active") multiplier = 1.55;
  else if (activity === "Very Active") multiplier = 1.725;

  let tdee = bmr * multiplier;
  if (goal === "Gain Weight") tdee += 350;
  else if (goal === "Lose Weight") tdee -= 400;

  const targetCal = Math.round(tdee);
  getElement('calorieDisplay').textContent = targetCal;
  getElement('calorieGoalSub').textContent = `kcal / day (${goal})`;

  const dateStr = formatDateTime(new Date());

  const historyRef = ref(db, 'everydayFit/history');
  const newHistoryRef = push(historyRef);
  set(newHistoryRef, {
    userId: userId,
    dateTime: dateStr,
    type: "Body Metrics",
    weight: weight,
    height: height,
    bmi: bmi,
    calories: targetCal,
    goal: goal
  }).catch((error) => {
    console.error("Firebase save error: ", error);
  });
}

// --- Render Today's Recommended Meals ---
function renderCurrentMeals(lang = getCurrentLang()) {
  const mealConfigs = [
    { prefix: 'bf', meal: breakfastOptions[currentBfIndex] },
    { prefix: 'lu', meal: lunchOptions[currentLuIndex] },
    { prefix: 'dn', meal: dinnerOptions[currentDnIndex] }
  ];

  const ingPrefix = lang === 'my' ? 'ပါဝင်ပစ္စည်းများ' : lang === 'ja' ? '材料' : 'Ingredients';
  const stepLabel = lang === 'my' ? 'အဆင့်' : lang === 'ja' ? 'ステップ' : 'Step';

  mealConfigs.forEach(({ prefix, meal }) => {
    const nameEl = getElement(`${prefix}Name`);
    const calEl = getElement(`${prefix}Cal`);
    const ingEl = getElement(`${prefix}Ing`);
    const s1El = getElement(`${prefix}Step1`);
    const s2El = getElement(`${prefix}Step2`);
    const s3El = getElement(`${prefix}Step3`);

    if (nameEl) nameEl.textContent = getMealText(meal.name, lang);
    if (calEl) calEl.textContent = `${meal.cal} kcal`;
    if (ingEl) ingEl.textContent = `${ingPrefix}: ${getMealText(meal.ing, lang)}`;
    if (s1El) s1El.innerHTML = `• <strong>${stepLabel} 1:</strong> ${getMealText(meal.step1, lang)}`;
    if (s2El) s2El.innerHTML = `• <strong>${stepLabel} 2:</strong> ${getMealText(meal.step2, lang)}`;
    if (s3El) s3El.innerHTML = `• <strong>${stepLabel} 3:</strong> ${getMealText(meal.step3, lang)}`;
  });
}

// --- Meal Swapping ---
function swapMeal(type) {
  if (type === 'breakfast') {
    currentBfIndex = (currentBfIndex + 1) % breakfastOptions.length;
  } else if (type === 'lunch') {
    currentLuIndex = (currentLuIndex + 1) % lunchOptions.length;
  } else if (type === 'dinner') {
    currentDnIndex = (currentDnIndex + 1) % dinnerOptions.length;
  }
  renderCurrentMeals();
}

// --- Recipe Toggle ---
function toggleRecipe(id) {
  const recipeEl = getElement(id);
  if (recipeEl) {
    recipeEl.classList.toggle('hidden');
  }
}

// --- Tabs Management ---
function switchMealTab(tabName) {
  const tabToday = getElement('tabToday');
  const tabWeek = getElement('tabWeek');
  const tabMonth = getElement('tabMonth');
  const contentToday = getElement('contentToday');
  const contentWeek = getElement('contentWeek');
  const contentMonth = getElement('contentMonth');

  [tabToday, tabWeek, tabMonth].forEach(tab => {
    if (tab) {
      tab.className = "pb-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 whitespace-nowrap cursor-pointer transition";
    }
  });
  [contentToday, contentWeek, contentMonth].forEach(content => {
    if (content) content.classList.add('hidden');
  });

  if (tabName === 'today') {
    if (tabToday) tabToday.className = "pb-2 border-b-2 border-emerald-600 text-emerald-600 whitespace-nowrap cursor-pointer";
    if (contentToday) contentToday.classList.remove('hidden');
    renderCurrentMeals();
  } else if (tabName === 'week') {
    if (tabWeek) tabWeek.className = "pb-2 border-b-2 border-emerald-600 text-emerald-600 whitespace-nowrap cursor-pointer";
    if (contentWeek) contentWeek.classList.remove('hidden');
    renderWeekPlan();
  } else if (tabName === 'month') {
    if (tabMonth) tabMonth.className = "pb-2 border-b-2 border-emerald-600 text-emerald-600 whitespace-nowrap cursor-pointer";
    if (contentMonth) contentMonth.classList.remove('hidden');
    renderMonthPlan();
  }
}

// --- Render 7-Day Plan ---
function renderWeekPlan(forceRender = false) {
  const container = getElement('weekGridContainer');
  if (!container) return;
  if (!forceRender && container.children.length > 0) return;
  container.innerHTML = "";

  const lang = getCurrentLang();
  const days = lang === 'my'
    ? ["နေ့ ၁ (တနင်္လာ)", "နေ့ ၂ (အင်္ဂါ)", "နေ့ ၃ (ဗုဒ္ဓဟူး)", "နေ့ ၄ (ကြာသပတေး)", "နေ့ ၅ (သောကြာ)", "နေ့ ၆ (စနေ)", "နေ့ ၇ (တနင်္ဂနွေ)"]
    : lang === 'ja'
    ? ["1日目（月曜）", "2日目（火曜）", "3日目（水曜）", "4日目（木曜）", "5日目（金曜）", "6日目（土曜）", "7日目（日曜）"]
    : ["Day 1 (Monday)", "Day 2 (Tuesday)", "Day 3 (Wednesday)", "Day 4 (Thursday)", "Day 5 (Friday)", "Day 6 (Saturday)", "Day 7 (Sunday)"];

  const lblBf = lang === 'my' ? 'နံနက်စာ' : lang === 'ja' ? '朝食' : 'Breakfast';
  const lblLu = lang === 'my' ? 'နေ့လယ်စာ' : lang === 'ja' ? '昼食' : 'Lunch';
  const lblDn = lang === 'my' ? 'ညစာ' : lang === 'ja' ? '夕食' : 'Dinner';
  const btnTxt = lang === 'my' ? 'အသေးစိတ်ကြည့်ရန်' : lang === 'ja' ? '詳細を見る' : 'View Details';

  days.forEach((day, idx) => {
    const bf = breakfastOptions[idx % breakfastOptions.length];
    const lu = lunchOptions[idx % lunchOptions.length];
    const dn = dinnerOptions[idx % dinnerOptions.length];
    const totalCal = bf.cal + lu.cal + dn.cal;

    const bfName = getMealText(bf.name, lang);
    const luName = getMealText(lu.name, lang);
    const dnName = getMealText(dn.name, lang);

    const card = document.createElement('div');
    card.className = "bg-gray-50 dark:bg-gray-700/40 p-4 rounded-xl border border-gray-100 dark:border-gray-600 space-y-2 shadow-sm";
    card.innerHTML = `
      <div class="flex justify-between items-center font-bold text-gray-800 dark:text-white">
        <span>${day}</span>
        <span class="text-[10px] bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 px-2 py-0.5 rounded">${totalCal} kcal</span>
      </div>
      <p class="text-gray-500 dark:text-gray-300"><strong>${lblBf}:</strong> ${bfName}</p>
      <p class="text-gray-500 dark:text-gray-300"><strong>${lblLu}:</strong> ${luName}</p>
      <p class="text-gray-500 dark:text-gray-300"><strong>${lblDn}:</strong> ${dnName}</p>
      <button type="button" class="view-week-btn w-full mt-2 bg-emerald-600 hover:bg-emerald-700 text-white py-1.5 rounded-lg text-xs font-medium transition cursor-pointer">${btnTxt}</button>
    `;
    card.querySelector('.view-week-btn').onclick = () => openModal(day, bfName, luName, dnName, totalCal, bf, lu, dn);
    container.appendChild(card);
  });
}

// --- Render 30-Day Plan ---
function renderMonthPlan(forceRender = false) {
  const container = getElement('monthlyGridContainer');
  if (!container) return;
  if (!forceRender && container.children.length > 0) return;
  container.innerHTML = "";

  const lang = getCurrentLang();
  const dayPrefix = lang === 'my' ? 'နေ့' : lang === 'ja' ? '日目' : 'Day';
  const clickHint = lang === 'my' ? 'ချက်ပြုတ်နည်းကြည့်ရန် နှိပ်ပါ' : lang === 'ja' ? 'クリックしてレシピを表示' : 'Click for recipe';

  for (let i = 1; i <= 30; i++) {
    const bf = breakfastOptions[i % breakfastOptions.length];
    const lu = lunchOptions[i % lunchOptions.length];
    const dn = dinnerOptions[i % dinnerOptions.length];
    const totalCal = bf.cal + lu.cal + dn.cal;

    const dayLabel = lang === 'ja' ? `${i}${dayPrefix}` : `${dayPrefix} ${i}`;
    const bfName = getMealText(bf.name, lang);
    const luName = getMealText(lu.name, lang);
    const dnName = getMealText(dn.name, lang);

    const card = document.createElement('div');
    card.className = "bg-gray-50 dark:bg-gray-700/40 p-3 rounded-xl border border-gray-100 dark:border-gray-600 flex flex-col justify-between space-y-2 shadow-sm cursor-pointer hover:border-emerald-500 transition";
    card.innerHTML = `
      <div>
        <div class="flex justify-between items-center font-bold text-gray-800 dark:text-white text-xs">
          <span>${dayLabel}</span>
          <span class="text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold">${totalCal} kcal</span>
        </div>
        <p class="text-[11px] text-gray-500 dark:text-gray-400 mt-1 line-clamp-2">🍳 ${bfName}</p>
      </div>
      <span class="text-[10px] text-center text-emerald-600 dark:text-emerald-400 font-medium underline">${clickHint}</span>
    `;
    card.onclick = () => openModal(`${dayLabel} Plan`, bfName, luName, dnName, totalCal, bf, lu, dn);
    container.appendChild(card);
  }
}

// --- Modal Management ---
function openModal(title, bfName, luName, dnName, totalCal, bf = null, lu = null, dn = null) {
  const lang = getCurrentLang();
  const totalLabel = lang === 'my' ? 'ခန့်မှန်း စုစုပေါင်း ကယ်လိုရီ' : lang === 'ja' ? '推定合計カロリー' : 'Total Estimated Calories';
  const ingLabel = lang === 'my' ? 'ပါဝင်ပစ္စည်းများ' : lang === 'ja' ? '材料' : 'Ingredients';
  const fallbackIng = lang === 'my' ? 'ကျန်းမာရေးနှင့်ညီညွတ်သော ပါဝင်ပစ္စည်းများ' : lang === 'ja' ? 'バランスの取れた食材' : 'Standard healthy ingredients';

  if (getElement('mealModalTitle')) getElement('mealModalTitle').textContent = title;
  const body = getElement('mealModalBody');
  if (body) {
    body.innerHTML = `
      <div class="p-3 bg-emerald-50 dark:bg-emerald-950/40 rounded-xl border border-emerald-200 dark:border-emerald-800 space-y-1">
        <p class="font-bold text-emerald-800 dark:text-emerald-300">${totalLabel}: ${totalCal} kcal</p>
      </div>
      <div class="space-y-3 pt-2">
        <div class="p-3 bg-gray-50 dark:bg-gray-700/40 rounded-xl border dark:border-gray-600 space-y-1">
          <p class="font-bold text-gray-800 dark:text-white">🌅 ${lang === 'my' ? 'နံနက်စာ' : lang === 'ja' ? '朝食' : 'Breakfast'}: ${bfName}</p>
          <p class="text-gray-500 dark:text-gray-400">${ingLabel}: ${bf ? getMealText(bf.ing, lang) : fallbackIng}</p>
        </div>
        <div class="p-3 bg-gray-50 dark:bg-gray-700/40 rounded-xl border dark:border-gray-600 space-y-1">
          <p class="font-bold text-gray-800 dark:text-white">☀️ ${lang === 'my' ? 'နေ့လယ်စာ' : lang === 'ja' ? '昼食' : 'Lunch'}: ${luName}</p>
          <p class="text-gray-500 dark:text-gray-400">${ingLabel}: ${lu ? getMealText(lu.ing, lang) : fallbackIng}</p>
        </div>
        <div class="p-3 bg-gray-50 dark:bg-gray-700/40 rounded-xl border dark:border-gray-600 space-y-1">
          <p class="font-bold text-gray-800 dark:text-white">🌙 ${lang === 'my' ? 'ညစာ' : lang === 'ja' ? '夕食' : 'Dinner'}: ${dnName}</p>
          <p class="text-gray-500 dark:text-gray-400">${ingLabel}: ${dn ? getMealText(dn.ing, lang) : fallbackIng}</p>
        </div>
      </div>
    `;
  }
  if (getElement('mealModal')) getElement('mealModal').classList.remove('hidden');
}

function closeMealModal() {
  if (getElement('mealModal')) getElement('mealModal').classList.add('hidden');
}

// --- Water Tracker ---
function initWaterTracker() {
  const container = getElement('waterContainer');
  if (!container) return;
  container.innerHTML = "";
  for (let i = 1; i <= 10; i++) {
    const glass = document.createElement('div');
    glass.className = `w-12 h-14 rounded-xl border-2 flex flex-col items-center justify-center cursor-pointer transition-all font-bold text-xs shadow-sm ${i <= waterCount ? 'bg-blue-500 border-blue-600 text-white shadow-md scale-105' : 'bg-gray-50 dark:bg-gray-700/40 border-gray-200 dark:border-gray-600 text-gray-500 hover:border-blue-400'}`;
    glass.innerHTML = `<span>🥛</span><span class="text-[10px] mt-0.5">${i}</span>`;
    glass.onclick = () => {
      waterCount = i;
      updateWaterDisplay();
    };
    container.appendChild(glass);
  }
  if (getElement('waterConsumedCount')) getElement('waterConsumedCount').textContent = waterCount;

  if (waterCount >= 10) {
    if (getElement('waterAlert')) getElement('waterAlert').textContent = "🎉 Daily target achieved!";
    setTimeout(() => {
      if (waterCount >= 10) {
        waterCount = 0;
        updateWaterDisplay();
      }
    }, 3000);
  } else if (getElement('waterAlert')) {
    getElement('waterAlert').textContent = "";
  }
}

function updateWaterDisplay() {
  initWaterTracker();
}

function resetWater() {
  waterCount = 0;
  updateWaterDisplay();
}

// --- Sleep Tracker & History Logging with userId ---
function saveSleep() {
  const userId = auth.currentUser?.uid || currentUserId;
  if (!userId) {
    alert("Please sign in first!");
    return;
  }

  const hours = parseFloat(getElement('sleepInput').value) || 0;
  const status = getElement('sleepStatus');

  let qualityText = "Optimal Rest";
  if (hours >= 7 && hours <= 9) {
    status.textContent = "Great job! You got optimal rest.";
    status.className = "text-xs text-emerald-600 dark:text-emerald-400 font-medium";
    qualityText = "Optimal Rest";
  } else if (hours < 7) {
    status.textContent = "You might need a bit more rest tonight.";
    status.className = "text-xs text-amber-500 font-medium";
    qualityText = "Needs More Rest";
  } else {
    status.textContent = "That's a lot of sleep! Make sure you stay active.";
    status.className = "text-xs text-blue-500 font-medium";
    qualityText = "Extended Sleep";
  }

  const dateStr = formatDateTime(new Date());

  const historyRef = ref(db, 'everydayFit/history');
  const newHistoryRef = push(historyRef);
  set(newHistoryRef, {
    userId: userId,
    dateTime: dateStr,
    type: "Sleep Tracker",
    duration: hours,
    status: qualityText
  }).catch((error) => {
    console.error("Firebase save error: ", error);
    alert("Sleep save failed: " + error.message);
  });
}

// --- Save Completed Workout Routine to History ---
function saveWorkoutHistory(exercisesList) {
  const userId = auth.currentUser?.uid || currentUserId;
  if (!userId) {
    console.warn("User not signed in; workout history was not saved to Firebase.");
    return;
  }

  const dateStr = formatDateTime(new Date());
  const historyRef = ref(db, 'everydayFit/history');
  const newHistoryRef = push(historyRef);

  set(newHistoryRef, {
    userId: userId,
    dateTime: dateStr,
    type: "Workout Routine",
    exercises: exercisesList,
    completedCount: 3,
    totalCount: 3,
    status: "Completed"
  }).catch((error) => {
    console.error("Firebase workout save error: ", error);
    alert("Workout save failed: " + error.message);
  });
}

// --- Workout Routine ---
function updateWorkoutProgress() {
  const chk1 = getElement('chkEx1')?.checked || false;
  const chk2 = getElement('chkEx2')?.checked || false;
  const chk3 = getElement('chkEx3')?.checked || false;

  workoutCompletedCount = (chk1 ? 1 : 0) + (chk2 ? 1 : 0) + (chk3 ? 1 : 0);
  if (getElement('workoutProgressText')) getElement('workoutProgressText').textContent = `${workoutCompletedCount} / 3 Completed`;
  if (getElement('workoutProgressBar')) getElement('workoutProgressBar').style.width = `${(workoutCompletedCount / 3) * 100}%`;

  if (getElement('exBadge1')) getElement('exBadge1').classList.toggle('hidden', !chk1);
  if (getElement('exBadge2')) getElement('exBadge2').classList.toggle('hidden', !chk2);
  if (getElement('exBadge3')) getElement('exBadge3').classList.toggle('hidden', !chk3);

  if (workoutCompletedCount < 3) {
    workoutHistorySavedForCurrentRun = false;
  }

  if (workoutCompletedCount === 3) {
    if (getElement('workoutAlert')) getElement('workoutAlert').textContent = "🎉 Awesome! Today's workout routine is fully completed!";

    if (!workoutHistorySavedForCurrentRun) {
      workoutHistorySavedForCurrentRun = true;
      const completedExercises = [
        getElement('exName1')?.textContent?.trim() || "Exercise 1",
        getElement('exName2')?.textContent?.trim() || "Exercise 2",
        getElement('exName3')?.textContent?.trim() || "Exercise 3"
      ];
      saveWorkoutHistory(completedExercises);
    }

    if (workoutResetTimer) {
      clearTimeout(workoutResetTimer);
    }
    workoutResetTimer = setTimeout(() => {
      if (workoutCompletedCount === 3) {
        resetWorkout();
      }
    }, 3000);
  } else if (getElement('workoutAlert')) {
    getElement('workoutAlert').textContent = "";
  }
}

function resetWorkout() {
  if (workoutResetTimer) {
    clearTimeout(workoutResetTimer);
    workoutResetTimer = null;
  }
  workoutHistorySavedForCurrentRun = false;
  if (getElement('chkEx1')) getElement('chkEx1').checked = false;
  if (getElement('chkEx2')) getElement('chkEx2').checked = false;
  if (getElement('chkEx3')) getElement('chkEx3').checked = false;
  updateWorkoutProgress();
}

function swapWorkout() {
  const workouts = [
    { name: "HIIT Cardio Blast", desc: "15 Mins • ~180 kcal" },
    { name: "Core & Plank Hold", desc: "3 Sets x 1 Min" },
    { name: "Upper Body Dumbbell", desc: "3 Sets x 12 Reps" },
    { name: "Pilates Flow", desc: "20 Mins Relax" },
    { name: "Lower Body Lunges", desc: "3 Sets x 12 Reps" }
  ];
  const r1 = workouts[Math.floor(Math.random() * workouts.length)];
  const r2 = workouts[Math.floor(Math.random() * workouts.length)];
  const r3 = workouts[Math.floor(Math.random() * workouts.length)];

  if (getElement('exName1')) getElement('exName1').textContent = r1.name;
  if (getElement('exDesc1')) getElement('exDesc1').textContent = r1.desc;
  if (getElement('exName2')) getElement('exName2').textContent = r2.name;
  if (getElement('exDesc2')) getElement('exDesc2').textContent = r2.desc;
  if (getElement('exName3')) getElement('exName3').textContent = r3.name;
  if (getElement('exDesc3')) getElement('exDesc3').textContent = r3.desc;

  resetWorkout();
}

// --- Dark Mode ---
function toggleDarkMode() {
  const html = document.documentElement;
  html.classList.toggle('dark');
  const isDark = html.classList.contains('dark');
  if (getElement('themeIcon')) getElement('themeIcon').textContent = isDark ? "☀️" : "🌙";
  const lang = getCurrentLang();
  if (getElement('themeText')) {
    getElement('themeText').textContent = isDark
      ? (lang === 'my' ? "အလင်းစနစ်" : lang === 'ja' ? "ライトモード" : "Light Mode")
      : (lang === 'my' ? "အမှောင်စနစ်" : lang === 'ja' ? "ダークモード" : "Dark Mode");
  }
}

// --- Refresh All Meal Views in Selected Language ---
function refreshMealTranslations(lang = getCurrentLang()) {
  renderCurrentMeals(lang);
  if (getElement('weekGridContainer')?.children.length > 0) {
    renderWeekPlan(true);
  }
  if (getElement('monthlyGridContainer')?.children.length > 0) {
    renderMonthPlan(true);
  }
}

// --- Language Switcher ---
function changeLanguage() {
  const lang = getCurrentLang();
  const t = translations[lang];
  if (!t) return;

  const setText = (id, val) => {
    const el = getElement(id);
    if (el && val !== undefined) el.textContent = val;
  };

  setText('themeText', document.documentElement.classList.contains('dark')
    ? (lang === 'my' ? "အလင်းစနစ်" : lang === 'ja' ? "ライトモード" : "Light Mode")
    : t.themeText);
  setText('txtBodyMetrics', t.bodyMetrics);
  setText('lblGender', t.lblGender);
  setText('lblWeight', t.lblWeight);
  setText('lblHeight', t.lblHeight);
  setText('lblAge', t.lblAge);
  setText('lblActivity', t.lblActivity);
  setText('lblGoal', t.lblGoal);
  setText('btnCalculate', t.btnCalculate);
  setText('lblBmi', t.lblBmi);
  setText('lblTargetCal', t.lblTargetCal);
  setText('lblIdealWeight', t.lblIdealWeight);
  setText('lblIdealSub', t.lblIdealSub);
  setText('tabToday', t.tabToday);
  setText('tabWeek', t.tabWeek);
  setText('tabMonth', t.tabMonth);
  setText('lblBreakfastTitle', t.lblBreakfastTitle);
  setText('lblLunchTitle', t.lblLunchTitle);
  setText('lblDinnerTitle', t.lblDinnerTitle);
  setText('lblRecipeHeader', t.lblRecipeHeader);
  setText('lblRecipeHeader2', t.lblRecipeHeader);
  setText('lblRecipeHeader3', t.lblRecipeHeader);
  setText('btnSwapBf', t.btnSwapBf);
  setText('btnSwapLu', t.btnSwapLu);
  setText('btnSwapDn', t.btnSwapDn);
  setText('txtWeekDesc', t.txtWeekDesc);
  setText('txtMonthDesc', t.txtMonthDesc);
  setText('txtWaterTracker', t.txtWaterTracker);
  setText('btnResetWater', t.btnResetWater);
  setText('txtWaterDesc', t.txtWaterDesc);
  setText('txtGlassesTotal', t.txtGlassesTotal);
  setText('txtSleepTracker', t.txtSleepTracker);
  setText('txtSleepTargetBadge', t.txtSleepTargetBadge);
  setText('lblSleepInput', t.lblSleepInput);
  setText('btnSaveSleep', t.btnSaveSleep);
  setText('txtWorkout', t.txtWorkout);
  setText('btnResetWorkout', t.btnResetWorkout);
  setText('btnSwapWorkout', t.btnSwapWorkout);
  setText('lblWorkoutProgress', t.lblWorkoutProgress);
  setText('txtHistory', t.txtHistory);
  setText('btnClearHistory', t.btnClearHistory);
  setText('thDateTime', t.thDateTime);
  setText('thType', t.thType);
  setText('thDetails', t.thDetails);
  setText('thBmi', t.thBmi);
  setText('thCalories', t.thCalories);
  setText('thGoal', t.thGoal);
  setText('mealModalTitle', t.modalTitle);
  setText('btnClose', t.btnClose);

  document.querySelectorAll('[id^="btnViewRecipe"]').forEach((btn) => {
    btn.textContent = t.btnViewRecipe;
  });

  refreshMealTranslations(lang);
}

// --- Expose Functions on Window ---
Object.assign(window, {
  calculateMetrics,
  clearUserHistory,
  swapMeal,
  toggleRecipe,
  switchMealTab,
  openModal,
  closeMealModal,
  resetWater,
  saveSleep,
  updateWorkoutProgress,
  resetWorkout,
  swapWorkout,
  toggleDarkMode,
  changeLanguage
});

// --- Bind Event Listeners & Initialize App ---
function bindAllEventListeners() {
  // Dark Mode & Language
  getElement('btnToggleDarkMode')?.addEventListener('click', toggleDarkMode);
  getElement('langSelect')?.addEventListener('change', changeLanguage);

  // Body Metrics Calculate
  getElement('btnCalculate')?.addEventListener('click', calculateMetrics);

  // Meal Tabs (Today / 7-Day / 30-Day)
  getElement('tabToday')?.addEventListener('click', () => switchMealTab('today'));
  getElement('tabWeek')?.addEventListener('click', () => switchMealTab('week'));
  getElement('tabMonth')?.addEventListener('click', () => switchMealTab('month'));

  // Meal Swap Buttons
  getElement('btnSwapBf')?.addEventListener('click', () => swapMeal('breakfast'));
  getElement('btnSwapLu')?.addEventListener('click', () => swapMeal('lunch'));
  getElement('btnSwapDn')?.addEventListener('click', () => swapMeal('dinner'));

  // Recipe Toggle Buttons
  getElement('btnToggleBfRecipe')?.addEventListener('click', () => toggleRecipe('bfRecipe'));
  getElement('btnToggleLuRecipe')?.addEventListener('click', () => toggleRecipe('luRecipe'));
  getElement('btnToggleDnRecipe')?.addEventListener('click', () => toggleRecipe('dnRecipe'));

  // Modal Close Buttons
  getElement('btnCloseModal')?.addEventListener('click', closeMealModal);
  getElement('btnCloseModalBottom')?.addEventListener('click', closeMealModal);

  // Water Tracker
  getElement('btnResetWater')?.addEventListener('click', resetWater);

  // Sleep Tracker
  getElement('btnSaveSleep')?.addEventListener('click', saveSleep);

  // Workout Routine
  getElement('btnResetWorkout')?.addEventListener('click', resetWorkout);
  getElement('btnSwapWorkout')?.addEventListener('click', swapWorkout);
  getElement('chkEx1')?.addEventListener('change', updateWorkoutProgress);
  getElement('chkEx2')?.addEventListener('change', updateWorkoutProgress);
  getElement('chkEx3')?.addEventListener('change', updateWorkoutProgress);

  // History Clear
  getElement('btnClearHistory')?.addEventListener('click', clearUserHistory);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    bindAllEventListeners();
    initHistoryListener();
    initWaterTracker();
    updateWorkoutProgress();
    changeLanguage();
  });
} else {
  bindAllEventListeners();
  initHistoryListener();
  initWaterTracker();
  updateWorkoutProgress();
  changeLanguage();
}