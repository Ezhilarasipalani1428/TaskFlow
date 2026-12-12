import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useTheme } from '../../context/ThemeContext';
import { weekdayLabel } from '../../utils/date';

function ChartTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-ink-200 bg-white px-2.5 py-1.5 text-[12px] shadow-soft dark:border-white/10 dark:bg-ink-900">
      <p className="font-medium text-ink-800 dark:text-ink-100">{label}</p>
      <p className="text-ink-500 dark:text-ink-400">
        {payload[0].value} {payload[0].value === 1 ? 'task' : 'tasks'} completed
      </p>
    </div>
  );
}

export default function ProductivityChart({ data = [] }) {
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  const chartData = data.map((day) => ({
    day: weekdayLabel(day.date),
    completed: day.completed,
    date: day.date,
  }));
  const total = chartData.reduce((sum, day) => sum + day.completed, 0);

  return (
    <div className="card p-5">
      <div className="mb-5 flex items-start justify-between">
        <div>
          <h2 className="text-[14px] font-semibold text-ink-900 dark:text-white">Productivity</h2>
          <p className="mt-0.5 text-[12px] text-ink-400">Tasks completed in the last 7 days</p>
        </div>
        <div className="text-right">
          <p className="text-[20px] font-semibold leading-none tracking-[-0.02em] text-ink-900 tabular-nums dark:text-white">
            {total}
          </p>
          <p className="text-[11px] text-ink-400">this week</p>
        </div>
      </div>

      <div className="h-[190px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData} margin={{ top: 4, right: 4, left: -22, bottom: 0 }}>
            <defs>
              <linearGradient id="taskflow-area" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#6f5bf6" stopOpacity={isDark ? 0.35 : 0.22} />
                <stop offset="100%" stopColor="#6f5bf6" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid
              strokeDasharray="3 3"
              vertical={false}
              stroke={isDark ? 'rgba(255,255,255,0.08)' : '#e9e9ee'}
            />
            <XAxis
              dataKey="day"
              tickLine={false}
              axisLine={false}
              tick={{ fontSize: 11, fill: isDark ? '#8e91a0' : '#8e91a0' }}
              dy={6}
            />
            <YAxis
              allowDecimals={false}
              tickLine={false}
              axisLine={false}
              width={40}
              tick={{ fontSize: 11, fill: '#8e91a0' }}
            />
            <Tooltip content={<ChartTooltip />} cursor={{ stroke: '#b0a8ff', strokeWidth: 1 }} />
            <Area
              type="monotone"
              dataKey="completed"
              stroke="#6f5bf6"
              strokeWidth={2}
              fill="url(#taskflow-area)"
              animationDuration={600}
              dot={{ r: 2.5, strokeWidth: 0, fill: '#6f5bf6' }}
              activeDot={{ r: 4, strokeWidth: 2, stroke: '#fff' }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
