// プレイヤー状態をまとめたオブジェクト
var player = [];
// 敵の状態
var enemy = [];
// 現在の戦闘ログ配列
var battleLogLive = [];
// セッション履歴ログ
var sessionLogs = [];

// 表示切替
function showSection(sectionIds) {
    const allSections = [
        "startMenu",
        "gameUI",
        "logPanel",
        "sessionLogPanel",
        "restartMenu",
        "instructionsPanel",
        "enemyListPanel",
        "characterListPanel"
    ];

    allSections.forEach(id => {
        const element = document.getElementById(id);
        if (!element) return;
        element.style.display = sectionIds.includes(id) ? "block" : "none";
    });
}


// ゲーム開始関数
function startGame() {
    // 名前の取得
    const playerInput = document.getElementById("playerInput").value.trim();
    // キャラクターの取得
    const characterType = document.getElementById("characterSelect").value;

    // 入力チェック
    if (playerInput === "") {
        alert("名前を入力してください！");
        return;
    }

    if (characterType === "") {
        alert("キャラクターを選んでください！");
        return;
    }

    // // プレイヤー状態の初期化
    // player = {
    //     name: playerInput,
    //     hp: 100,
    //     attack: 25,
    //     maxHP: 100,
    //     defending: false,
    //     potion: false
    // };

    // 選択されたキャラに応じてステータス設定
    player = getCharacterStatus(characterType, playerInput);


    // 名前を画面に表示
    document.getElementById("playerName").textContent = player.name;

    // 敵生成処理
    generateEnemy();

    // ログの初期化
    battleLogLive = [];
    document.getElementById("battleLog").innerHTML = "";

    // HPバーなど表示更新
    updateDisplay();

    // 表示パネル切り替え
    showSection(["gameUI", "logPanel"]);

    // キャラクターを画面表示
    document.getElementById("charClassLabel").textContent = {
        warrior: "戦士",
        rogue: "盗賊",
        mage: "魔法使い"
    }[characterType];

}

// DOMが完全に読み込まれたらイベント登録
window.addEventListener("DOMContentLoaded", () => {
    const inputEl = document.getElementById("playerInput");

    // EnterでstartGameを呼び出す
    inputEl.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
            startGame();
        }
    });
});

window.addEventListener("DOMContentLoaded", () => {
    // 画像と選択したキャラクター取得
    const characterSelect = document.getElementById("characterSelect");
    const characterImage = document.getElementById("characterImagePlayer");

    characterSelect.addEventListener("change", () => {
        const type = characterSelect.value;

        // 画像切り替え
        let src = "";
        switch (type) {
            case "warrior":
                src = "img/character_senshi_blue.png";
                break;
            case "rogue":
                src = "img/character_tozoku_blue.png";
                break;
            case "mage":
                src = "img/character_mahotsukai_02_purple.png";
                break;
            default:
                src = "";
        }

        if (src) {
            characterImage.src = src;
            characterImage.style.display = "block";

            // フェードインアニメーション
            characterImage.style.opacity = 0;
            characterImage.style.transition = "opacity 0.8s ease-in";
            setTimeout(() => {
                characterImage.style.opacity = 1;
            }, 50);
        } else {
            characterImage.style.display = "none";
        }
    });
});

// 敵生成
function generateEnemy() {
    // 敵候補リストを定義
    const types = ["スライム", "ゾンビ", "ドラゴン"];

    // ランダムで1体選出
    const selected = types[Math.floor(Math.random() * types.length)];

    // 敵オブジェクトに名前を設定
    enemy.name = selected;

    // HP・攻撃力の設定
    switch (selected) {
        case "スライム":
            enemy.hp = 50;
            enemy.maxHP = 50;
            enemy.attack = 10;
            break;
        case "ゾンビ":
            enemy.hp = 80;
            enemy.maxHP = 80;
            enemy.attack = 18;
            break;
        case "ドラゴン":
            enemy.hp = 150;
            enemy.maxHP = 150;
            enemy.attack = 30;
            break;
    }

    // 画面に敵名を表示
    document.getElementById("enemyName").textContent = enemy.name;
    // 敵画像を切り替える
    const characterImage = document.getElementById("characterImageEnemy");
    let src = "";

    switch (selected) {
        case "スライム":
            src = "img/character_monster_slime_purple.png";
            break;
        case "ゾンビ":
            src = "img/character_monster_zombie_brown.png";
            break;
        case "ドラゴン":
            src = "img/character_monster_dragon_02_blue.png";
            break;
    }

    if (src) {
        characterImage.src = src;
        characterImage.style.display = "block";
        characterImage.style.opacity = 0;
        characterImage.style.transition = "opacity 0.8s ease-in";
        setTimeout(() => {
            characterImage.style.opacity = 1;
        }, 50);
    } else {
        characterImage.style.display = "none";
    }
}


