
// 1. ربط العناصر البرمجية بعناصر واجهة الـ HTML
const gameBoard = document.querySelector("#game-board");
const score1Element = document.querySelector(".score-player1"); 
const score2Element = document.querySelector(".score-player2"); 
const resultDisplay = document.querySelector(".result"); // عرض اسم الفائز بالأخضر
const restartBtn = document.querySelector("button:nth-of-type(2)"); 
const homeBtn = document.querySelector("button:nth-of-type(1)");    

// 2. متغيرات التحكم الأساسية (بمسمياتك الأصلية)
let currentPlayer = 1;      // الدور (1 للأحمر، 2 للأزرق)
let selectedPice = null;    // القطعة التي تم اختيارها
let score1 = 0;             // نقاط اللاعب 1
let score2 = 0;             // نقاط اللاعب 2
let namePlayer1 = "";       // سيتم إدخال الاسم عبر الواجهة
let namePlayer2 = "";       // سيتم إدخال الاسم عبر الواجهة

// مصفوفة الحالة: 0=فارغ، 1=لاعب1، 2=لاعب2، والقيم السالبة تعني ملك (ضاما)
let boardState = [
    [0, 1, 0, 1, 0, 1, 0, 1, 0, 1],
    [1, 0, 1, 0, 1, 0, 1, 0, 1, 0],
    [0, 1, 0, 1, 0, 1, 0, 1, 0, 1],
    [1, 0, 1, 0, 1, 0, 1, 0, 1, 0],
    [0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    [0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    [0, 2, 0, 2, 0, 2, 0, 2, 0, 2],
    [2, 0, 2, 0, 2, 0, 2, 0, 2, 0],
    [0, 2, 0, 2, 0, 2, 0, 2, 0, 2],
    [2, 0, 2, 0, 2, 0, 2, 0, 2, 0]
];

// دالة بناء مربعات اللوحة باستخدام فور لوب تقليدية
function makeGameBoard() {
    gameBoard.innerHTML = ""; // مسح أي محتوى قديم
    for (let row = 0; row < 10; row++) {
        for (let col = 0; col < 10; col++) {
            const cell = document.createElement("div");
            cell.dataset.row = row; // تخزين رقم السطر
            cell.dataset.col = col; // تخزين رقم العمود
            // تلوين المربعات بشكل تبادلي
            cell.classList.add((row + col) % 2 == 0 ? 'white' : 'black');
            gameBoard.appendChild(cell);
        }
    }
}

// دالة وضع القطع بناءً على المصفوفة boardState
function placePieces() {
    const blackCells = document.querySelectorAll(".black");
    for (let i = 0; i < blackCells.length; i++) {
        const cell = blackCells[i];
        const r = parseInt(cell.dataset.row);
        const c = parseInt(cell.dataset.col);
        const val = boardState[r][c];

        if (val !== 0) {
            const piece = document.createElement('div');
            // تحديد لون القطعة
            if (Math.abs(val) === 1) piece.classList.add('player1-piece');
            else if (Math.abs(val) === 2) piece.classList.add('player2-piece');
            
            // إضافة كلاس الملك (الضاما) إذا كانت القيمة سالبة
            if (val < 0) piece.classList.add('king');
            cell.appendChild(piece);
        }
    }
}

// دالة معالجة الاختيار والحركة
function handleSelection(row, col, cell) {
    const cellValue = boardState[row][col];

    // اختيار قطعة تخص اللاعب الحالي
    if (cellValue !== 0 && Math.abs(cellValue) === currentPlayer) {
        const allBlack = document.querySelectorAll(".black");
        for (let i = 0; i < allBlack.length; i++) { allBlack[i].classList.remove('selected'); }
        cell.classList.add('selected'); // تحديد أصفر
        selectedPice = { row, col, cell };
    } 
    // محاولة التحرك لمربع فارغ
    else if (selectedPice && cellValue === 0) {
        const rowDiff = row - selectedPice.row;
        const colDiff = Math.abs(col - selectedPice.col);
        const isKing = boardState[selectedPice.row][selectedPice.col] < 0;

        // التحقق من صحة الاتجاه (الملك حر، العادي باتجاه واحد)
        const isValidDir = isKing || (currentPlayer === 1 ? rowDiff === 1 : rowDiff === -1);
        const isValidJumpDir = isKing || (currentPlayer === 1 ? rowDiff === 2 : rowDiff === -2);

        // 1. حركة بسيطة
        if (isValidDir && colDiff === 1) {
            movePices(row, col, cell);
        } 
        // 2. حركة أكل (قفزة)
        else if (isValidJumpDir && colDiff === 2) {
            const midR = (row + selectedPice.row) / 2;
            const midC = (col + selectedPice.col) / 2;
            const midVal = boardState[midR][midC];

            if (midVal !== 0 && Math.abs(midVal) !== currentPlayer) {
                capturePiece(midR, midC);
                movePices(row, col, cell);
            }
        }
    }
}

// دالة تنفيذ النقلة وتحديث حالة الضاما
function movePices(newRow, newCol, newCell) {
    let pValue = boardState[selectedPice.row][selectedPice.col];

    // التحويل لضاما (ملك) عند الوصول لآخر سطر
    if (currentPlayer === 1 && newRow === 9) pValue = -1;
    if (currentPlayer === 2 && newRow === 0) pValue = -2;

    boardState[selectedPice.row][selectedPice.col] = 0;
    boardState[newRow][newCol] = pValue;

    makeGameBoard(); // إعادة الرسم للتحديث
    placePieces();
    attachListeners();

    selectedPice = null;
    currentPlayer = (currentPlayer === 1) ? 2 : 1; // تبديل الدور
    checkWinner(); // فحص الفوز
}

// دالة حذف قطعة الخصم وتحديث السكور بالاسم
function capturePiece(r, c) {
    boardState[r][c] = 0;
    if (currentPlayer === 1) {
        score1++;
        score1Element.innerText = `Score ${namePlayer1}: ${score1}`;
    } else {
        score2++;
        score2Element.innerText = `Score ${namePlayer2}: ${score2}`;
    }
}

// دالة إظهار الفائز باللون الأخضر
function checkWinner() {
    if (score1 === 20 || score2 === 20) {
        const winner = (score1 === 20) ? namePlayer1 : namePlayer2;
        resultDisplay.innerText = `Winnaar: ${winner}`;
        resultDisplay.style.color = "green"; // النتيجة بالأخضر كما طلبت
    }
}

// دالة ربط الكليكات بالفور لوب
function attachListeners() {
    const cells = document.querySelectorAll(".black");
    for (let i = 0; i < cells.length; i++) {
        cells[i].onclick = function() {
            handleSelection(parseInt(this.dataset.row), parseInt(this.dataset.col), this);
        };
    }
}

// --- الدالة الاحترافية لبداية اللعبة وإدخال الأسماء ---
function startGame() {
    // إنشاء واجهة إدخال (Overlay) تظهر فوق اللوحة 
    const overlay = document.createElement("div");
    overlay.style = "position:fixed; top:0; left:0; width:100%; height:100%; background:rgba(0,0,0,0.85); display:flex; flex-direction:column; justify-content:center; align-items:center; z-index:1000; color:white; font-family:Arial;";
    
    overlay.innerHTML = `
        <h1 style="margin-bottom:30px; color:#ff4444;">Dammen Game</h1>
        <div style="margin:10px;">
            <label>Player 1 (donker geel): </label>
            <input type="text" id="p1" placeholder="Naam Speler 1" required style="padding:8px; border-radius:5px; border:none;">
        </div>
        <div style="margin:10px;">
            <label>Player 2 (rooze): </label>
            <input type="text" id="p2" placeholder="Naam Speler 2" required style="padding:8px; border-radius:5px; border:none;">
        </div>
        <button id="start" style="margin-top:25px; padding:10px 30px; background:green; color:white; border:none; border-radius:5px; cursor:pointer; font-size:18px;">Start Spel</button>
    `;
    
    document.body.appendChild(overlay);

    document.getElementById("start").onclick = function() {
        // قراءة الأسماء من المدخلات
        namePlayer1 = document.getElementById("p1").value || "Speler 1";
        namePlayer2 = document.getElementById("p2").value || "Speler 2";

        // تحديث واجهة السكور
        document.querySelector(".player1").innerText = namePlayer1;
        document.querySelector(".player2").innerText = namePlayer2;
        score1Element.innerText = `Score ${namePlayer1}: 0`;
        score2Element.innerText = `Score ${namePlayer2}: 0`;

        // حذف الواجهة وبدء اللعبة
        document.body.removeChild(overlay);
        makeGameBoard();
        placePieces();
        attachListeners();
    };

    // ربط زر إعادة التشغيل
    if(restartBtn) restartBtn.onclick = function() { location.reload(); };
}

startGame(); // إطلاق اللعبة
