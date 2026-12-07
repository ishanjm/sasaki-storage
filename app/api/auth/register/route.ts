import { NextResponse } from 'next/server';
import { initDatabase } from '@/config/database';
import { User } from '@/models';
import { createUser } from '@/services/userService';

export async function POST(request: Request) {
  try {
    await initDatabase();
    const { firstname, lastname, email, password, phoneNumber, address } = await request.json();

    if (!firstname || !lastname || !email || !password) {
      return NextResponse.json(
        { error: 'First name, last name, email, and password are required' },
        { status: 400 }
      );
    }

    // First registered user becomes admin, subsequent users get 'user' role
    const userCount = await User.count();
    const role = userCount === 0 ? 'admin' : 'user';

    const user = await createUser({
      firstname,
      lastname,
      email,
      password,
      phoneNumber,
      address,
      role,
      status: 'active',
    });

    return NextResponse.json({ user, message: 'Registration successful' }, { status: 201 });
  } catch (error: any) {
    const status = error.message?.includes('already exists') ? 409 : 500;
    return NextResponse.json({ error: error.message || 'Registration failed' }, { status });
  }
}
