'use client';

import { motion } from 'framer-motion';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Area,
  AreaChart,
  BarChart,
  Bar,
  Legend,
} from 'recharts';
import { formatShortDate } from '@/lib/utils';

interface ChartCardProps {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  delay?: number;
}

export function ChartCard({ title, subtitle, children, delay = 0 }: ChartCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay }}
      className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6"
    >
      <div className="mb-6">
        <h3 className="text-base font-semibold text-gray-900 dark:text-white">{title}</h3>
        {subtitle && (
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">{subtitle}</p>
        )}
      </div>
      {children}
    </motion.div>
  );
}

const customTooltipStyle = {
  backgroundColor: 'rgba(17, 24, 39, 0.95)',
  border: 'none',
  borderRadius: '8px',
  padding: '12px 16px',
  boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
};

const customLabelStyle = {
  color: '#9CA3AF',
  fontSize: '12px',
  marginBottom: '4px',
};

interface RevenueChartProps {
  data: Array<{ date: string; mrr: number }>;
}

export function RevenueChart({ data }: RevenueChartProps) {
  const formatted = data.map((d) => ({
    ...d,
    label: formatShortDate(d.date),
  }));

  return (
    <ChartCard title="Revenue Over Time" subtitle="Monthly Recurring Revenue trend" delay={0.2}>
      <ResponsiveContainer width="100%" height={300}>
        <AreaChart data={formatted}>
          <defs>
            <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#3B82F6" stopOpacity={0.2} />
              <stop offset="100%" stopColor="#3B82F6" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" opacity={0.3} />
          <XAxis
            dataKey="label"
            tick={{ fontSize: 12, fill: '#9CA3AF' }}
            tickLine={false}
            axisLine={false}
          />
          <YAxis
            tick={{ fontSize: 12, fill: '#9CA3AF' }}
            tickLine={false}
            axisLine={false}
            tickFormatter={(val) => `$${(val / 1000).toFixed(0)}k`}
          />
          <Tooltip
            contentStyle={customTooltipStyle}
            labelStyle={customLabelStyle}
            itemStyle={{ color: '#fff', fontSize: '13px' }}
            formatter={(value) => [`$${Number(value).toLocaleString()}`, 'MRR']}
          />
          <Area
            type="monotone"
            dataKey="mrr"
            stroke="#3B82F6"
            strokeWidth={2.5}
            fill="url(#revenueGradient)"
            dot={false}
            activeDot={{ r: 5, strokeWidth: 2, stroke: '#fff' }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}

interface UserGrowthChartProps {
  data: Array<{ date: string; activeUsers: number; newUsers: number }>;
}

export function UserGrowthChart({ data }: UserGrowthChartProps) {
  const formatted = data.map((d) => ({
    ...d,
    label: formatShortDate(d.date),
  }));

  return (
    <ChartCard title="User Growth" subtitle="Active and new user trends" delay={0.3}>
      <ResponsiveContainer width="100%" height={300}>
        <AreaChart data={formatted}>
          <defs>
            <linearGradient id="usersGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#8B5CF6" stopOpacity={0.2} />
              <stop offset="100%" stopColor="#8B5CF6" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="newUsersGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#10B981" stopOpacity={0.15} />
              <stop offset="100%" stopColor="#10B981" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" opacity={0.3} />
          <XAxis dataKey="label" tick={{ fontSize: 12, fill: '#9CA3AF' }} tickLine={false} axisLine={false} />
          <YAxis tick={{ fontSize: 12, fill: '#9CA3AF' }} tickLine={false} axisLine={false} />
          <Tooltip
            contentStyle={customTooltipStyle}
            labelStyle={customLabelStyle}
            itemStyle={{ color: '#fff', fontSize: '13px' }}
          />
          <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: '12px', paddingTop: '12px' }} />
          <Area type="monotone" dataKey="activeUsers" name="Active Users" stroke="#8B5CF6" strokeWidth={2} fill="url(#usersGradient)" dot={false} />
          <Area type="monotone" dataKey="newUsers" name="New Users" stroke="#10B981" strokeWidth={2} fill="url(#newUsersGradient)" dot={false} />
        </AreaChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}

interface ChurnChartProps {
  data: Array<{ date: string; churnRate: number }>;
}

export function ChurnChart({ data }: ChurnChartProps) {
  const formatted = data.map((d) => ({
    ...d,
    label: formatShortDate(d.date),
  }));

  return (
    <ChartCard title="Churn Trend" subtitle="Monthly churn rate percentage" delay={0.4}>
      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={formatted}>
          <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" opacity={0.3} />
          <XAxis dataKey="label" tick={{ fontSize: 12, fill: '#9CA3AF' }} tickLine={false} axisLine={false} />
          <YAxis tick={{ fontSize: 12, fill: '#9CA3AF' }} tickLine={false} axisLine={false} tickFormatter={(val) => `${val}%`} />
          <Tooltip
            contentStyle={customTooltipStyle}
            labelStyle={customLabelStyle}
            itemStyle={{ color: '#fff', fontSize: '13px' }}
            formatter={(value) => [`${Number(value).toFixed(2)}%`, 'Churn Rate']}
          />
          <Line type="monotone" dataKey="churnRate" stroke="#EF4444" strokeWidth={2.5} dot={false} activeDot={{ r: 5, strokeWidth: 2, stroke: '#fff' }} />
        </LineChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}

interface FunnelChartProps {
  data: Array<{ stage: string; value: number; fill: string }>;
}

export function ConversionFunnel({ data }: FunnelChartProps) {
  return (
    <ChartCard title="Conversion Funnel" subtitle="User journey stages" delay={0.5}>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={data} layout="vertical" barCategoryGap="20%">
          <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" opacity={0.3} horizontal={false} />
          <XAxis type="number" tick={{ fontSize: 12, fill: '#9CA3AF' }} tickLine={false} axisLine={false} />
          <YAxis
            dataKey="stage"
            type="category"
            tick={{ fontSize: 12, fill: '#9CA3AF' }}
            tickLine={false}
            axisLine={false}
            width={100}
          />
          <Tooltip
            contentStyle={customTooltipStyle}
            labelStyle={customLabelStyle}
            itemStyle={{ color: '#fff', fontSize: '13px' }}
            formatter={(value) => [Number(value).toLocaleString(), 'Users']}
          />
          <Bar dataKey="value" radius={[0, 6, 6, 0]} barSize={32}>
            {data.map((entry, index) => (
              <rect key={index} fill={entry.fill} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}

interface RevenueBreakdownChartProps {
  data: Array<{ date: string; subscription: number; oneTime: number; expansion: number }>;
}

export function RevenueBreakdownChart({ data }: RevenueBreakdownChartProps) {
  const formatted = data.map((d) => ({
    ...d,
    label: formatShortDate(d.date + '-01'),
  }));

  return (
    <ChartCard title="Revenue Breakdown" subtitle="By revenue source" delay={0.3}>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={formatted}>
          <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" opacity={0.3} />
          <XAxis dataKey="label" tick={{ fontSize: 12, fill: '#9CA3AF' }} tickLine={false} axisLine={false} />
          <YAxis tick={{ fontSize: 12, fill: '#9CA3AF' }} tickLine={false} axisLine={false} tickFormatter={(val) => `$${(val / 1000).toFixed(0)}k`} />
          <Tooltip
            contentStyle={customTooltipStyle}
            labelStyle={customLabelStyle}
            itemStyle={{ color: '#fff', fontSize: '13px' }}
            formatter={(value) => [`$${Number(value).toLocaleString()}`, '']}
          />
          <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: '12px', paddingTop: '12px' }} />
          <Bar dataKey="subscription" name="Subscription" fill="#3B82F6" radius={[4, 4, 0, 0]} stackId="revenue" />
          <Bar dataKey="expansion" name="Expansion" fill="#8B5CF6" radius={[0, 0, 0, 0]} stackId="revenue" />
          <Bar dataKey="oneTime" name="One-time" fill="#10B981" radius={[4, 4, 0, 0]} stackId="revenue" />
        </BarChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}

interface GrowthRateChartProps {
  data: Array<{ date: string; growth: number; total: number }>;
}

export function GrowthRateChart({ data }: GrowthRateChartProps) {
  const formatted = data.map((d) => ({
    ...d,
    label: formatShortDate(d.date + '-01'),
  }));

  return (
    <ChartCard title="Revenue Growth Rate" subtitle="Month-over-month growth %" delay={0.4}>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={formatted}>
          <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" opacity={0.3} />
          <XAxis dataKey="label" tick={{ fontSize: 12, fill: '#9CA3AF' }} tickLine={false} axisLine={false} />
          <YAxis tick={{ fontSize: 12, fill: '#9CA3AF' }} tickLine={false} axisLine={false} tickFormatter={(val) => `${val}%`} />
          <Tooltip
            contentStyle={customTooltipStyle}
            labelStyle={customLabelStyle}
            itemStyle={{ color: '#fff', fontSize: '13px' }}
            formatter={(value) => [`${Number(value).toFixed(1)}%`, 'Growth']}
          />
          <Bar
            dataKey="growth"
            fill="#3B82F6"
            radius={[4, 4, 0, 0]}
            barSize={24}
          />
        </BarChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}
