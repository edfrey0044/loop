# 电子集成 · Electronics Integration

> "The best technology is invisible. You shouldn't know it's there—only that it works."
> — Steve Jobs

## 设计哲学

Loop 的电子系统不是"一台电脑"——它是**一个器官**。像心脏不需要你知道它在跳动，Loop 的电子系统不需要你知道它在运行。唯一的证据是玻璃面板上的光——圆圈在呼吸，系统在存在。

核心约束：
1. **静音**：零风扇，零机械噪音
2. **低温**：外表面 < 35°C（手掌可舒适接触）
3. **低功耗**：≤ 15W TDP（铝合金被动散热足够）
4. **无可见接口**：仅一根 USB-C 线缆（供电+数据）

---

## 1. 显示屏选型

### 选定：BOE 10.1" LTPS OLED（定制低功耗版）

#### 候选对比

| 参数 | BOE 10.1" LTPS OLED | Samsung 10.5" AMOLED | AUO 10.1" LTPS OLED |
|------|---------------------|---------------------|---------------------|
| 分辨率 | 1920×1200 (WUXGA) | 2560×1600 (WQXGA) | 1920×1200 (WUXGA) |
| 背板 | LTPS | LTPO | LTPS |
| 刷新率 | 60Hz（可降至 1Hz） | 1-120Hz 可变 | 60Hz |
| 功耗（全白） | 2.0W | 2.5W | 2.2W |
| 功耗（暗屏） | 0.3W | 0.2W | 0.4W |
| 接口 | MIPI DSI / eDP | MIPI DSI | eDP |
| 触控 | 可选 in-cell | 可选 in-cell | 可选 in-cell |
| 工作温度 | -20~70°C | -20~60°C | -30~80°C |
| 价格（原型） | $50-65 | $70-90 | $55-70 |
| 供货 | 中等 | 紧张（优先供 Samsung） | 良好 |

#### 选择 BOE 的理由

1. **功耗最优**：LTPS + 1Hz 低刷新模式，暗屏 0.3W——Loop 大部分时间显示深色主圆圈，OLED 黑像素零功耗
2. **价格合理**：$50-65，比 Samsung 低 30%
3. **供货稳定**：BOE 非手机客户优先级高
4. **接口灵活**：MIPI DSI 和 eDP 双选项

#### 为什么不选更高分辨率

1920×1200 足够——Loop 不是内容消费设备。主圆圈+文字+微妙动画，2K 分辨率没有感知差异，但功耗增加 25%。

#### 为什么不需要触控

Loop 的交互哲学是"没有点击，只有存在"。触控是**有意操作**，而 Loop 需要的是**无意识感知**——存在感交互（2.2.1）通过鼠标/注视实现，暂停（2.2.3）通过长按底座触摸区域实现。

> 如果用户开始"点击"屏幕，设计就失败了。

---

## 2. 逻辑板设计

### SoC 选型

| 需求 | 约束 |
|------|------|
| 渲染能力 | Canvas 2D + CSS 动画，无需 GPU 加速 |
| CPU | 双核 ≥ 1.5GHz（Web 渲染足够） |
| 内存 | ≥ 2GB（运行 Chromium/WebGL） |
| 存储 | ≥ 8GB eMMC（系统+数据） |
| 功耗 | ≤ 5W |
| 接口 | USB-C (PD + 数据), MIPI DSI 或 eDP, WiFi/BLE |

### 推荐方案：Raspberry Pi CM5 (Compute Module 5)

```
SoC:        Broadcom BCM2712
CPU:        4× Cortex-A76 @ 2.4GHz
GPU:        VideoCore VII
RAM:        4GB LPDDR4X
存储:       32GB eMMC
接口:       2× USB 3.0, 2× MIPI DSI, PCIe 2.0
WiFi/BLE:   WiFi 6 + BLE 5.0
功耗:       3-6W（典型负载 4W）
价格:       $30-45（批量）
```

**为什么选 CM5 而不是更嵌入式方案**：
- Web 渲染需要完整的浏览器栈
- 4 核 Cortex-A76 余量充足，未来功能扩展不需要换板
- MIPI DSI 直连 BOE OLED，无需转接
- 32GB eMMC 够用（Loop 不是存储密集型设备）
- 社区支持强，驱动成熟

### 备选方案

| 方案 | 优势 | 劣势 | 适用场景 |
|------|------|------|---------|
| **Qualcomm QCS6490** | 低功耗(3W), AI加速 | 需定制主板, NDA | 量产优化 |
| **NXP i.MX8M Plus** | 工业级, 长供货 | 性能弱, 价格高 | 工业版 Loop |
| **Allwinner T113-S3** | 极低功耗(1W), 极便宜 | 性能不足 | 简化版 |

