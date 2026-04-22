/* 坦克大会战 - 敌方坦克类 */

class Enemy extends Tank {
    constructor(x, y, width, height, angle, color, health, isPlayer) {
        super(x, y, width, height, angle, color, health, isPlayer);

        // 敌方坦克特有属性
        this.speed = 80 + Math.random() * 40; // 随机速度
        this.rotationSpeed = 2 + Math.random(); // 随机旋转速度
        this.aiState = 'wandering'; // 'wandering', 'chasing', 'attacking'
        this.stateTimer = 0;
        this.targetAngle = this.angle;
        this.detectionRange = 300; // 发现玩家的范围
        this.attackRange = 200; // 攻击范围
        this.changeDirectionTime = 2 + Math.random() * 3; // 改变方向的时间间隔
        this.lastDirectionChange = 0;
        this.shootProbability = 0.5; // 射击概率因子
    }

    // 更新敌方坦克
    update(dt, player, obstacles) {
        // 更新状态计时器
        this.stateTimer += dt;
        this.lastDirectionChange += dt;

        // AI决策
        this.makeDecision(dt, player);

        // 根据当前状态行动
        this.executeState(dt, player, obstacles);

        // 边界检查
        this.checkBoundaries();

        // 检查碰撞
        this.avoidObstacles(obstacles);
    }

    // AI决策
    makeDecision(dt, player) {
        // 计算到玩家的距离
        const dx = player.x - this.x;
        const dy = player.y - this.y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        // 计算到玩家的角度
        const angleToPlayer = Math.atan2(dy, dx);

        // 状态转换逻辑
        if (distance < this.attackRange) {
            // 在攻击范围内，切换到攻击状态
            this.aiState = 'attacking';
            this.targetAngle = angleToPlayer;
            this.stateTimer = 0;
        } else if (distance < this.detectionRange) {
            // 在检测范围内，切换到追逐状态
            this.aiState = 'chasing';
            this.targetAngle = angleToPlayer;
            this.stateTimer = 0;
        } else if (this.stateTimer > this.changeDirectionTime) {
            // 漫游状态，定期改变方向
            this.aiState = 'wandering';
            this.targetAngle = Math.random() * Math.PI * 2;
            this.stateTimer = 0;
            this.lastDirectionChange = 0;
        }
    }

    // 执行当前状态
    executeState(dt, player, obstacles) {
        switch (this.aiState) {
            case 'wandering':
                this.wander(dt);
                break;
            case 'chasing':
                this.chase(dt, player);
                break;
            case 'attacking':
                this.attack(dt, player);
                break;
        }

        // 平滑旋转到目标角度
        this.rotateToTarget(dt);
    }

    // 漫游行为
    wander(dt) {
        // 缓慢前进
        const moveX = Math.cos(this.angle) * this.speed * dt * 0.5;
        const moveY = Math.sin(this.angle) * this.speed * dt * 0.5;

        // 尝试移动
        const newX = this.x + moveX;
        const newY = this.y + moveY;

        if (newX >= this.width / 2 && newX <= 800 - this.width / 2) {
            this.x = newX;
        }

        if (newY >= this.height / 2 && newY <= 600 - this.height / 2) {
            this.y = newY;
        }
    }

    // 追逐行为
    chase(dt, player) {
        // 快速向玩家移动
        const moveX = Math.cos(this.angle) * this.speed * dt;
        const moveY = Math.sin(this.angle) * this.speed * dt;

        // 尝试移动
        const newX = this.x + moveX;
        const newY = this.y + moveY;

        if (newX >= this.width / 2 && newX <= 800 - this.width / 2) {
            this.x = newX;
        }

        if (newY >= this.height / 2 && newY <= 600 - this.height / 2) {
            this.y = newY;
        }

        // 追逐时有概率射击
        if (Math.random() < 0.005 * dt * 60) {
            this.shoot();
        }
    }

    // 攻击行为
    attack(dt, player) {
        // 保持距离，调整角度朝向玩家
        const dx = player.x - this.x;
        const dy = player.y - this.y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        // 如果太近，后退
        if (distance < this.attackRange * 0.7) {
            const moveX = -Math.cos(this.angle) * this.speed * dt * 0.3;
            const moveY = -Math.sin(this.angle) * this.speed * dt * 0.3;

            const newX = this.x + moveX;
            const newY = this.y + moveY;

            if (newX >= this.width / 2 && newX <= 800 - this.width / 2) {
                this.x = newX;
            }

            if (newY >= this.height / 2 && newY <= 600 - this.height / 2) {
                this.y = newY;
            }
        }

        // 攻击时频繁射击
        if (Math.random() < 0.02 * dt * 60) {
            this.shoot();
        }
    }

