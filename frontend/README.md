# Paper Trading Platform - Frontend & Visualization Guide

Welcome to the **Paper Trading Platform Frontend**. This document provides an exhaustive, production-grade guide to all visual analytical interfaces, charts, interactive controls, and performance metrics across the platform.

---

## Table of Contents
1. [Architecture & Design System](#1-architecture--design-system)
2. [Global Chart Configuration & Responsive Strategy](#2-global-chart-configuration--responsive-strategy)
3. [Exhaustive Chart Reference Directory](#3-exhaustive-chart-reference-directory)
   - [3.1 Portfolio & Dashboard Profit Line Chart](#31-portfolio--dashboard-profit-line-chart)
   - [3.2 Asset & Sector Allocation Doughnut Chart](#32-asset--sector-allocation-doughnut-chart)
   - [3.3 Benchmark Comparison Chart (Portfolio vs NIFTY 50)](#33-benchmark-comparison-chart-portfolio-vs-nifty-50)
   - [3.4 Stock Allocation Bar Chart](#34-stock-allocation-bar-chart)
   - [3.5 Unrealized P&L by Stock Bar Chart](#35-unrealized-pl-by-stock-bar-chart)
   - [3.6 Drawdown & 30-Day Rolling Volatility Dual-Axis Chart](#36-drawdown--30-day-rolling-volatility-dual-axis-chart)
   - [3.7 Risk vs Return Scatter Plot](#37-risk-vs-return-scatter-plot)
   - [3.8 Daily Return Distribution Histogram](#38-daily-return-distribution-histogram)
   - [3.9 Cumulative P&L by Trade Sequence](#39-cumulative-pl-by-trade-sequence)
   - [3.10 Monthly Returns Heatmap Matrix](#310-monthly-returns-heatmap-matrix)
   - [3.11 Cumulative Alpha Outperformance Chart](#311-cumulative-alpha-outperformance-chart)
   - [3.12 Quantitative Strategy Simulation Equity & Slippage Curve](#312-quantitative-strategy-simulation-equity--slippage-curve)
4. [Responsive Design & User-Friendliness Guidelines](#4-responsive-design--user-friendliness-guidelines)
5. [Development & Build Commands](#5-development--build-commands)

---

## 1. Architecture & Design System

The frontend is built using:
- **Framework**: React 19 with TypeScript
- **Bundler**: Vite
- **Chart Engine**: Chart.js 4 registered with `react-chartjs-2`
- **Component Palette**: Custom dark cyber-trading theme with high-contrast accessibility:
  - Background panels: `#071426` to `#0d1e38`
  - Neon Cyan (Primary metric / Portfolio): `#24c6dc` / `#7ef3ff`
  - Mint Emerald (Profit / Alpha / Cumulative gains): `#20d89b`
  - Electric Amber (P&L / Warnings / Slippage): `#f5b942` / `#f59e0b`
  - Crimson Coral (Drawdown / Losses): `#f56b6b`
  - Iris Violet (Volatility / Benchmark / Ideal Equity): `#8b7cff` / `#5996eb` / `#a855f7`
  - Neutral / Text / Grid: `#9fb3c8` (text), `rgba(148, 163, 184, 0.18)` (gridlines)

---

## 2. Global Chart Configuration & Responsive Strategy

All 2-axis charts adhere to the following responsive design rules:
1. **Explicit Axis Labels**: Every chart specifies what the X-axis and Y-axis represent, including financial units (₹, %, days, count).
2. **Non-Colliding Dual Scales**: Multi-metric charts (such as Drawdown vs Volatility or Portfolio Index vs P&L) map metrics to distinct `y` (left) and `y1` (right) axes with dedicated colors matching their dataset lines.
3. **Adaptive Canvas Sizing**: Canvases use CSS fluid heights via `clamp(16rem, 24vw, 22rem)` (standard) and `clamp(18rem, 28vw, 27rem)` (wide grid spanning).
4. **Intelligent Tick Skipping**: `autoSkip: true` and `maxRotation: 0` ensure date strings never overlap or crowd the screen on mobile devices.
5. **Interactive Tooltips**: Tooltips use customized dark cards (`rgba(7, 20, 38, 0.96)`) displaying formatted Indian Rupee (`en-IN`) values, exact percentages, and clear stock symbols.

---

## 3. Exhaustive Chart Reference Directory

### 3.1 Portfolio & Dashboard Profit Line Chart
- **Location**: `src/pages/dashboard.tsx` & `src/utils/chartUtils.tsx` (`ProfitLineChart`)
- **Chart Type**: 2D Smooth Spline Area Chart (`<Line />`)
- **Axes**:
  - **X-Axis**: `Timeline / Date` — Discrete time increments or historical trading dates across selected periods (`30D`, `6M`, `1Y`).
  - **Y-Axis**: `Portfolio Value / Profit (₹)` — Realized and unrealized monetary gains in Indian Rupees (₹).
- **What It Represents**:
  Tracks net capital appreciation and cumulative profit trajectory from paper trading activities.
- **Dataset Details**:
  - **Portfolio Curve** (`#27c7dc` with `rgba(39, 199, 220, 0.18)` gradient fill): Demonstrates daily equity progress.
- **Tooltip**: Displays exact rupee profit formatted as `₹xx,xxx.xx`.

---

### 3.2 Asset & Sector Allocation Doughnut Chart
- **Location**: `src/pages/dashboard.tsx`, `src/pages/portfolio.tsx`, `src/pages/analytics.tsx` (`AllocationDoughnutChart`)
- **Chart Type**: Radial Doughnut (`<Doughnut />`) with a 58% cutout
- **Dimensions**:
  - **Segments**: Categorical breakdown by Industry Sector (e.g., Banking, IT, Auto, Energy, FMCG).
  - **Magnitude**: Percentage share (%) of total invested capital.
- **What It Represents**:
  Visualizes portfolio diversification and sector concentration risk to ensure compliance with risk limits (e.g., no single sector dominating >35% of total capital).
- **Interactive Features**: Center hole displays hovered or selected sector name, absolute rupee investment, and exact percentage allocation.

---

### 3.3 Benchmark Comparison Chart (Portfolio vs NIFTY 50)
- **Location**: `src/pages/portfolio.tsx` & `src/pages/analytics.tsx` (`BenchmarkComparisonChart`)
- **Chart Type**: Normalized Multi-Series Line Chart (`<Line />`)
- **Axes**:
  - **X-Axis**: `Timeline / Trading Date` — Chronological trading days over selected time horizon (`30D`, `6M`, `1Y`, `ALL`).
  - **Y-Axis**: `Rebased Performance Index (Base = 100)` — Normalized index value where day 0 equals 100.0.
- **Mathematical Formula**:
  $$\text{Index}_t = 100 \times \left(1 + \frac{\text{Price}_t - \text{Price}_0}{\text{Price}_0}\right)$$
- **What It Represents**:
  Allows direct comparison between user portfolio performance and the Indian benchmark index (**NIFTY 50**), irrespective of starting capital size.
  - **Portfolio Line** (`#20d89b` Emerald): Values above 100 indicate capital growth; values above NIFTY 50 indicate benchmark outperformance.
  - **NIFTY 50 Line** (`#5996eb` Blue): The broader market benchmark trajectory.

---

### 3.4 Stock Allocation Bar Chart
- **Location**: `src/pages/analytics.tsx` (`HorizontalBarChart`)
- **Chart Type**: Horizontal Bar Chart (`<Bar />`, `indexAxis: 'y'`)
- **Axes**:
  - **X-Axis (Horizontal)**: `Allocation Weight (%)` — Percentage weight of total equity invested in the stock.
  - **Y-Axis (Vertical)**: `Stock Symbol` — NSE ticker identifier (e.g., `RELIANCE`, `TCS`, `HDFCBANK`).
- **Interactive & Ergonomic Enhancements**:
  - **Thick Solid Bars**: Configured with `barThickness: 18-26px` and dynamic container height (`44px` per asset row) so bars are never squished or too flat to hover.
  - **Row-Locked Hover Interaction**: Configured with `interaction: { mode: 'index', axis: 'y', intersect: false }` locking focus to that exact vertical row for accurate tooltips without jitter or jumping to adjacent bars.
- **What It Represents**:
  Highlights single-stock exposure and concentration risk. Includes a header badge showing total portfolio allocation (e.g., `Total 100%`) using standard financial rounding.

---

### 3.5 Unrealized P&L by Stock Bar Chart
- **Location**: `src/pages/analytics.tsx` (`HorizontalBarChart`)
- **Chart Type**: Bi-directional Horizontal Bar Chart (`<Bar />`, `indexAxis: 'y'`)
- **Axes**:
  - **X-Axis (Horizontal)**: `Unrealized Profit / Loss (₹)` — Net profit (positive/green) or loss (negative/red) in Rupees.
  - **Y-Axis (Vertical)**: `Stock Symbol` — NSE ticker.
- **Interactive & Ergonomic Enhancements**:
  - **Thick Solid Bars**: Sized dynamically with `44px` per asset row and Y-axis row locking to prevent mis-hovering.
- **What It Represents**:
  Attribution analysis showing which individual stock positions are generating alpha versus which holdings are dragging down portfolio returns.

---

### 3.6 Drawdown & 30-Day Rolling Volatility Dual-Axis Chart
- **Location**: `src/pages/analytics.tsx` (`DrawdownVolatilityChart`)
- **Chart Type**: Dual-Axis Synchronized Risk Line Chart (`<Line />`)
- **Axes**:
  - **X-Axis**: `Timeline / Trading Date` — Chronological trading timeline.
  - **Left Y-Axis (`y`)**: `Peak Drawdown (%)` (Coral `#f56b6b`) — Negative percentage decline from the portfolio's historical all-time peak.
  - **Right Y-Axis (`y1`)**: `Annualized 30D Volatility (%)` (Purple `#8b7cff`) — 30-day rolling annualized standard deviation of daily returns.
- **Mathematical Formulations**:
  $$\text{Drawdown}_t = \frac{\text{Equity}_t - \max_{0 \le \tau \le t}(\text{Equity}_\tau)}{\max_{0 \le \tau \le t}(\text{Equity}_\tau)} \times 100\%$$
  $$\sigma_{\text{30D, annualized}} = \sqrt{252} \times \text{StdDev}(R_{t-29 \dots t}) \times 100\%$$
- **What It Represents**:
  Visualizes severe market downturns, recovery times, and risk regime shifts. Placing Volatility on the right axis and Drawdown on the left prevents scale crowding and gives clear insights into whether high volatility correlates with steep drawdowns.

---

### 3.7 Risk vs Return Scatter Plot
- **Location**: `src/pages/analytics.tsx` (`RiskReturnScatter`)
- **Chart Type**: 2D Risk-Reward Scatter Plot (`<Scatter />`)
- **Axes**:
  - **X-Axis**: `Annualized Volatility (%) [Risk]` — Price fluctuations and standard deviation of each stock.
  - **Y-Axis**: `Annualized Return (%) [Reward]` — Expected or realized annualized return.
- **What It Represents**:
  Empirical Modern Portfolio Theory (MPT) asset mapping:
  - **Top-Left Quadrant**: Ideal high-efficiency stocks (High Return, Low Volatility).
  - **Bottom-Right Quadrant**: Suboptimal assets (Low Return, High Volatility) candidates for trimming.
- **Tooltip**: Hovering over any point displays ticker, annualized return %, and volatility %.

---

### 3.8 Daily Return Distribution Histogram
- **Location**: `src/pages/analytics.tsx` (`HorizontalBarChart`)
- **Chart Type**: Horizontal Frequency Distribution Bar Chart (`<Bar />`, `indexAxis: 'y'`)
- **Axes**:
  - **X-Axis (Horizontal)**: `Number of Trading Days (Count)` — Frequency count of days falling into each return bucket.
  - **Y-Axis (Vertical)**: `Daily Return Bracket (%)` — Return bins (e.g., `<-3%`, `-3% to -1%`, `-1% to +1%`, `+1% to +3%`, `>+3%`).
- **What It Represents**:
  Statistical skewness and kurtosis of daily returns. Symmetrical clustering around positive bins signifies a disciplined edge; fat left tails indicate tail risk.

---

### 3.9 Cumulative P&L by Trade Sequence
- **Location**: `src/pages/analytics.tsx` (`TradePnlChart`)
- **Chart Type**: Step / Spline Cumulative Gain Line Chart (`<Line />`)
- **Axes**:
  - **X-Axis**: `Trade Sequence (Completed Order #)` — Chronological sequence of closed orders (`T1`, `T2`, `T3`...).
  - **Y-Axis**: `Cumulative Realized P&L (₹)` — Running sum of closed trade profits/losses.
- **What It Represents**:
  Trader consistency and edge stability over time. A steady upward slope indicates reproducible trade profitability, while prolonged flat or downward slopes alert the trader to evaluate strategy parameters.

---

### 3.10 Monthly Returns Heatmap Matrix
- **Location**: `src/pages/analytics.tsx` (`MonthlyReturnsHeatmap`)
- **Component Type**: CSS Grid Matrix with dynamic heat intensity (`--heat: [0, 1]`)
- **Dimensions**:
  - **Columns/Rows**: Monthly calendar periods across the trading year.
  - **Values**: Monthly return percentage (`+X.X%` or `-X.X%`).
- **What It Represents**:
  Seasonal performance patterns (e.g., identifying recurring market trends or quarter-end volatility). Positive months glow in translucent emerald; negative months in subdued crimson.

---

### 3.11 Cumulative Alpha Outperformance Chart
- **Location**: `src/pages/analytics.tsx` (`CumulativeAlphaChart`)
- **Chart Type**: Single-Metric Performance Line Chart (`<Line />`)
- **Axes**:
  - **X-Axis**: `Timeline / Trading Date` — Daily trading timeline.
  - **Y-Axis (`y`)**: `Cumulative Alpha (% Outperformance vs NIFTY 50)` — Net percentage outperformance above the NIFTY 50 benchmark:
    $$\alpha_t = R_{\text{portfolio}, t} - R_{\text{NIFTY 50}, t}$$
- **What It Represents**:
  Quantifies pure manager skill and strategy excess return after isolating broader macroeconomic and beta market moves.
- **Dataset Details**:
  - **Cumulative Alpha Curve** (`#20d89b` Emerald with `rgba(32, 216, 155, 0.14)` fill): Formats tooltips cleanly as `Cumulative Alpha: +X.XX%`. Uses `8%` scale grace for breathing room without legend or title collision.

---

### 3.12 Quantitative Strategy Simulation Equity & Slippage Curve
- **Location**: `src/pages/simulation.tsx` (`Line`)
- **Chart Type**: Multi-Curve Backtest Simulation Area Chart (`<Line />`)
- **Axes**:
  - **X-Axis**: `Backtest Trading Date` — Historical trading dates within the backtest range.
  - **Y-Axis**:
    - In Equity Mode: `Portfolio Capital Value (₹)` — Realized equity in Indian Rupees.
    - In Slippage Mode: `Tracking Error Slippage (₹)` — Frictional capital loss due to real integer share execution.
- **Curves & Switchers**:
  1. **Floored Equity (Real Execution)** (`#00d2ff` Cyan): Integer-lot execution modeling real cash market constraints.
  2. **Ideal Equity (Fractional Shares)** (`#a855f7` Purple Dashed): Theoretical model predictions without lot-size friction.
  3. **Cumulative Error Loss Slippage** (`#f59e0b` Amber): Cumulative divergence between theoretical weights and executed whole shares.
- **What It Represents**:
  Provides realistic validation of quantitative machine learning models before deploying real capital, surfacing capacity and transaction drag.

---

## 4. Responsive Design & User-Friendliness Guidelines

1. **Fluid Canvas Sizing**:
   - Every chart canvas is wrapped in an `.analytics-chart-body` or `.chart-wrap` with relative positioning.
   - Canvas width and height are strictly 100% of their containers.
2. **Compact Typography**:
   - Axis titles use font size `11px`, weight `600`, with subtle padding (`top: 6px, bottom: 2px` on X-axis; `top: 2px, bottom: 6px` on Y-axis).
   - Tick labels use font size `9px` to `10px` in muted `#9fb3c8` or `#8ea2b7` to ensure clean readability on mobile screens.
3. **Touch-Screen Optimization**:
   - Chart interaction modes are set to `mode: 'nearest', intersect: false` so mobile users tapping anywhere near a data point cleanly view the exact values.
4. **Empty State Handling**:
   - Charts dynamically hide or display clear, friendly empty state banners (`You don't have any stocks in your portfolio so nothing to show`) when no trades exist, preventing blank canvases or broken axes.

---

## 5. Development & Build Commands

```bash
# Navigate to the frontend directory
cd Paper-Trading-Platform/frontend

# Install dependencies
npm install

# Start local development server with Hot Module Replacement (HMR)
npm run dev

# Run TypeScript compiler checks and build production assets
npm run build

# Preview production build locally
npm run preview
```
