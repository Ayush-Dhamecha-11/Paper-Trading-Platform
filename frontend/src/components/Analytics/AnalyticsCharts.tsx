import { useMemo } from "react";
import {
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Filler,
  Legend,
  LinearScale,
  LineElement,
  PointElement,
  Tooltip,
  type ChartData,
  type ChartOptions,
} from "chart.js";
import { Bar, Line, Scatter } from "react-chartjs-2";
import {
  AllocationDoughnutChart,
  DISTINCT_CHART_PALETTE,
  ensureDistinctColors,
  isGreyOrNeutralColor,
} from "../../utils/chartUtils";
import type {
  AllocationPoint,
  MonthlyReturn,
  StockRiskPoint,
  TimeSeriesPoint,
  TradingMetric,
} from "../../data/analyticsData";
import "./AnalyticsCharts.css";

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, Tooltip, Legend, Filler);

export const CHART_PALETTE = DISTINCT_CHART_PALETTE;
export { ensureDistinctColors };

const chartText = "#9fb3c8";
const chartGrid = "rgba(148, 163, 184, 0.18)";

function sharedChartOptions(
  title?: string,
  xAxisTitle?: string,
  yAxisTitle?: string
): ChartOptions<"line" | "bar" | "scatter"> {
  return {
    responsive: true,
    maintainAspectRatio: false,
    interaction: {
      mode: "nearest",
      intersect: false,
    },
    plugins: {
      legend: {
        display: true,
        labels: {
          color: chartText,
          boxWidth: 10,
          usePointStyle: true,
          padding: 16,
        },
      },
      tooltip: {
        enabled: true,
        backgroundColor: "rgba(7, 20, 38, 0.96)",
        titleColor: "#b7faff",
        bodyColor: "#f7fbff",
        borderColor: "rgba(126, 243, 255, 0.5)",
        borderWidth: 1,
        padding: 10,
        displayColors: true,
      },
      title: {
        display: Boolean(title),
        text: title,
        color: chartText,
      },
    },
    scales: {
      x: {
        title: {
          display: Boolean(xAxisTitle),
          text: xAxisTitle,
          color: chartText,
          font: { size: 11, weight: 600 },
          padding: { top: 6, bottom: 2 },
        },
        grid: { display: false },
        ticks: { color: chartText },
        border: { display: false },
      },
      y: {
        grace: "8%",
        title: {
          display: Boolean(yAxisTitle),
          text: yAxisTitle,
          color: chartText,
          font: { size: 11, weight: 600 },
          padding: { top: 2, bottom: 6 },
        },
        grid: { color: chartGrid },
        ticks: { color: chartText },
        border: { display: false },
      },
    },
  };
}

export function AnalyticsMetricCards({ metrics }: Readonly<{ metrics: TradingMetric[] }>) {
  return (
    <section className="analytics-metric-grid">
      {metrics.map((metric) => (
        <article key={metric.label} className={`analytics-metric-card ${metric.tone ?? "neutral"}`}>
          <span>{metric.label}</span>
          <strong>{metric.value}</strong>
        </article>
      ))}
    </section>
  );
}

export function AnalyticsChartCard({
  title,
  eyebrow,
  children,
  actions,
  wide = false,
  bodyStyle,
  bodyClassName = "",
}: Readonly<{
  title: string;
  eyebrow: string;
  children: React.ReactNode;
  actions?: React.ReactNode;
  wide?: boolean;
  bodyStyle?: React.CSSProperties;
  bodyClassName?: string;
}>) {
  return (
    <article className={`analytics-chart-card ${wide ? "wide" : ""}`}>
      <div className="analytics-chart-header">
        <div>
          <p>{eyebrow}</p>
          <h2>{title}</h2>
        </div>
        {actions}
      </div>
      <div className={`analytics-chart-body ${bodyClassName}`} style={bodyStyle}>
        {children}
      </div>
    </article>
  );
}

