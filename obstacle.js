/* 坦克大会战 - 障碍物类 */

class Obstacle {
    constructor(x, y, width, height, color) {
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;
        this.color = color;
        this.type = this.determineType();
        this.damage = 0; // 障碍物不会造成伤害
        this.health = 999; // 障碍物不可破坏
        this.texture = this.createTexture();
    }

    // 根据尺寸确定障碍物类型
    determineType() {
        const area = this.width * this.height;

        if (area < 1000) {
            return 'small'; // 小障碍物（箱子、石块）
        } else if (area < 2500) {
            return 'medium'; // 中型障碍物（墙段）
        } else {
            return 'large'; // 大型障碍物（建筑物）
        }
    }

    // 创建纹理模式
    createTexture() {
        // 根据障碍物类型创建不同的纹理
        switch (this.type) {
            case 'small':
                return this.createSmallTexture();
            case 'medium':
                return this.createMediumTexture();
            case 'large':
                return this.createLargeTexture();
            default:
                return this.createDefaultTexture();
        }
    }

    // 创建小障碍物纹理（箱子/石块）
    createSmallTexture() {
        const patterns = [
            {
                name: 'crate',
                pattern: () => {
                    const pattern = document.createElement('canvas');
                    const ctx = pattern.getContext('2d');
                    pattern.width = 20;
                    pattern.height = 20;

                    // 木板纹理
                    ctx.fillStyle = '#8B4513';
                    ctx.fillRect(0, 0, 20, 20);

                    // 木板接缝
                    ctx.strokeStyle = '#A0522D';
                    ctx.lineWidth = 2;

                    // 横向接缝
                    ctx.beginPath();
                    ctx.moveTo(0, 10);
                    ctx.lineTo(20, 10);
                    ctx.stroke();

                    // 纵向接缝
                    ctx.beginPath();
                    ctx.moveTo(10, 0);
                    ctx.lineTo(10, 20);
                    ctx.stroke();

                    // 钉子
                    ctx.fillStyle = '#D2691E';
                    ctx.beginPath();
                    ctx.arc(5, 5, 1.5, 0, Math.PI * 2);
                    ctx.fill();
                    ctx.beginPath();
                    ctx.arc(15, 5, 1.5, 0, Math.PI * 2);
                    ctx.fill();
                    ctx.beginPath();
                    ctx.arc(5, 15, 1.5, 0, Math.PI * 2);
                    ctx.fill();
                    ctx.beginPath();
                    ctx.arc(15, 15, 1.5, 0, Math.PI * 2);
                    ctx.fill();

                    return ctx.createPattern(pattern, 'repeat');
                }
            },
            {
                name: 'rock',
                pattern: () => {
                    const pattern = document.createElement('canvas');
                    const ctx = pattern.getContext('2d');
                    pattern.width = 30;
                    pattern.height = 30;

                    // 岩石基色
                    ctx.fillStyle = '#696969';
                    ctx.fillRect(0, 0, 30, 30);

                    // 岩石纹理
                    ctx.fillStyle = '#808080';
                    for (let i = 0; i < 10; i++) {
                        const x = Math.random() * 30;
                        const y = Math.random() * 30;
                        const size = 2 + Math.random() * 3;

                        ctx.beginPath();
                        ctx.arc(x, y, size, 0, Math.PI * 2);
                        ctx.fill();
                    }

                    // 阴影
                    ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
                    for (let i = 0; i < 5; i++) {
                        const x = Math.random() * 30;
                        const y = Math.random() * 30;
                        const size = 1 + Math.random() * 2;

                        ctx.beginPath();
                        ctx.arc(x, y, size, 0, Math.PI * 2);
                        ctx.fill();
                    }

                    return ctx.createPattern(pattern, 'repeat');
                }
            }
        ];

        // 随机选择一个图案
        const selectedPattern = patterns[Math.floor(Math.random() * patterns.length)];
        return selectedPattern.pattern();
    }

