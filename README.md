# 坦克大会战 🎮

一个使用 HTML5 Canvas 和 JavaScript 构建的坦克对战游戏。控制你的坦克，摧毁所有敌人，生存下来！

![游戏截图](https://via.placeholder.com/800x400/2c3e50/ffffff?text=坦克大会战+游戏截图)

## 游戏特点 ✨

- **刺激的坦克对战**：玩家 vs AI 敌人坦克
- **智能AI系统**：敌人有漫游、追逐、攻击三种状态
- **真实的物理效果**：碰撞检测、子弹轨迹、爆炸效果
- **精美的视觉效果**：坦克纹理、障碍物细节、动态UI
- **响应式设计**：适配不同屏幕尺寸
- **完整的游戏系统**：得分、生命值、关卡进度

## 如何开始 🚀

### 在线游玩
直接访问 [GitHub Pages 链接] 即可开始游戏。

### 本地运行
1. 克隆仓库：
   ```bash
   git clone https://github.com/[你的用户名]/tank-battle-game.git
   ```

2. 打开项目目录：
   ```bash
   cd tank-battle-game
   ```

3. 直接打开 `index.html` 文件，或使用本地服务器：
   ```bash
   # 使用 Python 简单服务器
   python -m http.server 8000
   
   # 或使用 Node.js 的 http-server
   npx http-server
   ```

4. 在浏览器中访问 `http://localhost:8000`

## 游戏控制 🎮

| 按键 | 功能 |
|------|------|
| **↑ / W** | 向前移动 |
| **↓ / S** | 向后移动 |
| **← / A** | 向左旋转 |
| **→ / D** | 向右旋转 |
| **空格** | 发射炮弹 |
| **P** | 暂停/继续游戏 |

## 游戏规则 📖

1. **目标**：摧毁所有敌方坦克，生存到最后一关
2. **得分**：每摧毁一个敌人得 100 分
3. **生命值**：初始 3 点生命，被击中一次损失 1 点
4. **关卡**：每关敌人数量增加，难度提升
5. **奖励**：通关后恢复 1 点生命值

## 技术架构 🛠️

### 核心技术
- **HTML5 Canvas**：游戏渲染引擎
- **纯 JavaScript (ES6)**：游戏逻辑和AI
- **CSS3**：响应式UI和动画

### 游戏架构
```
game.js          # 主游戏逻辑和循环
tank.js          # 玩家坦克类
enemy.js         # 敌方坦克AI类
bullet.js        # 子弹系统和物理
obstacle.js      # 障碍物和环境
index.html       # 游戏界面
style.css        # 样式和布局
```

### AI系统
- **状态机**：漫游 → 追逐 → 攻击
- **路径寻找**：避开障碍物和边界
- **智能射击**：根据距离和角度调整射击概率

## 开发指南 💻

### 项目结构
```
tank-battle-game/
├── index.html          # 主HTML文件
├── style.css           # 样式文件
├── game.js             # 主游戏逻辑
├── tank.js             # 坦克基类
├── enemy.js            # 敌方坦克AI
├── bullet.js           # 子弹系统
├── obstacle.js         # 障碍物系统
└── README.md           # 项目说明
```

### 扩展功能
想要为游戏添加新功能？这里有一些想法：

1. **新武器系统**：
   ```javascript
   // 在 Tank 类中添加新武器类型
   class Weapon {
       constructor(type, damage, speed, cooldown) {
           this.type = type; // 'normal', 'rapid', 'explosive'
           this.damage = damage;
           this.speed = speed;
           this.cooldown = cooldown;
       }
   }
   ```

2. **多人游戏**：
   - 使用 WebSocket 实现实时对战
   - 添加房间系统和匹配机制

3. **关卡编辑器**：
   - 可视化拖放障碍物和敌人
   - 保存和加载关卡配置

### 调试工具
游戏内置了调试信息，按 `F12` 打开控制台查看：
- 游戏状态变化
- 碰撞检测信息
- AI决策过程

## 贡献指南 🤝

欢迎提交 Issue 和 Pull Request！

1. Fork 本仓库
2. 创建功能分支：`git checkout -b feature/新功能`
3. 提交更改：`git commit -m '添加新功能'`
4. 推送到分支：`git push origin feature/新功能`
5. 提交 Pull Request

### 开发规范
- 使用 ES6+ 语法
- 遵循 JavaScript 标准风格
- 为复杂函数添加注释
- 确保跨浏览器兼容性

## 常见问题 ❓

### Q: 游戏无法启动？
A: 检查浏览器控制台是否有错误，确保所有JS文件正确加载。

### Q: 控制不灵敏？
A: 游戏使用键盘事件，请确保没有其他应用占用按键。

### Q: 如何调整难度？
A: 可以在 `game.js` 中调整敌人数量、速度和射击概率。

### Q: 支持移动设备吗？
A: 当前版本主要为桌面设计，移动端支持是未来计划。

## 许可证 📄

本项目采用 MIT 许可证 - 查看 [LICENSE](LICENSE) 文件了解详情。

## 致谢 🙏

- 游戏灵感来自经典坦克大战游戏
- 使用 [Font Awesome](https://fontawesome.com/) 图标
- 使用 [Google Fonts](https://fonts.google.com/) 字体
- 感谢所有贡献者和测试者

---

**玩的开心！如果你喜欢这个游戏，请给个星标 ⭐**

如果有任何问题或建议，请提交 Issue 或通过邮件联系。

**Happy gaming!** 🎯