### 逻辑板布局

```
  ┌──────────────────────────────────────┐
  │  USB-C    CM5 Module   MIPI DSI     │
  │  (左侧)    (中央)       (上侧)       │
  │                                      │
  │  WiFi/BLE   LED Driver   eMMC      │
  │  (右侧)     (右下)       (下方)      │
  │                                      │
  │  [触摸区传感器]                        │
  │  (底板中央，长按触发暂停)              │
  └──────────────────────────────────────┘

尺寸: 85mm × 55mm（信用卡大小）
层数: 4 层 PCB
```

---

## 3. 供电设计

### USB-C PD 供电

```
输入:     USB-C PD, 5V/3A 或 9V/2A (15W)
输出分配:
  显示屏:    3.3V @ 600mA = 2.0W
  CM5:      5V @ 800mA = 4.0W
  LED 驱动:  5V @ 100mA = 0.5W
  WiFi/BLE: 3.3V @ 150mA = 0.5W
  其他:     3.3V @ 300mA = 1.0W
  余量:     ~7.0W ← PD 9V/2A 提供充足余量
```

### 电源管理

```
PMIC:      Dialog DA9063（低静态电流）
待机功耗:  < 0.5W（显示屏 1Hz, CPU 深睡眠）
唤醒:      USB-C 连接事件 / BLE 远程唤醒 / 触摸传感器
```

---

## 4. 连接方案

### 内部连接

```
CM5 ←→ OLED 显示屏:     MIPI DSI (4-lane, 2.5Gbps/lane)
CM5 ←→ LED 驱动:        I²C (地址 0x3C)
CM5 ←→ 触摸传感器:      I²C (地址 0x44, CAP1188 电容触摸)
CM5 ←→ WiFi/BLE:        SDIO (WiFi) + UART (BLE)
CM5 ←→ eMMC:            内置 (CM5 模块内)
CM5 ←→ USB-C:           USB 3.0 (数据) + PD (供电)
```

### 外部连接

```
唯一外部接口: USB-C (底部线缆出口)

  Pin  分配
  ──────────
  A1-A4  GND / VBUS (PD 供电)
  B1-B4  GND / VBUS (PD 供电)
  A5     CC1 (PD 协商)
  B5     CC2 (PD 协商)
  A6-A7  D+ / D- (USB 2.0 数据)
  A10-A11  RX1+ / RX1- (USB 3.0 SuperSpeed)
  B10-B11  TX1+ / TX1- (USB 3.0 SuperSpeed)

功能:
  1. PD 供电 (5V/3A 或 9V/2A)
  2. USB 数据 (配置/调试/OTA 更新)
  3. DisplayPort Alt Mode (可选，外部显示调试用)
```

---

## 5. 触摸传感器（暂停触发）

底座触摸区域用于长按触发暂停（2.2.3 冥想暂停功能）。

```
传感器:    Microchip CAP1188（8 通道电容触摸）
位置:      底座前缘中央，铝合金表面下
感应面积:  30mm × 20mm 椭圆区域
灵敏度:    可穿透 3mm 铝合金（需调整阈值）
触发:      长按 > 1.5 秒（与 2.2.3 设计一致）
防误触:    需 2 个相邻通道同时触发
接口:      I²C
功耗:      < 1mW
```

---

## 6. 软件栈

```
┌─────────────────────────────┐
│   Loop Web Application       │  ← HTML/CSS/Canvas (主圆圈+反思+存在感)
├─────────────────────────────┤
│   Chromium Kiosk Mode        │  ← 无边框全屏浏览器
├─────────────────────────────┤
│   WebSocket Bridge           │  ← 前端 ↔ Node.js 后端
├─────────────────────────────┤
│   Node.js Runtime            │  ← NarrativeLoop + SelfModel + Reverie
├─────────────────────────────┤
│   Raspbian Lite (Linux 6.x) │  ← 最小化 OS
├─────────────────────────────┤
│   Raspberry Pi CM5           │  ← 硬件
└─────────────────────────────┘
```

启动流程：
1. 上电 → Linux 启动 (3s)
2. Node.js 后端启动 → WebSocket 就绪 (2s)
3. Chromium kiosk 模式启动 → 加载 Loop 应用 (2s)
4. 主圆圈出现 → 存在感系统初始化 (1s)

总计：约 8 秒从上电到可用。

---

*文档版本: 1.0.0*
*创建日期: 2026-07-01*
*所属任务: 2.3.3 电子集成*
