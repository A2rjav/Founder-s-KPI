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

    const dateFilter: { gte?: Date; lte?: Date } = {};
    if (from) dateFilter.gte = new Date(from);
    if (to) dateFilter.lte = new Date(to);

    const whereClause = Object.keys(dateFilter).length > 0 ? { date: dateFilter } : {};

    // Get metrics ordered by date
    const metrics = await prisma.metric.findMany({
      where: whereClause,
      orderBy: { date: 'asc' },
    });

    if (metrics.length === 0) {
      return NextResponse.json({
        success: true,
        data: {
          summary: {
            totalRevenue: 0,
            mrr: 0,
            activeUsers: 0,
            churnRate: 0,
            conversionRate: 0,
            revenueGrowth: 0,
            userGrowth: 0,
          },
          timeSeries: [],
        },
      });
    }

    const latest = metrics[metrics.length - 1];
    const previous = metrics.length >= 2 ? metrics[metrics.length - 2] : null;

    // Get total revenue for the period
    const revenueAgg = await prisma.revenue.aggregate({
      _sum: { amount: true },
      where: Object.keys(dateFilter).length > 0 ? { date: dateFilter } : undefined,
    });

    const totalRevenue = revenueAgg._sum.amount || 0;
    const revenueGrowth = previous
      ? ((latest.mrr - previous.mrr) / previous.mrr) * 100
      : 0;
    const userGrowth = previous
      ? ((latest.activeUsers - previous.activeUsers) / previous.activeUsers) * 100
      : 0;

    return NextResponse.json({
      success: true,
      data: {
        summary: {
          totalRevenue: Math.round(totalRevenue),
          mrr: latest.mrr,
          activeUsers: latest.activeUsers,
          churnRate: latest.churnRate,
          conversionRate: latest.conversionRate,
          revenueGrowth: Math.round(revenueGrowth * 10) / 10,
          userGrowth: Math.round(userGrowth * 10) / 10,
        },
        timeSeries: metrics.map((m) => ({
          date: m.date.toISOString(),
          activeUsers: m.activeUsers,
          newUsers: m.newUsers,
          churnedUsers: m.churnedUsers,
          churnRate: m.churnRate,
          conversionRate: m.conversionRate,
          mrr: m.mrr,
          arr: m.arr,
          paidUsers: m.paidUsers,
          trialUsers: m.trialUsers,
        })),
      },
    });
  } catch (error) {
    console.error('Metrics error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
