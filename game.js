// 贪吃蛇小游戏（新人精简版）
// 网格配置
const GRID_SIZE = 20;          // 每格像素
const COLS = 20;               // 地图列数
const ROWS = 20;               // 地图行数
const SPEED = 150;             // 移动间隔（毫秒），固定速度
const SCORE_PER_FOOD = 10;     // 每个食物得分
const BEST_KEY = "snake_best_score";

// 获取页面元素
const canvas = document.getElementById("board");
const ctx = canvas.getContext("2d");
const scoreEl = document.getElementById("score");
const lengthEl = document.getElementById("length");
const bestScoreEl = document.getElementById("bestScore");
const overlay = document.getElementById("overlay");
const overlayTitle = document.getElementById("overlayTitle");
const overlayTip = document.getElementById("overlayTip");
const startBtn = document.getElementById("startBtn");
const pauseBtn = document.getElementById("pauseBtn");
const restartBtn = document.getElementById("restartBtn");

// 游戏状态：ready 待开始 / running 进行中 / paused 已暂停 / over 已结束
let status = "ready";
let snake = [];                // 蛇身坐标数组，第一个为蛇头
let food = { x: 0, y: 0 };
let direction = { x: 1, y: 0 };   // 当前移动方向
let nextDirection = { x: 1, y: 0 }; // 待生效方向，防止一帧内多次转向
let score = 0;
let timer = null;
let bestScore = Number(localStorage.getItem(BEST_KEY)) || 0;

// 初始化游戏数据
function initGame() {
  // 蛇初始 3 节，位于中部，默认向右
  const startX = Math.floor(COLS / 2);
  const startY = Math.floor(ROWS / 2);
  snake = [
    { x: startX, y: startY },
    { x: startX - 1, y: startY },
    { x: startX - 2, y: startY },
  ];
  direction = { x: 1, y: 0 };
  nextDirection = { x: 1, y: 0 };
  score = 0;
  placeFood();
  updateInfo();
}

// 在空白随机位置生成食物，不与蛇身重合
function placeFood() {
  let valid = false;
  while (!valid) {
    food = {
      x: Math.floor(Math.random() * COLS),
      y: Math.floor(Math.random() * ROWS),
    };
    valid = !snake.some((seg) => seg.x === food.x && seg.y === food.y);
  }
}

// 刷新信息栏
function updateInfo() {
  scoreEl.textContent = score;
  lengthEl.textContent = snake.length;
  bestScoreEl.textContent = bestScore;
}

// 开始 / 重启游戏
function startGame() {
  initGame();
  status = "running";
  overlay.classList.add("hidden");
  pauseBtn.disabled = false;
  pauseBtn.textContent = "暂停";
  if (timer) clearInterval(timer);
  timer = setInterval(gameLoop, SPEED);
  draw();
}

// 暂停 / 继续切换
function togglePause() {
  if (status === "running") {
    status = "paused";
    clearInterval(timer);
    pauseBtn.textContent = "继续";
  } else if (status === "paused") {
    status = "running";
    timer = setInterval(gameLoop, SPEED);
    pauseBtn.textContent = "暂停";
  }
}

// 游戏结束
function gameOver() {
  status = "over";
  clearInterval(timer);
  pauseBtn.disabled = true;

  // 更新最高分
  if (score > bestScore) {
    bestScore = score;
    localStorage.setItem(BEST_KEY, String(bestScore));
  }
  updateInfo();

  overlayTitle.textContent = "游戏结束";
  overlayTip.textContent = `本局得分：${score}　最高分：${bestScore}`;
  startBtn.textContent = "重新开始";
  overlay.classList.remove("hidden");
}

// 每一步游戏逻辑
function gameLoop() {
  direction = nextDirection;

  // 计算新蛇头位置
  const head = {
    x: snake[0].x + direction.x,
    y: snake[0].y + direction.y,
  };

  // 撞墙判定
  if (head.x < 0 || head.x >= COLS || head.y < 0 || head.y >= ROWS) {
    gameOver();
    return;
  }

  // 撞到自身判定（排除蛇头自身）
  const hitSelf = snake.some((seg) => seg.x === head.x && seg.y === head.y);
  if (hitSelf) {
    gameOver();
    return;
  }

  // 头部插入新位置
  snake.unshift(head);

  if (head.x === food.x && head.y === food.y) {
    // 吃到食物：保留尾部，长度加一，加分并重新生成食物
    score += SCORE_PER_FOOD;
    placeFood();
  } else {
    // 未吃到食物：去掉尾部，保持长度
    snake.pop();
  }

  updateInfo();
  draw();
}

// 绘制画布
function draw() {
  // 背景
  ctx.fillStyle = "#1b1b1b";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // 食物
  ctx.fillStyle = "#e53935";
  ctx.fillRect(food.x * GRID_SIZE + 2, food.y * GRID_SIZE + 2, GRID_SIZE - 4, GRID_SIZE - 4);

  // 蛇身
  snake.forEach((seg, index) => {
    ctx.fillStyle = index === 0 ? "#66bb6a" : "#2e7d32";
    ctx.fillRect(seg.x * GRID_SIZE + 1, seg.y * GRID_SIZE + 1, GRID_SIZE - 2, GRID_SIZE - 2);
  });
}

// 键盘方向控制
function handleKey(e) {
  const key = e.key;

  // 空格键：暂停 / 继续
  if (key === " ") {
    e.preventDefault();
    togglePause();
    return;
  }

  // 仅在进行中响应方向键
  if (status !== "running") return;

  const dirs = {
    ArrowUp: { x: 0, y: -1 },
    ArrowDown: { x: 0, y: 1 },
    ArrowLeft: { x: -1, y: 0 },
    ArrowRight: { x: 1, y: 0 },
  };

  const next = dirs[key];
  if (!next) return;
  e.preventDefault();

  // 禁止 180 度掉头：新方向与当前方向相反时忽略
  if (next.x === -direction.x && next.y === -direction.y) return;

  nextDirection = next;
}

// 绑定事件
startBtn.addEventListener("click", startGame);
pauseBtn.addEventListener("click", togglePause);
restartBtn.addEventListener("click", startGame);
document.addEventListener("keydown", handleKey);

// 初始画面
initGame();
draw();
