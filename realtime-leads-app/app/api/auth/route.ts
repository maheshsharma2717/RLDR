import { NextRequest, NextResponse } from "next/server";
import { signToken } from "@/lib/auth";
import { getAllUsers } from "@/lib/dynamodb";
import { verifyPassword } from "@/lib/auth";

export async function POST(request: NextRequest) {
  const { username, password } = await request.json();
 
   if(username === 'admin' &&password === process.env.ADMIN_LOGIN_KEY){
    const token = signToken({
      user_id: 'ADMIN-001',
      username: 'ADMIN',
      role: 'admin',
    });

    return NextResponse.json({ token });
  }
  // find user from Dynamo (using existing helper)
  const users = await getAllUsers();
  console.log(users)
  const user = users?.find((u) => u.username === username);

  if (!user) {
    return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
  }

  const ok = await verifyPassword(password, user.password_hash);
  if (!ok) {
    return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
  }

  const token = signToken({
    user_id: user.userId || user.userid || user.userId,
    username: user.username,
    role: user.role || "user",
  });

  return NextResponse.json({ token });
}
