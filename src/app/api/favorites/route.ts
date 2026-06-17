import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

// GET - Fetch all favorites
export async function GET() {
  try {
    const favorites = await db.favorite.findMany({
      orderBy: { createdAt: 'desc' }
    });
    
    return NextResponse.json({
      success: true,
      data: favorites
    });
  } catch (error) {
    console.error('Favorites fetch error:', error);
    return NextResponse.json({
      success: false,
      error: 'Failed to fetch favorites',
      data: []
    }, { status: 500 });
  }
}

// POST - Add a favorite
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { symbol, name } = body;
    
    if (!symbol) {
      return NextResponse.json({
        success: false,
        error: 'Symbol is required'
      }, { status: 400 });
    }
    
    // Check if already exists
    const existing = await db.favorite.findFirst({
      where: { symbol }
    });
    
    if (existing) {
      return NextResponse.json({
        success: true,
        data: existing,
        message: 'Already in favorites'
      });
    }
    
    const favorite = await db.favorite.create({
      data: {
        symbol,
        name: name || symbol
      }
    });
    
    return NextResponse.json({
      success: true,
      data: favorite
    });
  } catch (error) {
    console.error('Favorite add error:', error);
    return NextResponse.json({
      success: false,
      error: 'Failed to add favorite'
    }, { status: 500 });
  }
}

// DELETE - Remove a favorite
export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const symbol = searchParams.get('symbol');
    
    if (!symbol) {
      return NextResponse.json({
        success: false,
        error: 'Symbol is required'
      }, { status: 400 });
    }
    
    await db.favorite.deleteMany({
      where: { symbol }
    });
    
    return NextResponse.json({
      success: true,
      message: 'Favorite removed'
    });
  } catch (error) {
    console.error('Favorite delete error:', error);
    return NextResponse.json({
      success: false,
      error: 'Failed to remove favorite'
    }, { status: 500 });
  }
}