// ダメージ計算
function getAttackDamage(base) {
    // 会心の一撃かどうか判定
    const criticalHit = Math.random() < 0.1;
    // 基本ダメージを生成
    let damage = Math.floor(Math.random() * (base - 4)) + 5;
    // 会心の一撃が適用されたら
    if (criticalHit) {
        damage = Math.floor(damage * 1.8);
        log("⚡ 会心の一撃！")
    }
    return damage;
}

// 戦闘ログ
function log(message) {
    // ログ表示エリアを取得
    const logBox = document.getElementById("battleLog");
    // p要素生成
    const p = document.createElement("p");
    // メッセージ代入
    p.textContent = message;
    // 表示領域に追加
    logBox.appendChild(p);

    // スクロールを最下部に移動
    logBox.scrollTop = logBox.scrollHeight;
    battleLogLive.push(message);
}

// プレイヤーの攻撃
function playerAttack() {
    if (player.hp <= 0 || enemy.hp <= 0) {
        return;
    }

    const missed = Math.random() < 0.12;
    // 命中失敗したら
    if (missed) {
        log(`💨 ${enemy.name} は攻撃をかわした！`);
        // 成功
    } else {
        const damage = getAttackDamage(player.attack);
        enemy.hp = Math.max(0, enemy.hp - damage);
        log(`${player.name}の攻撃 → ${enemy.name}に ${damage}ダメージ！`);
    }

    // 表示更新
    updateDisplay();
    if (enemy.hp <= 0) {
        endGame("win");
        return;
    }
    setTimeout(enemyAttack, 600);
}

// 敵からの攻撃
function enemyAttack() {
    const missed = Math.random() < (player.defending ? 0.3 : 0.12);
    if (missed) {
        log(`💨 ${player.name} は攻撃をかわした！`);

        // 防御成功時にHPを5～20のランダム回復
        if (player.defending) {
            const recover = Math.floor(Math.random() * 16) + 5;
            player.hp = Math.min(player.maxHP, player.hp + recover);
            log(`✨ 防御成功！ ${player.name}のHPが${recover}回復！`);
        }
    } else {
        // 敵のダメージ算出
        let damage = Math.floor(Math.random() * (enemy.attack - 4)) + 5;

        // 痛恨の一撃判定
        if (Math.random() < 0.1) {
            damage = Math.floor(damage * 1.8);
            log(`⚠️ ${enemy.name}の痛恨の一撃をくらう！`);
        }

        // 防御中はダメージ半減
        if (player.defending) {
            damage = Math.floor(damage / 2);
        }

        player.hp = Math.max(0, player.hp - damage);
        log(`${enemy.name}の攻撃 → ${player.name}に ${damage}ダメージ！`);

        // 防御フラグを解除
        player.defending = false;
        // HP更新
        updateDisplay();
        // プレイヤーHPが0だったら
        if (player.hp <= 0) {
            endGame("lose");
        }
    }
}

// 防御アクション
function defendAction() {
    // 防御フラグ
    player.defending = true;
    // ログ
    log(`${player.name}は防御の体制に入った！`);
    // 0.6秒後に処理実行
    setTimeout(enemyAttack, 600);
}

// ポーション使用
function usePotion() {
    // ポーション使用不可
    if (player.potionUsed === true || player.hp <= 0 || enemy.hp <= 0) {
        alert("使用できません！");
        return;
        // ポーション使用可能
    } else {
        // HPを20回復
        player.hp = Math.min(player.maxHP, player.hp + 20);
        // ポーション使用フラグ
        player.potionUsed = true;
        // ログ
        log(`${player.name}はポーションを使った！ HPが20回復！`);
        // HP更新
        updateDisplay();

        // ボタンを無効化
        document.getElementById("potionButton").disabled = true;
    }
}