    // 创建中型障碍物纹理（墙段）
    createMediumTexture() {
        const pattern = document.createElement('canvas');
        const ctx = pattern.getContext('2d');
        pattern.width = 40;
        pattern.height = 40;

        // 砖墙基色
        ctx.fillStyle = '#B22222';
        ctx.fillRect(0, 0, 40, 40);

        // 砖块轮廓
        ctx.strokeStyle = '#8B0000';
        ctx.lineWidth = 2;

        // 横向砖缝
        for (let y = 0; y < 40; y += 10) {
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(40, y);
            ctx.stroke();
        }

        // 纵向砖缝（交错排列）
        for (let x = 0; x < 40; x += 20) {
            ctx.beginPath();
            ctx.moveTo(x, 0);
            ctx.lineTo(x, 40);
            ctx.stroke();
        }

        // 交错排列的纵向砖缝
        for (let x = 10; x < 40; x += 20) {
            ctx.beginPath();
            ctx.moveTo(x, 10);
            ctx.lineTo(x, 40);
            ctx.stroke();
        }

        // 砖块高光
        ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
        for (let x = 0; x < 40; x += 20) {
            for (let y = 0; y < 40; y += 10) {
                ctx.fillRect(x + 2, y + 2, 16, 6);
            }
        }

        // 交错行的高光
        for (let x = 10; x < 40; x += 20) {
            for (let y = 10; y < 40; y += 10) {
                ctx.fillRect(x + 2, y + 2, 16, 6);
            }
        }

        return ctx.createPattern(pattern, 'repeat');
    }

    // 创建大型障碍物纹理（建筑物）
    createLargeTexture() {
        const pattern = document.createElement('canvas');
        const ctx = pattern.getContext('2d');
        pattern.width = 60;
        pattern.height = 60;

        // 混凝土基色
        ctx.fillStyle = '#A9A9A9';
        ctx.fillRect(0, 0, 60, 60);

        // 混凝土纹理
        ctx.fillStyle = '#C0C0C0';
        for (let i = 0; i < 20; i++) {
            const x = Math.random() * 60;
            const y = Math.random() * 60;
            const size = 1 + Math.random() * 2;

            ctx.beginPath();
            ctx.arc(x, y, size, 0, Math.PI * 2);
            ctx.fill();
        }

        // 窗户图案
        ctx.fillStyle = '#1E90FF';
        for (let x = 10; x < 60; x += 20) {
            for (let y = 10; y < 60; y += 20) {
                // 窗户
                ctx.fillRect(x, y, 8, 12);

                // 窗框
                ctx.fillStyle = '#000000';
                ctx.fillRect(x + 2, y, 4, 12); // 垂直窗框
                ctx.fillRect(x, y + 5, 8, 2); // 水平窗框
                ctx.fillStyle = '#1E90FF';
            }
        }

        // 建筑细节
        ctx.strokeStyle = '#696969';
        ctx.lineWidth = 3;

        // 建筑轮廓
        ctx.strokeRect(2, 2, 56, 56);

        // 楼层分隔线
        for (let y = 20; y < 60; y += 20) {
            ctx.beginPath();
            ctx.moveTo(5, y);
            ctx.lineTo(55, y);
            ctx.stroke();
        }

        return ctx.createPattern(pattern, 'repeat');
    }

    // 创建默认纹理
    createDefaultTexture() {
        const pattern = document.createElement('canvas');
        const ctx = pattern.getContext('2d');
        pattern.width = 20;
        pattern.height = 20;

        // 简单网格
        ctx.fillStyle = this.color;
        ctx.fillRect(0, 0, 20, 20);

        ctx.strokeStyle = 'rgba(0, 0, 0, 0.2)';
        ctx.lineWidth = 1;
        ctx.strokeRect(0, 0, 20, 20);

        return ctx.createPattern(pattern, 'repeat');
    }

