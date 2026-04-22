/* 坦克大会战 - 子弹类 */

class Bullet {
    constructor(x, y, size, angle, speed, color, owner) {
        this.x = x;
        this.y = y;
        this.size = size;
        this.angle = angle;
        this.speed = speed;
        this.color = color;
        this.owner = owner; // 子弹的所有者（玩家或敌人坦克）
        this.damage = 1;
        this.lifetime = 5; // 子弹存在时间（秒）
        this.age = 0;
        this.trail = []; // 子弹轨迹
        this.trailLength = 5; // 轨迹长度
    }

    // 更新子弹状态
    update(dt) {
        // 保存当前位置到轨迹
        this.trail.push({ x: this.x, y: this.y });
        if (this.trail.length > this.trailLength) {
            this.trail.shift();
        }

        // 移动子弹
        this.x += Math.cos(this.angle) * this.speed * dt;
        this.y += Math.sin(this.angle) * this.speed * dt;

        // 更新年龄
        this.age += dt;

        // 检查是否超过寿命
        if (this.age > this.lifetime) {
            return false; // 子弹应该被移除
        }

        return true; // 子弹仍然有效
    }

    // 检查碰撞
    collidesWith(object) {
        // 计算对象边界
        let objectLeft, objectRight, objectTop, objectBottom;

        if (object instanceof Tank) {
            // 对于坦克，使用其边界框
            objectLeft = object.x - object.width / 2;
            objectRight = object.x + object.width / 2;
            objectTop = object.y - object.height / 2;
            objectBottom = object.y + object.height / 2;
        } else if (object instanceof Obstacle) {
            // 对于障碍物，使用其边界
            objectLeft = object.x;
            objectRight = object.x + object.width;
            objectTop = object.y;
            objectBottom = object.y + object.height;
        } else {
            return false;
        }

        // 检查子弹是否在对象边界内
        return this.x >= objectLeft &&
               this.x <= objectRight &&
               this.y >= objectTop &&
               this.y <= objectBottom;
    }

    // 绘制子弹
    draw(ctx) {
        // 保存上下文状态
        ctx.save();

        // 绘制子弹轨迹
        this.drawTrail(ctx);

        // 移动到子弹位置
        ctx.translate(this.x, this.y);
        ctx.rotate(this.angle);

        // 绘制子弹主体
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(0, 0, this.size, 0, Math.PI * 2);
        ctx.fill();

        // 绘制子弹高光
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(-this.size * 0.3, -this.size * 0.3, this.size * 0.4, 0, Math.PI * 2);
        ctx.fill();

        // 绘制子弹尾焰
        this.drawExhaust(ctx);

        // 恢复上下文状态
        ctx.restore();
    }

    // 绘制子弹轨迹
    drawTrail(ctx) {
        if (this.trail.length < 2) return;

        // 创建渐变轨迹
        for (let i = 0; i < this.trail.length - 1; i++) {
            const point1 = this.trail[i];
            const point2 = this.trail[i + 1];

            // 计算轨迹点的透明度（越旧越透明）
            const alpha = (i + 1) / this.trail.length * 0.3;

            // 计算轨迹颜色（根据子弹颜色）
            const trailColor = this.owner?.isPlayer ?
                `rgba(52, 152, 219, ${alpha})` :
                `rgba(231, 76, 60, ${alpha})`;

            // 绘制轨迹线段
            ctx.beginPath();
            ctx.moveTo(point1.x, point1.y);
            ctx.lineTo(point2.x, point2.y);
            ctx.strokeStyle = trailColor;
            ctx.lineWidth = this.size * 0.7 * (i / this.trail.length);
            ctx.lineCap = 'round';
            ctx.stroke();
        }
    }

    // 绘制子弹尾焰
    drawExhaust(ctx) {
        // 尾焰长度
        const exhaustLength = this.size * 3;

        // 创建尾焰渐变
        const gradient = ctx.createLinearGradient(
            0, 0,
            -exhaustLength, 0
        );

        // 根据子弹所有者设置尾焰颜色
        if (this.owner?.isPlayer) {
            // 玩家子弹尾焰（蓝色）
            gradient.addColorStop(0, 'rgba(52, 152, 219, 0)');
            gradient.addColorStop(0.3, 'rgba(52, 152, 219, 0.7)');
            gradient.addColorStop(1, 'rgba(41, 128, 185, 0.9)');
        } else {
            // 敌人子弹尾焰（红色）
            gradient.addColorStop(0, 'rgba(231, 76, 60, 0)');
            gradient.addColorStop(0.3, 'rgba(231, 76, 60, 0.7)');
            gradient.addColorStop(1, 'rgba(192, 57, 43, 0.9)');
        }

        // 绘制尾焰
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(-exhaustLength, -this.size * 0.8);
        ctx.lineTo(-exhaustLength, this.size * 0.8);
        ctx.closePath();
        ctx.fill();

        // 绘制尾焰核心
        ctx.fillStyle = this.owner?.isPlayer ? '#3498db' : '#e74c3c';
        ctx.beginPath();
        ctx.arc(-exhaustLength * 0.3, 0, this.size * 0.6, 0, Math.PI * 2);
        ctx.fill();
    }

    // 创建子弹爆炸效果
    createExplosion() {
        // 返回爆炸效果数据
        return {
            x: this.x,
            y: this.y,
            size: this.size * 3,
            color: this.color,
            particles: 8,
            maxAge: 0.5 // 爆炸效果持续时间（秒）
        };
    }

    // 获取子弹信息（用于调试）
    getInfo() {
        return {
            position: { x: this.x, y: this.y },
            angle: this.angle,
            speed: this.speed,
            owner: this.owner?.isPlayer ? '玩家' : '敌人',
            age: this.age.toFixed(2),
            lifetime: this.lifetime
        };
    }
}