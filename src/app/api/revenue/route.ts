import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/auth';

export async function GET(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const from = searchParams.get('from');
    const to = searchParams.get('to');
    const groupBy = searchParams.get('groupBy') || 'month';

    const dateFilter: { gte?: Date; lte?: Date } = {};
    if (from) dateFilter.gte = new Date(from);
    if (to) dateFilter.lte = new Date(to);

    const whereClause = Object.keys(dateFilter).length > 0 ? { date: dateFilter } : {};

    const revenue = await prisma.revenue.findMany({
      where: whereClause,
      orderBy: { date: 'asc' },
    });

    // Group by month
    const grouped: Record<string, { total: number; subscription: number; oneTime: number; expansion: number; count: number }> = {};

    revenue.forEach((r) => {
      const key = groupBy === 'month'
        ? `${r.date.getFullYear()}-${String(r.date.getMonth() + 1).padStart(2, '0')}`
        : r.date.toISOString().split('T')[0];

      if (!grouped[key]) {
        grouped[key] = { total: 0, subscription: 0, oneTime: 0, expansion: 0, count: 0 };
      }
      grouped[key].total += r.amount;
      grouped[key].count += 1;

      if (r.source === 'subscription') grouped[key].subscription += r.amount;
      else if (r.source === 'one-time') grouped[key].oneTime += r.amount;
      else if (r.source === 'expansion') grouped[key].expansion += r.amount;
    });

    const timeSeries = Object.entries(grouped)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([date, data]) => ({
        date,
        total: Math.round(data.total),
        subscription: Math.round(data.subscription),
        oneTime: Math.round(data.oneTime),
        expansion: Math.round(data.expansion),
        transactions: data.count,
      }));

    // Calculate growth rates
    const withGrowth = timeSeries.map((item, idx) => ({
      ...item,
      growth: idx > 0
        ? Math.round(((item.total - timeSeries[idx - 1].total) / timeSeries[idx - 1].total) * 1000) / 10
        : 0,
    }));

    const totalRevenue = revenue.reduce((sum, r) => sum + r.amount, 0);
    const avgMonthlyRevenue = timeSeries.length > 0 ? totalRevenue / timeSeries.length : 0;

    // Source breakdown
    const sourceBreakdown = {
      subscription: Math.round(revenue.filter((r) => r.source === 'subscription').reduce((s, r) => s + r.amount, 0)),
      oneTime: Math.round(revenue.filter((r) => r.source === 'one-time').reduce((s, r) => s + r.amount, 0)),
      expansion: Math.round(revenue.filter((r) => r.source === 'expansion').reduce((s, r) => s + r.amount, 0)),
    };

    return NextResponse.json({
      success: true,
      data: {
        timeSeries: withGrowth,
        summary: {
          totalRevenue: Math.round(totalRevenue),
          avgMonthlyRevenue: Math.round(avgMonthlyRevenue),
          totalTransactions: revenue.length,
          sourceBreakdown,
        },
      },
    });
  } catch (error) {
    console.error('Revenue error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
