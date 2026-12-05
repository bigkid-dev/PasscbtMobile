// app/api/affiliate/transactions/route.ts
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const period = searchParams.get('period') || 'month';
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');
    
    const affiliateId = 'affiliate-id-from-session';
    
    // Calculate date range based on period
    const now = new Date();
    let startDate = new Date();
    
    switch(period) {
      case 'week':
        startDate.setDate(now.getDate() - 7);
        break;
      case 'month':
        startDate.setMonth(now.getMonth() - 1);
        break;
      case 'year':
        startDate.setFullYear(now.getFullYear() - 1);
        break;
      default:
        startDate = new Date(0); // Beginning of time
    }

    const transactions = await prisma.transaction.findMany({
      where: {
        transactionId: affiliateId,
        createdAt: { gte: startDate }
      },
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * limit,
      take: limit
    });

    const total = await prisma.transaction.count({
      where: {
        transactionId: affiliateId,
        createdAt: { gte: startDate }
      }
    });

    return NextResponse.json({
      transactions: transactions.map(t => ({
        id: t.id,
        date: t.createdAt,
        amount: t.amount,
        type: t.type,
        customer: t.customerName || 'Anonymous',
        product: t.productName || 'N/A'
      })),
      pagination: {
        total,
        page,
        limit,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}