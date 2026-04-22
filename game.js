/* 坦克大会战 - 主游戏逻辑 */

// 游戏全局变量
const Game = {
    canvas: null,
    ctx: null,
    width: 800,
    height: 600,
    lastTime: 0,
    dt: 0,
    isRunning: false,
    isPaused: false,
    score: 0,
    lives: 3,
    level: 1,
    enemiesRemaining: 5,
    player: null,
    enemies: [],
    bullets: [],
    obstacles: [],
    keys: {},
    sounds: {
        enabled: true,
        shoot: null,
        explosion: null,
        hit: null
    }
};

// 游戏对象池
const Objects = {
    player: null,
    enemies: [],
    bullets: [],
    obstacles: []
};

// 初始化游戏
function initGame() {
    console.log('初始化游戏...');

    // 获取Canvas和上下文
    Game.canvas = document.getElementById('gameCanvas');
    Game.ctx = Game.canvas.getContext('2d');

    // 设置Canvas尺寸
    Game.width = Game.canvas.width;
    Game.height = Game.canvas.height;

    // 初始化游戏状态
    resetGame();

    // 设置事件监听器
    setupEventListeners();

    // 初始化游戏对象
    initGameObjects();

    // 更新UI
    updateUI();

    console.log('游戏初始化完成！');
}

// 重置游戏状态
function resetGame() {
    Game.score = 0;
    Game.lives = 3;
    Game.level = 1;
    Game.enemiesRemaining = 5;
    Game.isRunning = false;
    Game.isPaused = false;

    // 清空对象池
    Objects.enemies = [];
    Objects.bullets = [];
    Objects.obstacles = [];

    // 更新按钮文本
    document.getElementById('startBtn').innerHTML = '<i class="fas fa-play"></i> 开始游戏';
    document.getElementById('pauseBtn').innerHTML = '<i class="fas fa-pause"></i> 暂停';
    document.getElementById('pauseBtn').disabled = true;
}

// 初始化游戏对象
function initGameObjects() {
    // 创建玩家坦克
    Objects.player = new Tank(
        Game.width / 2,
        Game.height / 2,
        30,
        40,
        0, // 角度
        '#3498db',
        3, // 生命值
        true // 是玩家
    );

    // 创建障碍物
    createObstacles();

    // 创建敌人
    createEnemies();
}

// 创建障碍物
function createObstacles() {
    // 清除现有障碍物
    Objects.obstacles = [];

    // 创建一些随机障碍物
    const obstacleCount = 8;
    for (let i = 0; i < obstacleCount; i++) {
        let x, y, valid;
        do {
            valid = true;
            x = 50 + Math.random() * (Game.width - 100);
            y = 50 + Math.random() * (Game.height - 100);

            // 确保障碍物不生成在玩家附近
            const distToPlayer = Math.sqrt(
                Math.pow(x - Objects.player.x, 2) +
                Math.pow(y - Objects.player.y, 2)
            );

            if (distToPlayer < 100) {
                valid = false;
            }

            // 确保障碍物不重叠
            for (const obstacle of Objects.obstacles) {
                const dist = Math.sqrt(
                    Math.pow(x - obstacle.x, 2) +
                    Math.pow(y - obstacle.y, 2)
                );
                if (dist < 80) {
                    valid = false;
                    break;
                }
            }
        } while (!valid);

        const width = 40 + Math.random() * 40;
        const height = 40 + Math.random() * 40;

        Objects.obstacles.push(new Obstacle(x, y, width, height, '#7f8c8d'));
    }
}

// 创建敌人
function createEnemies() {
    // 清除现有敌人
    Objects.enemies = [];

    // 根据关卡创建敌人
    const enemyCount = 3 + Game.level;
    Game.enemiesRemaining = enemyCount;

    for (let i = 0; i < enemyCount; i++) {
        let x, y, valid;
        do {
            valid = true;
            x = 50 + Math.random() * (Game.width - 100);
            y = 50 + Math.random() * (Game.height - 100);

            // 确保敌人不生成在玩家附近
            const distToPlayer = Math.sqrt(
                Math.pow(x - Objects.player.x, 2) +
                Math.pow(y - Objects.player.y, 2)
            );

            if (distToPlayer < 150) {
                valid = false;
            }

            // 确保敌人不重叠
            for (const enemy of Objects.enemies) {
                const dist = Math.sqrt(
                    Math.pow(x - enemy.x, 2) +
                    Math.pow(y - enemy.y, 2)
                );
                if (dist < 60) {
                    valid = false;
                    break;
                }
            }

            // 确保敌人不在障碍物内
            for (const obstacle of Objects.obstacles) {
                if (x > obstacle.x && x < obstacle.x + obstacle.width &&
                    y > obstacle.y && y < obstacle.y + obstacle.height) {
                    valid = false;
                    break;
                }
            }
        } while (!valid);

        Objects.enemies.push(new Enemy(
            x,
            y,
            30,
            40,
            Math.random() * Math.PI * 2,
            '#e74c3c',
            1, // 生命值
            false // 不是玩家
        ));
    }
}