// HP表示更新
function updateDisplay() {
    // プレイヤーと敵のHP
    const entities = [
        { obj: player, barId: "playerHPBar", textId: "playerHP" },
        { obj: enemy, barId: "enemyHPBar", textId: "enemyHP" }
    ];

    entities.forEach(({ obj, barId, textId }) => {
        const percent = Math.floor(obj.hp / obj.maxHP * 100);
        const barEl = document.getElementById(barId);
        const txtEl = document.getElementById(textId);

        // テキストとバーの幅を更新
        txtEl.textContent = obj.hp;
        barEl.textContent = percent + "%";
        barEl.style.width = percent + "%";

        // 色を変更
        barEl.classList.remove("high", "mid", "low");
        if (percent > 50) barEl.classList.add("high");
        else if (percent > 20) barEl.classList.add("mid");
        else barEl.classList.add("low");
    });
}

// 戦闘終了
function endGame(result) {
    log(result === "win" ? `🎉 勝利！ ${player.name}の勝ち！`
        : `💀 敗北… ${enemy.name}の勝ち。`);

    // 改行区切りでログをテキスト化
    sessionLogs.push(battleLogLive.join("\n"));
    // セッション履歴を表示
    displaySessionLogs();
    // 表示パネル切り替え
    showSection(["restartMenu", "sessionLogPanel"]);
}

// ゲーム再スタート
function restartGame() {
    // 入力欄を空文字にする
    // document.getElementById("playerInput").value = "";
    // 戦闘ログを空にする
    battleLogLive = [];
    document.getElementById("battleLog").value = "";

    document.getElementById("characterSelect").value = "";
    // 表示パネル切り替え
    showSection(["startMenu"]);

    document.getElementById("potionButton").disabled = false;
    player.potionUsed = false;
}

// セッション履歴表示
// function displaySessionLogs() {
//     // セッションログを表示する領域を取得
//     const logContainar = document.getElementById("sessionLogPanel");

//     // 表示領域を初期化し、見出しをセット
//     logContainar.innerHTML = "<h3>📁 セッション戦闘履歴</h3>";

//     // 複数の戦闘ログを1つずつ処理
//     sessionLogs.forEach((logBlock, index) => {
//         // 戦闘ごとのログ表示用 <div> を作成
//         const div = document.createElement("div");
//         // 戦闘番号とログ内容を埋め込む
//         div.innerHTML = `<h4>🗂️ 戦闘${index + 1}</h4><pre>${logBlock}</pre>`;
//         // 作成したdivをログ表示領域に追加
//         logContainar.appendChild(div);
//     });
// }
// セッション履歴表示
function displaySessionLogs() {
    const currentIndex = sessionLogs.length - 1;
    // セッションログを表示する親要素を取得
    const sessionLogPanel = document.getElementById("sessionLogPanel");
    sessionLogPanel.innerHTML = "";

    // セッション全体の見出し
    const title = document.createElement("h3");
    title.textContent = "セッション履歴";
    title.classList.add("session-title");
    sessionLogPanel.appendChild(title);

    sessionLogs.forEach((log, index) => {
        const logContainer = document.createElement("div");
        logContainer.classList.add("log-container");

        const headerRow = document.createElement("div");
        headerRow.classList.add("log-header");

        const logTitle = document.createElement("h4");
        logTitle.textContent = `戦闘${index + 1}`;

        // 表示／非表示トグルボタン
        const toggleButton = document.createElement("button");
        toggleButton.textContent = "▼ 非表示";

        const logContent = document.createElement("pre");
        logContent.textContent = log;

        logContent.classList.add("log-content");
        // ログ内容を表示状態にしておく
        // logContent.style.display = "block";

        // logContent.style.display を "none" に設定（初期状態）しておく
        logContent.style.display = (index === currentIndex) ? "block" : "none";  // 現在のインデックスだけ表示
        toggleButton.textContent = (index === currentIndex) ? "▼ 非表示" : "▶ 表示";  // ボタンも連動

        // ボタンをクリック
        toggleButton.addEventListener("click", () => {
            const isHidden = logContent.style.display === "none";
            logContent.style.display = isHidden ? "block" : "none";
            toggleButton.textContent = isHidden ? "▼ 非表示" : "▶ 表示";
        });

        // タイトルとボタンをヘッダー行に追加
        headerRow.appendChild(logTitle);
        headerRow.appendChild(toggleButton);

        // ヘッダーとログ本文を1つのログブロックにまとめる
        logContainer.appendChild(headerRow);
        logContainer.appendChild(logContent);
        sessionLogPanel.appendChild(logContainer);
    });

    sessionLogPanel.style.display = "block";
}

