'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  DollarSign,
  TrendingUp,
  Receipt,
  Download,
  ArrowUpRight,
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { MetricCard } from '@/components/ui/MetricCard';
import { MetricCardSkeleton, ChartSkeleton } from '@/components/ui/Skeleton';
import { DateRangePicker } from '@/components/ui/DateRangePicker';
import { Button } from '@/components/ui/Button';
import { ErrorState } from '@/components/ui/States';
import { RevenueBreakdownChart, GrowthRateChart, ChartCard } from '@/components/charts/Charts';
import { formatCurrency } from '@/lib/utils';

interface RevenueResponse {
  timeSeries: Array<{
    date: string;
    total: number;
    subscription: number;
    oneTime: number;
    expansion: number;
    transactions: number;
    growth: number;
  }>;
  summary: {
    totalRevenue: number;
    avgMonthlyRevenue: number;
    totalTransactions: number;
    sourceBreakdown: {
      subscription: number;
      oneTime: number;
      expansion: number;
    };
  };
}

export default function RevenuePage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [data, setData] = useState<RevenueResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');

  useEffect(() => {
    if (!authLoading && !user) router.replace('/login');
  }, [user, authLoading, router]);

  useEffect(() => {
    if (!user) return;
    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);
        const params = new URLSearchParams();
        if (from) params.set('from', from);
        if (to) params.set('to', to);
        const res = await fetch(`/api/revenue?${params}`);
        if (!res.ok) throw new Error('Failed to load revenue data');
        const json = await res.json();
        setData(json.data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unknown error');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [user, from, to]);

  const handleExport = async () => {
    const params = new URLSearchParams({ type: 'revenue' });
    if (from) params.set('from', from);
    if (to) params.set('to', to);
    const res = await fetch(`/api/export?${params}`);
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'revenue-export.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  if (authLoading || !user) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <DashboardLayout title="Revenue Analytics">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <DateRangePicker from={from} to={to} onChange={(f, t) => { setFrom(f); setTo(t); }} />
        <Button variant="secondary" size="sm" onClick={handleExport}>
          <Download className="w-4 h-4 mr-2" />
          Download Report
        </Button>
      </div>

      {error ? (
        <ErrorState message={error} onRetry={() => { setFrom(from); setTo(to); }} />
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            {loading ? (
              Array.from({ length: 4 }).map((_, i) => <MetricCardSkeleton key={i} />)
            ) : data ? (
              <>
                <MetricCard
                  title="Total Revenue"
                  value={formatCurrency(data.summary.totalRevenue)}
                  icon={DollarSign}
                  iconColor="text-emerald-600 dark:text-emerald-400"
                  iconBg="bg-emerald-50 dark:bg-emerald-900/30"
                  delay={0}
                />
                <MetricCard
                  title="Avg Monthly Revenue"
                  value={formatCurrency(data.summary.avgMonthlyRevenue)}
                  icon={TrendingUp}
                  iconColor="text-blue-600 dark:text-blue-400"
                  iconBg="bg-blue-50 dark:bg-blue-900/30"
                  delay={0.05}
                />
                <MetricCard
                  title="Total Transactions"
                  value={data.summary.totalTransactions.toLocaleString()}
                  icon={Receipt}
                  iconColor="text-violet-600 dark:text-violet-400"
                  iconBg="bg-violet-50 dark:bg-violet-900/30"
                  delay={0.1}
                />
                <MetricCard
                  title="Latest Growth"
                  value={`${data.timeSeries.length > 0 ? data.timeSeries[data.timeSeries.length - 1].growth.toFixed(1) : 0}%`}
                  icon={ArrowUpRight}
                  iconColor="text-amber-600 dark:text-amber-400"
                  iconBg="bg-amber-50 dark:bg-amber-900/30"
                  delay={0.15}
                />
              </>
            ) : null}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
            {loading ? (
              Array.from({ length: 2 }).map((_, i) => <ChartSkeleton key={i} />)
            ) : data ? (
              <>
                <RevenueBreakdownChart data={data.timeSeries} />
                <GrowthRateChart data={data.timeSeries} />
              </>
            ) : null}
          </div>

          {/* Revenue table */}
          {!loading && data && (
            <ChartCard title="Monthly Breakdown" subtitle="Detailed revenue by month" delay={0.5}>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-gray-200 dark:border-gray-700">
                      <th className="text-left py-3 px-4 font-medium text-gray-500 dark:text-gray-400">Month</th>
                      <th className="text-right py-3 px-4 font-medium text-gray-500 dark:text-gray-400">Total</th>
                      <th className="text-right py-3 px-4 font-medium text-gray-500 dark:text-gray-400">Subscription</th>
                      <th className="text-right py-3 px-4 font-medium text-gray-500 dark:text-gray-400">Expansion</th>
                      <th className="text-right py-3 px-4 font-medium text-gray-500 dark:text-gray-400">One-time</th>
                      <th className="text-right py-3 px-4 font-medium text-gray-500 dark:text-gray-400">Growth</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.timeSeries.map((row) => (
                      <tr
                        key={row.date}
                        className="border-b border-gray-100 dark:border-gray-700/50 hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors"
                      >
                        <td className="py-3 px-4 font-medium text-gray-900 dark:text-white">{row.date}</td>
                        <td className="text-right py-3 px-4 text-gray-700 dark:text-gray-300">{formatCurrency(row.total)}</td>
                        <td className="text-right py-3 px-4 text-gray-500 dark:text-gray-400">{formatCurrency(row.subscription)}</td>
                        <td className="text-right py-3 px-4 text-gray-500 dark:text-gray-400">{formatCurrency(row.expansion)}</td>
                        <td className="text-right py-3 px-4 text-gray-500 dark:text-gray-400">{formatCurrency(row.oneTime)}</td>
                        <td className={`text-right py-3 px-4 font-medium ${row.growth >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'}`}>
                          {row.growth >= 0 ? '+' : ''}{row.growth.toFixed(1)}%
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </ChartCard>
          )}
        </>
      )}
    </DashboardLayout>
  );
}
