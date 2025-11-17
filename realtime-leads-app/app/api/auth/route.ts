import { NextRequest, NextResponse } from 'next/server';
import { signToken } from '@/lib/auth';

export async function POST(request: NextRequest) {
  const { username, password } = await request.json();

  if (username === 'admin' && password === '123') {
    const token = signToken({
      user_id: 'surya-001',
      username: 'surya',
      role: 'admin',
    });

    return NextResponse.json({ token });
  }

  return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
}
