import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/auth';
import { generateCSV } from '@/lib/utils';

export async function GET(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const type = searchParams.get('type') || 'revenue';
    const from = searchParams.get('from');
    const to = searchParams.get('to');

    const dateFilter: { gte?: Date; lte?: Date } = {};
    if (from) dateFilter.gte = new Date(from);
    if (to) dateFilter.lte = new Date(to);

    const whereClause = Object.keys(dateFilter).length > 0 ? { date: dateFilter } : {};

    let csv: string;
    let filename: string;

    if (type === 'revenue') {
      const data = await prisma.revenue.findMany({
        where: whereClause,
        orderBy: { date: 'asc' },
      });

      csv = generateCSV(
        ['Date', 'Amount', 'Source', 'Plan'],
        data.map((r) => [
          r.date.toISOString().split('T')[0],
          r.amount,
          r.source,
          r.plan || '',
        ])
      );
      filename = 'revenue-export.csv';
    } else {
      const data = await prisma.metric.findMany({
        where: whereClause,
        orderBy: { date: 'asc' },
      });

      csv = generateCSV(
        ['Date', 'Active Users', 'New Users', 'Churned Users', 'Churn Rate', 'Conversion Rate', 'MRR', 'ARR'],
        data.map((m) => [
          m.date.toISOString().split('T')[0],
          m.activeUsers,
          m.newUsers,
          m.churnedUsers,
          m.churnRate,
          m.conversionRate,
          m.mrr,
          m.arr,
        ])
      );
      filename = 'metrics-export.csv';
    }

    return new NextResponse(csv, {
      headers: {
        'Content-Type': 'text/csv',
        'Content-Disposition': `attachment; filename="${filename}"`,
      },
    });
  } catch (error) {
    console.error('Export error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