    // 绘制障碍物
    draw(ctx) {
        // 保存上下文状态
        ctx.save();

        // 绘制障碍物主体
        ctx.fillStyle = this.texture || this.color;
        ctx.fillRect(this.x, this.y, this.width, this.height);

        // 绘制障碍物边框
        ctx.strokeStyle = 'rgba(0, 0, 0, 0.3)';
        ctx.lineWidth = 3;
        ctx.strokeRect(this.x, this.y, this.width, this.height);

        // 绘制内部细节
        this.drawDetails(ctx);

        // 绘制阴影
        this.drawShadow(ctx);

        // 恢复上下文状态
        ctx.restore();
    }

    // 绘制障碍物细节
    drawDetails(ctx) {
        // 根据障碍物类型绘制不同的细节
        switch (this.type) {
            case 'small':
                this.drawSmallDetails(ctx);
                break;
            case 'medium':
                this.drawMediumDetails(ctx);
                break;
            case 'large':
                this.drawLargeDetails(ctx);
                break;
        }
    }

    // 绘制小障碍物细节
    drawSmallDetails(ctx) {
        // 绘制磨损效果
        ctx.strokeStyle = 'rgba(0, 0, 0, 0.2)';
        ctx.lineWidth = 1;

        for (let i = 0; i < 3; i++) {
            const x1 = this.x + Math.random() * this.width;
            const y1 = this.y + Math.random() * this.height;
            const length = 5 + Math.random() * 10;

            ctx.beginPath();
            ctx.moveTo(x1, y1);
            ctx.lineTo(x1 + length, y1 + length * 0.5);
            ctx.stroke();
        }
    }

    // 绘制中型障碍物细节
    drawMediumDetails(ctx) {
        // 绘制裂缝效果
        ctx.strokeStyle = 'rgba(0, 0, 0, 0.4)';
        ctx.lineWidth = 2;
        ctx.setLineDash([5, 3]);

        const midX = this.x + this.width / 2;
        const midY = this.y + this.height / 2;

        ctx.beginPath();
        ctx.moveTo(midX - 10, midY - 10);
        ctx.lineTo(midX + 10, midY + 10);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(midX + 5, midY - 15);
        ctx.lineTo(midX - 5, midY + 15);
        ctx.stroke();

        ctx.setLineDash([]);
    }

    // 绘制大型障碍物细节
    drawLargeDetails(ctx) {
        // 绘制建筑编号
        ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
        ctx.font = 'bold 16px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        const number = Math.floor(Math.random() * 100);
        ctx.fillText(
            number.toString(),
            this.x + this.width / 2,
            this.y + this.height / 2
        );
    }

    // 绘制阴影
    drawShadow(ctx) {
        // 创建阴影渐变
        const gradient = ctx.createLinearGradient(
            this.x, this.y,
            this.x + this.width, this.y
        );

        gradient.addColorStop(0, 'rgba(0, 0, 0, 0.1)');
        gradient.addColorStop(1, 'rgba(0, 0, 0, 0.3)');

        // 绘制底部阴影
        ctx.fillStyle = gradient;
        ctx.fillRect(
            this.x,
            this.y + this.height,
            this.width,
            5
        );

        // 绘制右侧阴影
        const gradient2 = ctx.createLinearGradient(
            this.x + this.width, this.y,
            this.x + this.width, this.y + this.height
        );

        gradient2.addColorStop(0, 'rgba(0, 0, 0, 0.1)');
        gradient2.addColorStop(1, 'rgba(0, 0, 0, 0.3)');

        ctx.fillStyle = gradient2;
        ctx.fillRect(
            this.x + this.width,
            this.y,
            5,
            this.height
        );
    }

    // 检查点是否在障碍物内
    containsPoint(x, y) {
        return x >= this.x &&
               x <= this.x + this.width &&
               y >= this.y &&
               y <= this.y + this.height;
    }

    // 获取障碍物中心点
    getCenter() {
        return {
            x: this.x + this.width / 2,
            y: this.y + this.height / 2
        };
    }

    // 获取障碍物边界
    getBounds() {
        return {
            left: this.x,
            right: this.x + this.width,
            top: this.y,
            bottom: this.y + this.height
        };
    }
}