// ログ保存
function downloadSessionLog() {
    // ログを「=== 次戦 ===」という区切りで1つの文字列にまとめる
    const fullLog = sessionLogs.join("\n\n=== 次戦 ===\n\n");
    // 文字列をBlobに変換
    const blob = new Blob([fullLog], { type: "text/plain" });
    // Blobから一時的なURLを生成
    const url = URL.createObjectURL(blob);
    // ダウンロード用のリンク要素を作成
    const link = document.createElement("a");
    link.href = url;
    link.download = "session_log.txt";
    // リンクを自動的にクリックしてダウンロード
    link.click();
    // 使用後のURLオブジェクトを解放
    URL.revokeObjectURL(url);
}


// 操作説明
function showInstructions() {
    const instructions = `
◆ ゲーム操作の説明 ◆

🔰 ゲームの流れ：
1. 名前を入力して「ゲーム開始」ボタンを押します。
2. 敵がランダムに登場します。
3. 下記3つの行動から選択してターンを進めます。

🎮 プレイヤーの行動：
🗡 攻撃する：敵にダメージを与える。時々「会心の一撃」で大ダメージ！
🛡 防御する：敵の攻撃を避けやすくなり、回避成功時は少し回復します。
🥝 ポーション：HPが20回復（1回のみ使用可能）

👾 敵の行動：
敵は毎ターン攻撃を仕掛けてきます。
稀に「痛恨の一撃」で大ダメージを受けることも…

📜 その他の機能：
- 戦闘ログがリアルタイムで表示されます。
- プレイ履歴はセッションログとして記録されます。
- 戦闘後は「再戦」や「ログ保存」ができます。
  `;

    // パネルの要素を取得
    const panel = document.getElementById("instructionsPanel");
    // テキスト内容をパネルに表示
    panel.textContent = instructions;
    // 表示パネル切り替え
    showSection(["startMenu", "instructionsPanel"]);

}


// 敵情報表示
function showEnemyList() {
    const enemyInfo = `
◆ 敵の種類一覧 ◆

🟢 スライム：
HP: 50 / 攻撃力: 10
基本的な魔物。初心者向け。

🟠 ゾンビ：
HP: 80 / 攻撃力: 18
素早く攻撃力も高い中級魔物。

🔴 ドラゴン：
HP: 150 / 攻撃力: 30
強力なボス級魔物。要注意！！

それぞれ異なる戦術が求められます。
`;
    // パネルの要素を取得
    const panel = document.getElementById("enemyListPanel");
    // テキスト内容をパネルに表示
    panel.textContent = enemyInfo;
    // 表示パネル切り替え
    showSection(["startMenu", "enemyListPanel"]);
}

// キャラクター選択
function getCharacterStatus(characterType, name) {
    switch (characterType) {
        case "warrior":
            return {
                name,
                hp: 120,
                maxHP: 120,
                attack: 20,
                defending: false,
                potion: false
            };
        case "rogue":
            return {
                name,
                hp: 80,
                maxHP: 80,
                attack: 35,
                defending: false,
                potion: false
            };
        case "mage":
        default:
            return {
                name,
                hp: 100,
                maxHP: 100,
                attack: 25,
                defending: false,
                potion: false
            };
    }
}

// 敵情報表示
function showCharacterList() {
    const characterInfo = `
◆ キャラクターの種類一覧 ◆

⚔️ 戦士：
HP: 120 / 攻撃力: 20
鍛え抜かれた肉体と大剣を誇る近接戦の達人

🦹 盗賊：
HP: 80 / 攻撃力: 35
素早い動きで敵を翻弄する攻撃力型

🧙 魔法使い：
HP: 100 / 攻撃力: 25
強力な魔法で敵を圧倒するバランス型の魔術師
`;
    // パネルの要素を取得
    const panel = document.getElementById("characterListPanel");
    // テキスト内容をパネルに表示
    panel.textContent = characterInfo;
    // 表示パネル切り替え
    showSection(["startMenu", "characterListPanel"]);
}