export function BenchmarkComparisonChart({ points }: Readonly<{ points: TimeSeriesPoint[] }>) {
  const data: ChartData<"line"> = {
    labels: points.map((point) => point.label),
    datasets: [
      {
        label: "Portfolio",
        data: points.map((point) => point.portfolio),
        borderColor: "#20d89b",
        backgroundColor: "rgba(32, 216, 155, 0.14)",
        borderWidth: 3,
        pointRadius: 4,
        pointHoverRadius: 7,
        fill: true,
        tension: 0.35,
      },
      {
        label: "NIFTY 50",
        data: points.map((point) => point.benchmark ?? 0),
        borderColor: "#5996eb",
        backgroundColor: "rgba(89, 150, 235, 0.1)",
        borderWidth: 3,
        pointRadius: 4,
        pointHoverRadius: 7,
        fill: false,
        tension: 0.35,
      },
    ],
  };

  return (
    <Line
      data={data}
      options={{
        ...(sharedChartOptions(
          "Normalized to 100",
          "Timeline / Trading Date",
          "Rebased Performance Index (Base = 100)"
        ) as ChartOptions<"line">),
        plugins: {
          ...(sharedChartOptions().plugins),
          tooltip: {
            ...(sharedChartOptions().plugins?.tooltip),
            callbacks: {
              label: (context) => ` ${context.dataset.label}: ${Number(context.parsed.y).toFixed(2)}`,
            },
          },
        },
        scales: {
          x: {
            title: {
              display: true,
              text: "Timeline / Trading Date",
              color: chartText,
              font: { size: 11, weight: 600 },
              padding: { top: 6, bottom: 2 },
            },
            grid: { display: false },
            ticks: { color: chartText },
            border: { display: false },
          },
          y: {
            grace: "8%",
            title: {
              display: true,
              text: "Rebased Performance Index (Base = 100)",
              color: chartText,
              font: { size: 11, weight: 600 },
              padding: { top: 2, bottom: 6 },
            },
            grid: { color: chartGrid },
            ticks: {
              color: chartText,
              callback: (v) => `${Number(v).toFixed(0)}`,
            },
            border: { display: false },
          },
        },
      }}
    />
  );
}

