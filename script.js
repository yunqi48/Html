// ==================== 游戏初始化 ====================

// 获取画布和上下文
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// 获取计分元素
const scoreElement = document.getElementById('score');
const highScoreElement = document.getElementById('high-score');

// 获取设置相关元素
const settingsBtn = document.getElementById('settingsBtn');
const settingsPanel = document.getElementById('settingsPanel');
const applySettingsBtn = document.getElementById('applySettingsBtn');

// 游戏配置变量（可通过设置面板修改）
let gridSize = 20;        // 每个格子的大小（像素）
let tileCount = 15;       // 网格数量
let gameSpeed = 150;      // 游戏速度（毫秒）
let snakeColor = '#4CAF50';    // 蛇的颜色
let foodColor = '#f44336';     // 食物的颜色
let theme = 'dark';            // 主题

// 主题颜色配置
const themes = {
    dark: {
        bg: '#1a1a2e',
        grid: '#0f3460',
        gridLine: '#16213e'
    },
    light: {
        bg: '#f5f5f5',
        grid: '#e0e0e0',
        gridLine: '#ccc'
    },
    neon: {
        bg: '#0d0d1a',
        grid: '#1a0a2e',
        gridLine: '#2d1b4e'
    }
};

// 设置画布尺寸
function resizeCanvas() {
    canvas.width = gridSize * tileCount;
    canvas.height = gridSize * tileCount;
}

// 初始化画布尺寸
resizeCanvas();

// 游戏状态变量
let snake = [{ x: Math.floor(tileCount / 2), y: Math.floor(tileCount / 2) }];  // 蛇的身体数组（头部在第一个位置）
let food = { x: Math.floor(tileCount * 0.7), y: Math.floor(tileCount / 2) };     // 食物位置
let dx = 1;                       // x方向速度（1向右，-1向左）
let dy = 0;                       // y方向速度（1向下，-1向上）
let score = 0;                    // 当前得分
let highScore = parseInt(localStorage.getItem('highScore')) || 0;  // 最高得分（从本地存储读取）
let gameLoop = null;              // 游戏循环定时器
let isPaused = false;             // 暂停状态标志

// 初始化最高得分显示
highScoreElement.textContent = highScore;

// ==================== 渲染函数 ====================

/**
 * 绘制游戏画面
 * 包括：背景、网格线、蛇、食物
 */
function draw() {
    // 获取当前主题颜色
    const currentTheme = themes[theme];

    // 绘制背景
    ctx.fillStyle = currentTheme.bg;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // 绘制网格线
    ctx.fillStyle = currentTheme.grid;
    ctx.strokeStyle = currentTheme.gridLine;
    for (let i = 0; i <= tileCount; i++) {
        // 垂直线
        ctx.beginPath();
        ctx.moveTo(i * gridSize, 0);
        ctx.lineTo(i * gridSize, canvas.height);
        ctx.stroke();

        // 水平线
        ctx.beginPath();
        ctx.moveTo(0, i * gridSize);
        ctx.lineTo(canvas.width, i * gridSize);
        ctx.stroke();
    }

    // 绘制蛇
    ctx.fillStyle = snakeColor;
    snake.forEach(segment => {
        ctx.fillRect(segment.x * gridSize + 2, segment.y * gridSize + 2, gridSize - 4, gridSize - 4);
    });

    // 绘制食物（圆形）
    ctx.fillStyle = foodColor;
    ctx.beginPath();
    ctx.arc(
        food.x * gridSize + gridSize / 2,
        food.y * gridSize + gridSize / 2,
        gridSize / 2 - 2,
        0,
        Math.PI * 2
    );
    ctx.fill();
}

// ==================== 游戏逻辑函数 ====================

/**
 * 移动蛇的位置
 * 处理碰撞检测和食物获取
 */
function move() {
    // 计算新头部位置
    const head = { x: snake[0].x + dx, y: snake[0].y + dy };

    // 检测墙壁碰撞
    if (head.x < 0 || head.x >= tileCount || head.y < 0 || head.y >= tileCount) {
        gameOver();
        return;
    }

    // 检测自身碰撞
    if (snake.some(segment => segment.x === head.x && segment.y === head.y)) {
        gameOver();
        return;
    }

    // 添加新头部
    snake.unshift(head);

    // 检测是否吃到食物
    if (head.x === food.x && head.y === food.y) {
        score += 10;           // 增加得分
        scoreElement.textContent = score;
        spawnFood();           // 生成新食物
    } else {
        snake.pop();           // 移除尾部（蛇移动）
    }
}

/**
 * 在随机位置生成食物
 * 确保食物不会生成在蛇的身体上
 */
function spawnFood() {
    food = {
        x: Math.floor(Math.random() * tileCount),
        y: Math.floor(Math.random() * tileCount)
    };

    // 如果食物生成在蛇身上，重新生成
    while (snake.some(segment => segment.x === food.x && segment.y === food.y)) {
        food = {
            x: Math.floor(Math.random() * tileCount),
            y: Math.floor(Math.random() * tileCount)
        };
    }
}

/**
 * 游戏结束处理
 */