// 设置事件监听器
function setupEventListeners() {
    // 键盘事件
    window.addEventListener('keydown', (e) => {
        Game.keys[e.key] = true;

        // 空格键发射子弹
        if (e.key === ' ' && Game.isRunning && !Game.isPaused) {
            Objects.player.shoot();
            e.preventDefault();
        }

        // P键暂停/继续
        if (e.key === 'p' || e.key === 'P') {
            togglePause();
        }
    });

    window.addEventListener('keyup', (e) => {
        Game.keys[e.key] = false;
    });

    // 按钮事件
    document.getElementById('startBtn').addEventListener('click', () => {
        if (!Game.isRunning) {
            startGame();
        }
    });

    document.getElementById('pauseBtn').addEventListener('click', togglePause);

    document.getElementById('restartBtn').addEventListener('click', () => {
        resetGame();
        initGameObjects();
        updateUI();
        render();
    });

    document.getElementById('soundBtn').addEventListener('click', toggleSound);
}

// 开始游戏
function startGame() {
    if (!Game.isRunning) {
        Game.isRunning = true;
        Game.isPaused = false;
        Game.lastTime = performance.now();

        document.getElementById('startBtn').innerHTML = '<i class="fas fa-play"></i> 游戏中';
        document.getElementById('startBtn').disabled = true;
        document.getElementById('pauseBtn').disabled = false;

        // 开始游戏循环
        requestAnimationFrame(gameLoop);

        console.log('游戏开始！');
    }
}

// 暂停/继续游戏
function togglePause() {
    if (!Game.isRunning) return;

    Game.isPaused = !Game.isPaused;

    if (Game.isPaused) {
        document.getElementById('pauseBtn').innerHTML = '<i class="fas fa-play"></i> 继续';
        console.log('游戏暂停');
    } else {
        document.getElementById('pauseBtn').innerHTML = '<i class="fas fa-pause"></i> 暂停';
        Game.lastTime = performance.now(); // 重置时间以避免巨大的dt
        requestAnimationFrame(gameLoop);
        console.log('游戏继续');
    }
}

// 切换音效
function toggleSound() {
    Game.sounds.enabled = !Game.sounds.enabled;
    const soundBtn = document.getElementById('soundBtn');

    if (Game.sounds.enabled) {
        soundBtn.innerHTML = '<i class="fas fa-volume-up"></i> 音效: 开';
    } else {
        soundBtn.innerHTML = '<i class="fas fa-volume-mute"></i> 音效: 关';
    }
}

// 游戏主循环
function gameLoop(currentTime) {
    if (!Game.isRunning || Game.isPaused) return;

    // 计算时间增量
    Game.dt = (currentTime - Game.lastTime) / 1000; // 转换为秒
    Game.lastTime = currentTime;

    // 限制dt以避免巨大时间步长
    if (Game.dt > 0.1) Game.dt = 0.1;

    // 更新游戏状态
    update(Game.dt);

    // 渲染游戏
    render();

    // 继续循环
    requestAnimationFrame(gameLoop);
}

// 更新游戏状态
function update(dt) {
    // 更新玩家坦克
    Objects.player.update(dt, Game.keys, Objects.obstacles);

    // 更新敌人
    for (let i = Objects.enemies.length - 1; i >= 0; i--) {
        const enemy = Objects.enemies[i];
        enemy.update(dt, Objects.player, Objects.obstacles);

        // 敌人射击
        if (Math.random() < 0.01 * dt * 60) { // 每秒约1%的概率
            enemy.shoot();
        }

        // 检查敌人是否被摧毁
        if (enemy.health <= 0) {
            Objects.enemies.splice(i, 1);
            Game.score += 100;
            Game.enemiesRemaining--;

            // 如果所有敌人都被摧毁，进入下一关
            if (Objects.enemies.length === 0) {
                nextLevel();
            }

            updateUI();
        }
    }

    // 更新子弹
    for (let i = Objects.bullets.length - 1; i >= 0; i--) {
        const bullet = Objects.bullets[i];
        bullet.update(dt);

        // 移除屏幕外的子弹
        if (bullet.x < 0 || bullet.x > Game.width ||
            bullet.y < 0 || bullet.y > Game.height) {
            Objects.bullets.splice(i, 1);
            continue;
        }

        // 检查子弹与障碍物的碰撞
        let hitObstacle = false;
        for (const obstacle of Objects.obstacles) {
            if (bullet.collidesWith(obstacle)) {
                Objects.bullets.splice(i, 1);
                hitObstacle = true;
                break;
            }
        }

        if (hitObstacle) continue;

        // 检查子弹与玩家坦克的碰撞
        if (bullet.owner !== Objects.player && bullet.collidesWith(Objects.player)) {
            Objects.bullets.splice(i, 1);
            Objects.player.takeDamage(1);

            if (Objects.player.health <= 0) {
                gameOver();
            }

            updateUI();
            continue;
        }

        // 检查子弹与敌人坦克的碰撞
        if (bullet.owner === Objects.player) {
            for (let j = Objects.enemies.length - 1; j >= 0; j--) {
                const enemy = Objects.enemies[j];
                if (bullet.collidesWith(enemy)) {
                    Objects.bullets.splice(i, 1);
                    enemy.takeDamage(1);
                    break;
                }
            }
        }
    }
}