export function PortfolioPnlChart({
  points,
  xAxisTitle = "Timeline / Trading Date",
  yAxisTitle = "Portfolio Value Index (Base = 100)",
  y1AxisTitle = "Cumulative P&L (₹)",
  dataset1Label = "Portfolio value index",
  dataset2Label = "P&L",
}: Readonly<{
  points: TimeSeriesPoint[];
  xAxisTitle?: string;
  yAxisTitle?: string;
  y1AxisTitle?: string;
  dataset1Label?: string;
  dataset2Label?: string;
}>) {
  const data: ChartData<"line"> = {
    labels: points.map((point) => point.label),
    datasets: [
      {
        label: dataset1Label,
        data: points.map((point) => point.portfolio),
        borderColor: "#24c6dc",
        backgroundColor: "rgba(36, 198, 220, 0.12)",
        borderWidth: 3,
        pointHoverRadius: 7,
        yAxisID: "y",
        fill: true,
        tension: 0.34,
      },
      {
        label: dataset2Label,
        data: points.map((point) => point.pnl ?? 0),
        borderColor: "#f5b942",
        backgroundColor: "rgba(245, 185, 66, 0.12)",
        borderWidth: 2,
        pointHoverRadius: 7,
        yAxisID: "y1",
        fill: false,
        tension: 0.34,
      },
    ],
  };

  return (
    <Line
      data={data}
      options={{
        ...(sharedChartOptions() as ChartOptions<"line">),
        plugins: {
          ...(sharedChartOptions().plugins),
          tooltip: {
            ...(sharedChartOptions().plugins?.tooltip),
            callbacks: {
              label: (context) => {
                const val = context.parsed.y ?? 0;
                if (context.datasetIndex === 0) {
                  return ` ${context.dataset.label}: ${Number(val).toFixed(2)}`;
                }
                return ` ${context.dataset.label}: ₹${Number(val).toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;
              },
            },
          },
        },
        scales: {
          y: {
            grace: "8%",
            title: {
              display: true,
              text: yAxisTitle,
              color: "#24c6dc",
              font: { size: 11, weight: 600 },
              padding: { top: 2, bottom: 6 },
            },
            grid: { color: chartGrid },
            ticks: {
              color: chartText,
              callback: (v) => `${Number(v).toFixed(0)}`,
            },
            border: { display: false },
          },
          y1: {
            position: "right",
            grace: "8%",
            title: {
              display: true,
              text: y1AxisTitle,
              color: "#f5b942",
              font: { size: 11, weight: 600 },
              padding: { top: 2, bottom: 6 },
            },
            grid: { drawOnChartArea: false },
            ticks: {
              color: chartText,
              callback: (v) => `₹${Number(v).toLocaleString("en-IN", { maximumFractionDigits: 0 })}`,
            },
            border: { display: false },
          },
          x: {
            title: {
              display: true,
              text: xAxisTitle,
              color: chartText,
              font: { size: 11, weight: 600 },
              padding: { top: 6, bottom: 2 },
            },
            grid: { display: false },
            ticks: { color: chartText },
            border: { display: false },
          },
        },
      }}
    />
  );
}

export function CumulativeAlphaChart({
  points,
  xAxisTitle = "Timeline / Trading Date",
  yAxisTitle = "Cumulative Alpha (% Outperformance vs NIFTY 50)",
}: Readonly<{
  points: TimeSeriesPoint[];
  xAxisTitle?: string;
  yAxisTitle?: string;
}>) {
  const data: ChartData<"line"> = {
    labels: points.map((point) => point.label),
    datasets: [
      {
        label: "Cumulative Alpha",
        data: points.map((point) => point.alpha ?? 0),
        borderColor: "#20d89b",
        backgroundColor: "rgba(32, 216, 155, 0.14)",
        borderWidth: 3,
        pointRadius: 4,
        pointHoverRadius: 7,
        fill: true,
        tension: 0.35,
      },
    ],
  };

  return (
    <Line
      data={data}
      options={{
        ...(sharedChartOptions() as ChartOptions<"line">),
        plugins: {
          ...(sharedChartOptions().plugins),
          legend: {
            display: false,
          },
          tooltip: {
            ...(sharedChartOptions().plugins?.tooltip),
            callbacks: {
              label: (context) => {
                const val = context.parsed.y ?? 0;
                return ` Cumulative Alpha: ${val >= 0 ? "+" : ""}${Number(val).toFixed(2)}%`;
              },
            },
          },
        },
        scales: {
          x: {
            title: {
              display: true,
              text: xAxisTitle,
              color: chartText,
              font: { size: 11, weight: 600 },
              padding: { top: 6, bottom: 2 },
            },
            grid: { display: false },
            ticks: { color: chartText },
            border: { display: false },
          },
          y: {
            grace: "8%",
            title: {
              display: true,
              text: yAxisTitle,
              color: "#20d89b",
              font: { size: 11, weight: 600 },
              padding: { top: 2, bottom: 6 },
            },
            grid: { color: chartGrid },
            ticks: {
              color: chartText,
              callback: (v) => `${Number(v) >= 0 ? "+" : ""}${Number(v).toFixed(1)}%`,
            },
            border: { display: false },
          },
        },
      }}
    />
  );
}

export function AllocationChart({ points }: Readonly<{ points: AllocationPoint[] }>) {
  const coloredPoints = useMemo(() => ensureDistinctColors(points), [points]);

  return (
    <AllocationDoughnutChart
      sectors={coloredPoints.map((point) => ({
        name: point.label,
        value: Number(Number(point.value).toFixed(2)),
        color: point.color,
      }))}
    />
  );
}

export function HorizontalBarChart({
  points,
  valueSuffix = "%",
  showTotal = false,
  xAxisTitle = "Value",
  yAxisTitle = "Asset / Symbol",
}: Readonly<{
  points: AllocationPoint[];
  valueSuffix?: string;
  showTotal?: boolean;
  xAxisTitle?: string;
  yAxisTitle?: string;
}>) {
  const coloredPoints = useMemo(() => ensureDistinctColors(points), [points]);
  const rawTotal = coloredPoints.reduce(
    (sum, point) => sum + (typeof point.value === "number" ? point.value : 0),
    0
  );
  const roundedInt = Math.round(rawTotal);
  const total =
    roundedInt === 100 && Math.abs(rawTotal - 100) < 0.5
      ? 100
      : Number(rawTotal.toFixed(2));

  const data: ChartData<"bar"> = {
    labels: coloredPoints.map((point) => point.label),
    datasets: [
      {
        label: showTotal ? `Total ${total.toLocaleString("en-IN")}${valueSuffix}` : "Value",
        data: coloredPoints.map((point) => Number(Number(point.value).toFixed(2))),
        backgroundColor: coloredPoints.map((point) => point.color),
        borderRadius: 6,
        barThickness: coloredPoints.length <= 5 ? 26 : coloredPoints.length <= 10 ? 22 : 18,
        maxBarThickness: 30,
        minBarLength: 6,
      },
    ],
  };

  return (
    <Bar
      data={data}
      options={{
        ...(sharedChartOptions() as ChartOptions<"bar">),
        indexAxis: "y",
        interaction: {
          mode: "index",
          axis: "y",
          intersect: false,
        },
        plugins: {
          ...(sharedChartOptions() as ChartOptions<"bar">).plugins,
          legend: { display: false },
          tooltip: {
            ...(sharedChartOptions() as ChartOptions<"bar">).plugins?.tooltip,
            callbacks: {
              label: (context) => ` ${Number(Number(context.parsed.x).toFixed(2)).toLocaleString("en-IN")}${valueSuffix}`,
            },
          },
        },
        scales: {
          x: {
            grace: "5%",
            title: {
              display: Boolean(xAxisTitle),
              text: xAxisTitle,
              color: chartText,
              font: { size: 11, weight: 600 },
              padding: { top: 6, bottom: 2 },
            },
            grid: { color: chartGrid },
            ticks: {
              color: chartText,
              callback: (v) => `${Number(v).toLocaleString("en-IN")}${valueSuffix}`,
            },
            border: { display: false },
          },
          y: {
            title: {
              display: Boolean(yAxisTitle),
              text: yAxisTitle,
              color: chartText,
              font: { size: 11, weight: 600 },
              padding: { top: 2, bottom: 6 },
            },
            grid: { display: false },
            ticks: {
              color: chartText,
              font: { size: 11, weight: 600 },
            },
            border: { display: false },
          },
        },
      }}
    />
  );
}

export function DrawdownVolatilityChart({ points }: Readonly<{ points: TimeSeriesPoint[] }>) {
  const data: ChartData<"line"> = {
    labels: points.map((point) => point.label),
    datasets: [
      {
        label: "Peak Drawdown",
        data: points.map((point) => point.drawdown ?? 0),
        borderColor: "#f56b6b",
        backgroundColor: "rgba(245, 107, 107, 0.12)",
        borderWidth: 3,
        pointHoverRadius: 7,
        yAxisID: "y",
        fill: true,
        tension: 0.35,
      },
      {
        label: "30D Volatility",
        data: points.map((point) => point.volatility ?? 0),
        borderColor: "#8b7cff",
        backgroundColor: "rgba(139, 124, 255, 0.1)",
        borderWidth: 3,
        pointHoverRadius: 7,
        yAxisID: "y1",
        fill: false,
        tension: 0.35,
      },
    ],
  };

  return (
    <Line
      data={data}
      options={{
        ...(sharedChartOptions() as ChartOptions<"line">),
        plugins: {
          ...(sharedChartOptions().plugins),
          tooltip: {
            ...(sharedChartOptions().plugins?.tooltip),
            callbacks: {
              label: (context) => {
                const val = context.parsed.y ?? 0;
                return ` ${context.dataset.label}: ${Number(val).toFixed(2)}%`;
              },
            },
          },
        },
        scales: {
          x: {
            title: {
              display: true,
              text: "Timeline / Trading Date",
              color: chartText,
              font: { size: 11, weight: 600 },
              padding: { top: 6, bottom: 2 },
            },
            grid: { display: false },
            ticks: { color: chartText },
            border: { display: false },
          },
          y: {
            grace: "8%",
            title: {
              display: true,
              text: "Peak Drawdown (%)",
              color: "#f56b6b",
              font: { size: 11, weight: 600 },
              padding: { top: 2, bottom: 6 },
            },
            grid: { color: chartGrid },
            ticks: {
              color: chartText,
              callback: (v) => `${Number(v).toFixed(1)}%`,
            },
            border: { display: false },
          },
          y1: {
            position: "right",
            grace: "8%",
            title: {
              display: true,
              text: "Annualized 30D Volatility (%)",
              color: "#8b7cff",
              font: { size: 11, weight: 600 },
              padding: { top: 2, bottom: 6 },
            },
            grid: { drawOnChartArea: false },
            ticks: {
              color: chartText,
              callback: (v) => `${Number(v).toFixed(1)}%`,
            },
            border: { display: false },
          },
        },
      }}
    />
  );
}

export function RiskReturnScatter({ points }: Readonly<{ points: StockRiskPoint[] }>) {
  const data: ChartData<"scatter"> = {
    datasets: [
      {
        label: "Stocks",
        data: points.map((point) => ({ x: point.volatilityPct, y: point.returnPct })),
        pointBackgroundColor: "#24c6dc",
        pointBorderColor: "#f7fbff",
        pointRadius: 6,
        pointHoverRadius: 9,
      },
    ],
  };

  return (
    <Scatter
      data={data}
      options={{
        ...(sharedChartOptions() as ChartOptions<"scatter">),
        plugins: {
          ...(sharedChartOptions() as ChartOptions<"scatter">).plugins,
          legend: { display: false },
          tooltip: {
            ...(sharedChartOptions() as ChartOptions<"scatter">).plugins?.tooltip,
            callbacks: {
              label: (context) => {
                const stock = points[context.dataIndex];
                return ` ${stock.ticker}: return ${stock.returnPct >= 0 ? "+" : ""}${stock.returnPct}%, volatility ${stock.volatilityPct}%`;
              },
            },
          },
        },
        scales: {
          x: {
            grace: "8%",
            title: {
              display: true,
              text: "Annualized Volatility (%) [Risk]",
              color: chartText,
              font: { size: 11, weight: 600 },
              padding: { top: 6, bottom: 2 },
            },
            grid: { color: chartGrid },
            ticks: {
              color: chartText,
              callback: (v) => `${Number(v).toFixed(0)}%`,
            },
            border: { display: false },
          },
          y: {
            grace: "8%",
            title: {
              display: true,
              text: "Annualized Return (%) [Reward]",
              color: chartText,
              font: { size: 11, weight: 600 },
              padding: { top: 2, bottom: 6 },
            },
            grid: { color: chartGrid },
            ticks: {
              color: chartText,
              callback: (v) => `${Number(v) >= 0 ? "+" : ""}${Number(v).toFixed(0)}%`,
            },
            border: { display: false },
          },
        },
      }}
    />
  );
}

export function TradePnlChart({ tradePnl }: Readonly<{ tradePnl: number[] }>) {
  let runningTotal = 0;
  const cumulative = tradePnl.map((value) => {
    runningTotal += value;
    return runningTotal;
  });

  const data: ChartData<"line"> = {
    labels: tradePnl.map((_, index) => `T${index + 1}`),
    datasets: [
      {
        label: "Cumulative P&L",
        data: cumulative,
        borderColor: "#20d89b",
        backgroundColor: "rgba(32, 216, 155, 0.12)",
        borderWidth: 3,
        pointHoverRadius: 7,
        fill: true,
        tension: 0.28,
      },
    ],
  };

  return (
    <Line
      data={data}
      options={{
        ...(sharedChartOptions(
          undefined,
          "Trade Sequence (Completed Order #)",
          "Cumulative Realized P&L (₹)"
        ) as ChartOptions<"line">),
        plugins: {
          ...(sharedChartOptions().plugins),
          legend: { display: false },
          tooltip: {
            ...(sharedChartOptions().plugins?.tooltip),
            callbacks: {
              label: (context) => ` Cumulative Realized P&L: ₹${Number(context.parsed.y).toLocaleString("en-IN")}`,
            },
          },
        },
        scales: {
          ...(sharedChartOptions(
            undefined,
            "Trade Sequence (Completed Order #)",
            "Cumulative Realized P&L (₹)"
          ).scales),
          y: {
            grace: "8%",
            title: {
              display: true,
              text: "Cumulative Realized P&L (₹)",
              color: "#20d89b",
              font: { size: 11, weight: 600 },
              padding: { top: 2, bottom: 6 },
            },
            grid: { color: chartGrid },
            ticks: {
              color: chartText,
              callback: (v) => `₹${Number(v).toLocaleString("en-IN")}`,
            },
            border: { display: false },
          },
        },
      }}
    />
  );
}

export function MonthlyReturnsHeatmap({ months }: Readonly<{ months: MonthlyReturn[] }>) {
  return (
    <div className="monthly-heatmap">
      {months.map((month) => (
        <div
          key={month.month}
          className={`heatmap-cell ${month.value >= 0 ? "gain" : "loss"}`}
          style={{ "--heat": Math.min(Math.abs(month.value) / 5, 1) } as React.CSSProperties}
        >
          <span>{month.month}</span>
          <strong>{month.value > 0 ? "+" : ""}{month.value.toFixed(1)}%</strong>
        </div>
      ))}
    </div>
  );
}
