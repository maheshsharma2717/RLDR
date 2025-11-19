// app/api/users/route.ts

import { NextRequest, NextResponse } from 'next/server';
import { putUser, getAllUsers } from '@/lib/dynamodb';
import { hashPassword } from '@/lib/auth';
import { randomUUID } from "crypto";

export async function POST(request: NextRequest) {
  const payload = await request.json();

  const userid = randomUUID();
  const password_hash = await hashPassword(payload.password);
    payload.userId = userid;

  await putUser({ ...payload, password_hash });

  return NextResponse.json({ message: "User created successfully", userid }, { status: 201 });
}

export async function GET() {
  // Retrieve users from DynamoDB (implement paging/filtering as needed)
  const users = await getAllUsers();

  // Return list, filtering out sensitive info as needed
  return NextResponse.json({ users });
}
