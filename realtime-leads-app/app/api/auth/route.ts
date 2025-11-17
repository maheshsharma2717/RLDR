import { NextRequest, NextResponse } from 'next/server';
import { getUserByUsername } from '@/lib/dynamodb';
import { verifyPassword, signToken } from '@/lib/auth';

export async function POST(request: NextRequest) {
  // Extract username and password from request body
  const { username, password } = await request.json();

  // Fetch user from database by username
  const user = await getUserByUsername(username);

  // If user not found, return 401 Unauthorized
  if (!user) {
    return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
  }

  // Verify password hash
  const isValid = await verifyPassword(password, user.password_hash);
  if (!isValid) {
    return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
  }

  // Generate JWT token (you define signToken to create a signed JWT)
  const token = signToken({
    user_id: user.user_id,
    username: user.username,
    role: user.role,
  });

  // Return token in response
  return NextResponse.json({ token });
}
