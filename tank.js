/* 坦克大会战 - 坦克类 */

class Tank {
    constructor(x, y, width, height, angle, color, health, isPlayer) {
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;
        this.angle = angle; // 角度（弧度）
        this.color = color;
        this.health = health;
        this.isPlayer = isPlayer;
        this.speed = isPlayer ? 200 : 100; // 玩家坦克更快
        this.rotationSpeed = 3; // 旋转速度（弧度/秒）
        this.lastShotTime = 0;
        this.shootCooldown = 0.5; // 射击冷却时间（秒）
        this.bulletSpeed = 400;
        this.bulletSize = 6;
        this.bulletColor = isPlayer ? '#3498db' : '#e74c3c';
    }

    // 更新坦克状态
    update(dt, keys, obstacles) {
        if (this.isPlayer) {
            this.updatePlayer(dt, keys, obstacles);
        } else {
            // 敌方坦克的更新逻辑在Enemy类中处理
            // 这里只处理基本的移动和边界检查
            this.checkBoundaries();
        }
    }

    // 更新玩家坦克
    updatePlayer(dt, keys, obstacles) {
        let moveX = 0;
        let moveY = 0;

        // 前后移动
        if (keys['ArrowUp'] || keys['w'] || keys['W']) {
            moveX += Math.cos(this.angle) * this.speed * dt;
            moveY += Math.sin(this.angle) * this.speed * dt;
        }
        if (keys['ArrowDown'] || keys['s'] || keys['S']) {
            moveX -= Math.cos(this.angle) * this.speed * dt * 0.5; // 后退较慢
            moveY -= Math.sin(this.angle) * this.speed * dt * 0.5;
        }

        // 左右旋转
        if (keys['ArrowLeft'] || keys['a'] || keys['A']) {
            this.angle -= this.rotationSpeed * dt;
        }
        if (keys['ArrowRight'] || keys['d'] || keys['D']) {
            this.angle += this.rotationSpeed * dt;
        }

        // 规范化角度到0-2π范围
        this.angle = this.angle % (Math.PI * 2);
        if (this.angle < 0) this.angle += Math.PI * 2;

        // 尝试移动并检查碰撞
        const newX = this.x + moveX;
        const newY = this.y + moveY;

        // 边界检查
        if (newX >= this.width / 2 && newX <= 800 - this.width / 2) {
            if (!this.checkCollision(newX, this.y, obstacles)) {
                this.x = newX;
            }
        }

        if (newY >= this.height / 2 && newY <= 600 - this.height / 2) {
            if (!this.checkCollision(this.x, newY, obstacles)) {
                this.y = newY;
            }
        }
    }

    // 检查边界
    checkBoundaries() {
        // 确保坦克不超出画布边界
        this.x = Math.max(this.width / 2, Math.min(this.x, 800 - this.width / 2));
        this.y = Math.max(this.height / 2, Math.min(this.y, 600 - this.height / 2));
    }

    // 检查碰撞
    checkCollision(x, y, obstacles) {
        // 简化的碰撞检测：检查坦克矩形是否与任何障碍物重叠
        const tankLeft = x - this.width / 2;
        const tankRight = x + this.width / 2;
        const tankTop = y - this.height / 2;
        const tankBottom = y + this.height / 2;

        for (const obstacle of obstacles) {
            const obstacleLeft = obstacle.x;
            const obstacleRight = obstacle.x + obstacle.width;
            const obstacleTop = obstacle.y;
            const obstacleBottom = obstacle.y + obstacle.height;

            if (tankRight > obstacleLeft &&
                tankLeft < obstacleRight &&
                tankBottom > obstacleTop &&
                tankTop < obstacleBottom) {
                return true; // 碰撞
            }
        }

        return false; // 无碰撞
    }

    // 发射子弹
    shoot() {
        const currentTime = performance.now() / 1000; // 转换为秒

        // 检查冷却时间
        if (currentTime - this.lastShotTime < this.shootCooldown) {
            return null;
        }

        this.lastShotTime = currentTime;

        // 计算子弹起始位置（坦克炮管末端）
        const bulletX = this.x + Math.cos(this.angle) * (this.height / 2 + 5);
        const bulletY = this.y + Math.sin(this.angle) * (this.height / 2 + 5);

        // 创建子弹
        const bullet = new Bullet(
            bulletX,
            bulletY,
            this.bulletSize,
            this.angle,
            this.bulletSpeed,
            this.bulletColor,
            this // 子弹的所有者
        );

        return bullet;
    }

    // 受到伤害
    takeDamage(amount) {
        this.health -= amount;
        this.health = Math.max(0, this.health);

        // 受伤时闪烁效果
        this.flashTimer = 0.2; // 0.2秒的闪烁时间

        console.log(`坦克受到 ${amount} 点伤害，剩余生命值: ${this.health}`);
    }

    // 绘制坦克
    draw(ctx) {
        // 保存上下文状态
        ctx.save();

        // 移动到坦克位置并旋转
        ctx.translate(this.x, this.y);
        ctx.rotate(this.angle);

        // 受伤闪烁效果
        if (this.flashTimer > 0) {
            ctx.globalAlpha = 0.5;
            this.flashTimer -= 1/60; // 假设60fps
        }

        // 绘制坦克车身
        ctx.fillStyle = this.color;
        ctx.fillRect(-this.width / 2, -this.height / 2, this.width, this.height);

        // 绘制坦克履带
        ctx.fillStyle = '#2c3e50';
        ctx.fillRect(-this.width / 2 - 5, -this.height / 2 - 5, this.width + 10, 5); // 上履带
        ctx.fillRect(-this.width / 2 - 5, this.height / 2, this.width + 10, 5); // 下履带

        // 绘制坦克炮塔
        ctx.fillStyle = this.isPlayer ? '#2980b9' : '#c0392b';
        ctx.beginPath();
        ctx.arc(0, 0, this.width / 3, 0, Math.PI * 2);
        ctx.fill();

        // 绘制坦克炮管
        ctx.fillStyle = '#34495e';
        ctx.fillRect(0, -3, this.height / 2 + 10, 6);

        // 绘制玩家标识
        if (this.isPlayer) {
            ctx.fillStyle = '#f1c40f';
            ctx.font = 'bold 12px Arial';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText('P', 0, 0);
        }

        // 恢复上下文状态
        ctx.restore();

        // 绘制生命值条
        this.drawHealthBar(ctx);
    }

    // 绘制生命值条
    drawHealthBar(ctx) {
        const barWidth = 40;
        const barHeight = 6;
        const barX = this.x - barWidth / 2;
        const barY = this.y - this.height / 2 - 15;

        // 背景条
        ctx.fillStyle = '#2c3e50';
        ctx.fillRect(barX, barY, barWidth, barHeight);

        // 生命值条
        const healthWidth = (this.health / 3) * barWidth;
        ctx.fillStyle = this.health > 1 ? '#2ecc71' : '#e74c3c';
        ctx.fillRect(barX, barY, healthWidth, barHeight);

        // 边框
        ctx.strokeStyle = '#ecf0f1';
        ctx.lineWidth = 1;
        ctx.strokeRect(barX, barY, barWidth, barHeight);
    }
}