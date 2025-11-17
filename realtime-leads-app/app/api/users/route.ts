// app/api/users/route.ts

import { NextRequest, NextResponse } from 'next/server';
import { putUser, getAllUsers } from '@/lib/dynamodb';
import { hashPassword } from '@/lib/auth';

export async function POST(request: NextRequest) {
  const payload = await request.json();

  // Hash the password from payload
  const password_hash = await hashPassword(payload.password);

  // Save user with hashed password to DynamoDB
  await putUser({ ...payload, password_hash });

  return NextResponse.json({ message: 'User created successfully' }, { status: 201 });
}

export async function GET() {
  // Retrieve users from DynamoDB (implement paging/filtering as needed)
  const users = await getAllUsers();

  // Return list, filtering out sensitive info as needed
  return NextResponse.json({ users });
}