function gameOver() {
    clearInterval(gameLoop);  // 停止游戏循环

    // 更新最高得分
    if (score > highScore) {
        highScore = score;
        localStorage.setItem('highScore', highScore.toString());
        highScoreElement.textContent = highScore;
        alert(`游戏结束！新纪录！得分: ${score}`);
    } else {
        alert(`游戏结束！得分: ${score}`);
    }
}

/**
 * 游戏主循环
 */
function loop() {
    if (!isPaused) {
        move();
        draw();
    }
}

// ==================== 控制函数 ====================

/**
 * 开始游戏
 */
function startGame() {
    snake = [{ x: Math.floor(tileCount / 2), y: Math.floor(tileCount / 2) }];  // 重置蛇的位置到中心
    dx = 1;                       // 重置方向为向右
    dy = 0;
    score = 0;                    // 重置得分
    scoreElement.textContent = score;
    isPaused = false;             // 取消暂停
    spawnFood();                  // 生成初始食物
    gameLoop = setInterval(loop, gameSpeed);  // 启动游戏循环（使用配置的速度）
}

/**
 * 暂停/继续游戏
 */
function pauseGame() {
    isPaused = !isPaused;
    document.getElementById('pauseBtn').textContent = isPaused ? '继续游戏' : '暂停游戏';
}

/**
 * 重新开始游戏
 */
function restartGame() {
    clearInterval(gameLoop);                          // 停止当前循环
    isPaused = false;                                 // 取消暂停
    document.getElementById('pauseBtn').textContent = '暂停游戏';  // 重置按钮文字
    startGame();                                      // 重新开始
}

// ==================== 设置面板相关函数 ====================

/**
 * 切换设置面板显示/隐藏
 */
function toggleSettingsPanel() {
    settingsPanel.classList.toggle('show');
}

/**
 * 关闭设置面板
 */
function closeSettingsPanel() {
    settingsPanel.classList.remove('show');
}

/**
 * 应用设置
 */
function applySettings() {
    // 获取设置值
    const newSpeed = parseInt(document.getElementById('speedSelect').value);
    const newTileCount = parseInt(document.getElementById('gridSelect').value);
    const newTheme = document.getElementById('themeSelect').value;
    const newSnakeColor = document.getElementById('snakeColor').value;
    const newFoodColor = document.getElementById('foodColor').value;

    // 更新配置
    gameSpeed = newSpeed;
    theme = newTheme;
    snakeColor = newSnakeColor;
    foodColor = newFoodColor;

    // 如果网格大小改变，重新设置画布
    if (newTileCount !== tileCount) {
        tileCount = newTileCount;
        resizeCanvas();
        // 重置游戏状态
        if (gameLoop) {
            clearInterval(gameLoop);
            snake = [{ x: Math.floor(tileCount / 2), y: Math.floor(tileCount / 2) }];
            dx = 1;
            dy = 0;
            spawnFood();
            draw();
        } else {
            snake = [{ x: Math.floor(tileCount / 2), y: Math.floor(tileCount / 2) }];
            food = { x: Math.floor(tileCount * 0.7), y: Math.floor(tileCount / 2) };
            draw();
        }
    }

    // 如果游戏正在运行，更新游戏速度
    if (gameLoop && !isPaused) {
        clearInterval(gameLoop);
        gameLoop = setInterval(loop, gameSpeed);
    }

    // 重新绘制
    draw();

    // 关闭面板
    closeSettingsPanel();
}

// ==================== 事件监听 ====================

// 按钮点击事件
document.getElementById('startBtn').addEventListener('click', startGame);
document.getElementById('pauseBtn').addEventListener('click', pauseGame);
document.getElementById('restartBtn').addEventListener('click', restartGame);

// 设置面板事件
settingsBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    toggleSettingsPanel();
});

applySettingsBtn.addEventListener('click', applySettings);

// 点击外部关闭设置面板
document.addEventListener('click', (e) => {
    if (!settingsPanel.contains(e.target) && e.target !== settingsBtn) {
        closeSettingsPanel();
    }
});

// 键盘事件处理
document.addEventListener('keydown', (e) => {
    if (!gameLoop) return;  // 游戏未开始时不响应

    switch (e.key) {
        // 向上移动（禁止反向）
        case 'ArrowUp':
        case 'w':
        case 'W':
            if (dy !== 1) {
                dx = 0;
                dy = -1;
            }
            break;

        // 向下移动（禁止反向）
        case 'ArrowDown':
        case 's':
        case 'S':
            if (dy !== -1) {
                dx = 0;
                dy = 1;
            }
            break;

        // 向左移动（禁止反向）
        case 'ArrowLeft':
        case 'a':
        case 'A':
            if (dx !== 1) {
                dx = -1;
                dy = 0;
            }
            break;

        // 向右移动（禁止反向）
        case 'ArrowRight':
        case 'd':
        case 'D':
            if (dx !== -1) {
                dx = 1;
                dy = 0;
            }
            break;

        // 空格键暂停/继续
        case ' ':
            e.preventDefault();
            pauseGame();
            break;
    }
});

// 初始绘制（显示游戏画面）
draw();