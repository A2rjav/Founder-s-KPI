'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import {
  DollarSign,
  Users,
  TrendingUp,
  TrendingDown,
  BarChart3,
  Download,
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { MetricCard } from '@/components/ui/MetricCard';
import { MetricCardSkeleton, ChartSkeleton } from '@/components/ui/Skeleton';
import { DateRangePicker } from '@/components/ui/DateRangePicker';
import { Button } from '@/components/ui/Button';
import { ErrorState } from '@/components/ui/States';
import {
  RevenueChart,
  UserGrowthChart,
  ChurnChart,
  ConversionFunnel,
} from '@/components/charts/Charts';
import { formatCurrency, formatNumber, formatPercent } from '@/lib/utils';
import type { DashboardMetrics } from '@/types';

interface MetricsResponse {
  summary: DashboardMetrics;
  timeSeries: Array<{
    date: string;
    activeUsers: number;
    newUsers: number;
    churnedUsers: number;
    churnRate: number;
    conversionRate: number;
    mrr: number;
    arr: number;
    paidUsers: number;
    trialUsers: number;
  }>;
}

export default function DashboardPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [data, setData] = useState<MetricsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');

  useEffect(() => {
    if (!authLoading && !user) {
      router.replace('/login');
    }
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
        const res = await fetch(`/api/metrics?${params}`);
        if (!res.ok) throw new Error('Failed to load metrics');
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
    const params = new URLSearchParams({ type: 'metrics' });
    if (from) params.set('from', from);
    if (to) params.set('to', to);
    const res = await fetch(`/api/export?${params}`);
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'metrics-export.csv';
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

  // Build funnel data from latest metrics
  const latestMetric = data?.timeSeries?.[data.timeSeries.length - 1];
  const funnelData = latestMetric
    ? [
        { stage: 'Visitors', value: latestMetric.activeUsers * 5, fill: '#3B82F6' },
        { stage: 'Signups', value: latestMetric.activeUsers, fill: '#8B5CF6' },
        { stage: 'Trial Users', value: latestMetric.trialUsers, fill: '#F59E0B' },
        { stage: 'Paid Users', value: latestMetric.paidUsers, fill: '#10B981' },
      ]
    : [];

  return (
    <DashboardLayout title="Dashboard">
      {/* Filters */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <DateRangePicker from={from} to={to} onChange={(f, t) => { setFrom(f); setTo(t); }} />
        <Button variant="secondary" size="sm" onClick={handleExport}>
          <Download className="w-4 h-4 mr-2" />
          Export CSV
        </Button>
      </div>

      {error ? (
        <ErrorState message={error} onRetry={() => { setFrom(from); setTo(to); }} />
      ) : (
        <>
          {/* Metric cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
            {loading ? (
              Array.from({ length: 5 }).map((_, i) => <MetricCardSkeleton key={i} />)
            ) : data ? (
              <>
                <MetricCard
                  title="Total Revenue"
                  value={formatCurrency(data.summary.totalRevenue)}
                  change={data.summary.revenueGrowth}
                  icon={DollarSign}
                  iconColor="text-emerald-600 dark:text-emerald-400"
                  iconBg="bg-emerald-50 dark:bg-emerald-900/30"
                  delay={0}
                />
                <MetricCard
                  title="MRR"
                  value={formatCurrency(data.summary.mrr)}
                  change={data.summary.revenueGrowth}
                  icon={TrendingUp}
                  iconColor="text-blue-600 dark:text-blue-400"
                  iconBg="bg-blue-50 dark:bg-blue-900/30"
                  delay={0.05}
                />
                <MetricCard
                  title="Active Users"
                  value={formatNumber(data.summary.activeUsers)}
                  change={data.summary.userGrowth}
                  icon={Users}
                  iconColor="text-violet-600 dark:text-violet-400"
                  iconBg="bg-violet-50 dark:bg-violet-900/30"
                  delay={0.1}
                />
                <MetricCard
                  title="Churn Rate"
                  value={formatPercent(data.summary.churnRate)}
                  change={-data.summary.churnRate}
                  icon={TrendingDown}
                  iconColor="text-red-600 dark:text-red-400"
                  iconBg="bg-red-50 dark:bg-red-900/30"
                  delay={0.15}
                />
                <MetricCard
                  title="Conversion"
                  value={formatPercent(data.summary.conversionRate)}
                  change={data.summary.conversionRate}
                  icon={BarChart3}
                  iconColor="text-amber-600 dark:text-amber-400"
                  iconBg="bg-amber-50 dark:bg-amber-900/30"
                  delay={0.2}
                />
              </>
            ) : null}
          </div>

          {/* Charts grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {loading ? (
              Array.from({ length: 4 }).map((_, i) => <ChartSkeleton key={i} />)
            ) : data ? (
              <>
                <RevenueChart data={data.timeSeries} />
                <UserGrowthChart data={data.timeSeries} />
                <ChurnChart data={data.timeSeries} />
                <ConversionFunnel data={funnelData} />
              </>
            ) : null}
          </div>
        </>
      )}
    </DashboardLayout>
  );
}