// 渲染游戏
function render() {
    const ctx = Game.ctx;

    // 清除画布
    ctx.clearRect(0, 0, Game.width, Game.height);

    // 绘制背景网格
    drawGrid();

    // 绘制障碍物
    for (const obstacle of Objects.obstacles) {
        obstacle.draw(ctx);
    }

    // 绘制玩家坦克
    Objects.player.draw(ctx);

    // 绘制敌人坦克
    for (const enemy of Objects.enemies) {
        enemy.draw(ctx);
    }

    // 绘制子弹
    for (const bullet of Objects.bullets) {
        bullet.draw(ctx);
    }

    // 绘制游戏状态文本
    drawGameStatus();
}

// 绘制背景网格
function drawGrid() {
    const ctx = Game.ctx;
    const gridSize = 50;

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
    ctx.lineWidth = 1;

    // 垂直线
    for (let x = 0; x <= Game.width; x += gridSize) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, Game.height);
        ctx.stroke();
    }

    // 水平线
    for (let y = 0; y <= Game.height; y += gridSize) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(Game.width, y);
        ctx.stroke();
    }
}

// 绘制游戏状态文本
function drawGameStatus() {
    const ctx = Game.ctx;

    ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
    ctx.fillRect(10, 10, 200, 80);

    ctx.fillStyle = 'white';
    ctx.font = '16px Orbitron, sans-serif';
    ctx.textAlign = 'left';

    ctx.fillText(`得分: ${Game.score}`, 20, 35);
    ctx.fillText(`生命值: ${Objects.player.health}`, 20, 60);
    ctx.fillText(`关卡: ${Game.level}`, 20, 85);

    if (Game.isPaused) {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
        ctx.fillRect(0, 0, Game.width, Game.height);

        ctx.fillStyle = '#f39c12';
        ctx.font = 'bold 48px Orbitron, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('游戏暂停', Game.width / 2, Game.height / 2);

        ctx.font = '24px Orbitron, sans-serif';
        ctx.fillText('按 P 键继续', Game.width / 2, Game.height / 2 + 50);
    }
}

// 进入下一关
function nextLevel() {
    Game.level++;
    Game.enemiesRemaining = 3 + Game.level;

    // 创建新的敌人
    createEnemies();

    // 玩家恢复生命值
    Objects.player.health = Math.min(Objects.player.health + 1, 3);

    updateUI();
    console.log(`进入第 ${Game.level} 关！`);
}

// 游戏结束
function gameOver() {
    Game.isRunning = false;

    const ctx = Game.ctx;

    // 绘制游戏结束画面
    ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
    ctx.fillRect(0, 0, Game.width, Game.height);

    ctx.fillStyle = '#e74c3c';
    ctx.font = 'bold 48px Orbitron, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('游戏结束', Game.width / 2, Game.height / 2 - 50);

    ctx.fillStyle = '#3498db';
    ctx.font = '36px Orbitron, sans-serif';
    ctx.fillText(`最终得分: ${Game.score}`, Game.width / 2, Game.height / 2 + 20);

    ctx.font = '24px Orbitron, sans-serif';
    ctx.fillText('点击"重新开始"按钮再来一次', Game.width / 2, Game.height / 2 + 80);

    // 启用开始按钮
    document.getElementById('startBtn').innerHTML = '<i class="fas fa-play"></i> 开始游戏';
    document.getElementById('startBtn').disabled = false;
    document.getElementById('pauseBtn').disabled = true;

    console.log('游戏结束！');
}

// 更新UI
function updateUI() {
    document.getElementById('score').textContent = Game.score;
    document.getElementById('lives').textContent = Objects.player.health;
    document.getElementById('level').textContent = Game.level;
    document.getElementById('enemies').textContent = Game.enemiesRemaining;
}

// 初始化游戏
window.addEventListener('DOMContentLoaded', initGame);