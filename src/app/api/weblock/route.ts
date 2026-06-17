import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

// Password configuration
const PASSWORDS = {
  'KANTA': { type: 'admin', expiresInMinutes: null }, // Never expires
  'CLIENTMS': { type: 'client', expiresInMinutes: 43200 }, // 1 month (30 days)
  'D971': { type: 'demo', expiresInMinutes: 7200 }, // Demo - 5 days (7200 minutes)
};

export async function POST(request: Request) {
  try {
    const { password, demoExpired } = await request.json();
    
    if (!password) {
      return NextResponse.json({ success: false, error: 'Password required' }, { status: 400 });
    }
    
    const upperPassword = password.toUpperCase();
    const config = PASSWORDS[upperPassword as keyof typeof PASSWORDS];
    
    if (!config) {
      return NextResponse.json({ success: false, error: 'Invalid password' }, { status: 401 });
    }

    // Check if demo has expired and user is trying to use demo again
    if (demoExpired && upperPassword === 'D971') {
      return NextResponse.json({ 
        success: false, 
        error: 'Demo expired! Please contact admin for full access.',
        demoBlocked: true 
      }, { status: 403 });
    }
    
    // Calculate expiry
    let expiresAt: Date | null = null;
    if (config.expiresInMinutes) {
      expiresAt = new Date();
      expiresAt.setMinutes(expiresAt.getMinutes() + config.expiresInMinutes);
    }
    
    // Create session
    const session = await db.weblockSession.create({
      data: {
        passwordType: config.type,
        expiresAt,
        isActive: true,
      }
    });
    
    return NextResponse.json({
      success: true,
      session: {
        id: session.id,
        type: config.type,
        expiresAt: expiresAt?.toISOString() || 'never',
      }
    });
  } catch (error) {
    console.error('Weblock error:', error);
    return NextResponse.json({ success: false, error: 'Server error' }, { status: 500 });
  }
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const sessionId = searchParams.get('sessionId');
    
    if (!sessionId) {
      return NextResponse.json({ success: false, valid: false, error: 'No session' });
    }
    
    const session = await db.weblockSession.findFirst({
      where: {
        id: sessionId,
        isActive: true,
      }
    });
    
    if (!session) {
      return NextResponse.json({ success: false, valid: false, error: 'Invalid session' });
    }
    
    // Check expiry
    if (session.expiresAt && new Date() > session.expiresAt) {
      await db.weblockSession.update({
        where: { id: sessionId },
        data: { isActive: false }
      });
      return NextResponse.json({ success: false, valid: false, error: 'Session expired' });
    }
    
    return NextResponse.json({
      success: true,
      valid: true,
      session: {
        id: session.id,
        type: session.passwordType,
        expiresAt: session.expiresAt?.toISOString() || 'never',
      }
    });
  } catch (error) {
    console.error('Session check error:', error);
    return NextResponse.json({ success: false, valid: false, error: 'Server error' });
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const sessionId = searchParams.get('sessionId');
    
    if (sessionId) {
      await db.weblockSession.update({
        where: { id: sessionId },
        data: { isActive: false }
      });
    }
    
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ success: true });
  }
}