    // 旋转到目标角度
    rotateToTarget(dt) {
        // 计算角度差（规范化到 -π 到 π 范围）
        let angleDiff = this.targetAngle - this.angle;

        // 规范化角度差
        while (angleDiff > Math.PI) angleDiff -= Math.PI * 2;
        while (angleDiff < -Math.PI) angleDiff += Math.PI * 2;

        // 旋转
        if (Math.abs(angleDiff) > 0.1) {
            const rotationDirection = angleDiff > 0 ? 1 : -1;
            this.angle += rotationDirection * this.rotationSpeed * dt;
        } else {
            this.angle = this.targetAngle;
        }

        // 规范化角度到0-2π范围
        this.angle = this.angle % (Math.PI * 2);
        if (this.angle < 0) this.angle += Math.PI * 2;
    }

    // 避开障碍物
    avoidObstacles(obstacles) {
        for (const obstacle of obstacles) {
            // 计算到障碍物的向量
            const dx = obstacle.x + obstacle.width / 2 - this.x;
            const dy = obstacle.y + obstacle.height / 2 - this.y;
            const distance = Math.sqrt(dx * dx + dy * dy);

            // 如果太靠近障碍物，改变方向
            if (distance < 100) {
                // 计算远离障碍物的角度
                const angleAway = Math.atan2(-dy, -dx);

                // 如果当前是漫游状态，改变方向
                if (this.aiState === 'wandering') {
                    this.targetAngle = angleAway;
                    this.stateTimer = 0;
                }

                // 稍微后退
                const moveX = -Math.cos(this.angle) * this.speed * 0.1;
                const moveY = -Math.sin(this.angle) * this.speed * 0.1;

                this.x += moveX;
                this.y += moveY;
            }
        }
    }

    // 射击（重写父类方法，增加概率控制）
    shoot() {
        // 只有在面对玩家方向时才有较高概率射击
        const dx = (Objects?.player?.x || 0) - this.x;
        const dy = (Objects?.player?.y || 0) - this.y;
        const angleToPlayer = Math.atan2(dy, dx);

        // 计算角度差
        let angleDiff = Math.abs(angleToPlayer - this.angle);
        angleDiff = Math.min(angleDiff, Math.PI * 2 - angleDiff);

        // 如果角度差较小，射击概率较高
        const shootChance = this.shootProbability * (1 - angleDiff / Math.PI);

        if (Math.random() < shootChance) {
            return super.shoot();
        }

        return null;
    }

    // 绘制敌方坦克（重写以添加视觉区别）
    draw(ctx) {
        // 调用父类的绘制方法
        super.draw(ctx);

        // 保存上下文状态
        ctx.save();

        // 移动到坦克位置
        ctx.translate(this.x, this.y);

        // 绘制敌方标识
        ctx.fillStyle = '#ecf0f1';
        ctx.font = 'bold 10px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('E', 0, 0);

        // 绘制AI状态指示器
        this.drawAIStateIndicator(ctx);

        // 恢复上下文状态
        ctx.restore();
    }

    // 绘制AI状态指示器
    drawAIStateIndicator(ctx) {
        const indicatorRadius = 20;
        const indicatorY = -this.height / 2 - 25;

        // 根据状态选择颜色
        let color;
        switch (this.aiState) {
            case 'wandering':
                color = '#3498db'; // 蓝色
                break;
            case 'chasing':
                color = '#f39c12'; // 橙色
                break;
            case 'attacking':
                color = '#e74c3c'; // 红色
                break;
            default:
                color = '#95a5a6'; // 灰色
        }

        // 绘制状态指示器
        ctx.beginPath();
        ctx.arc(0, indicatorY, indicatorRadius, 0, Math.PI * 2);
        ctx.fillStyle = color;
        ctx.fill();

        // 绘制边框
        ctx.strokeStyle = '#2c3e50';
        ctx.lineWidth = 2;
        ctx.stroke();

        // 绘制状态图标
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 14px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        let icon;
        switch (this.aiState) {
            case 'wandering':
                icon = '?';
                break;
            case 'chasing':
                icon = '→';
                break;
            case 'attacking':
                icon = '⚡';
                break;
            default:
                icon = '?';
        }

        ctx.fillText(icon, 0, indicatorY);
    }
}