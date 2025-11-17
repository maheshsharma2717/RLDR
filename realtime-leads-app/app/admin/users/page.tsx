'use client';

import { useState } from 'react';

export default function AdminUsers() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('user');

  async function addUser(e: React.FormEvent) {
    e.preventDefault();
    await fetch('/api/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json'},
      body: JSON.stringify({ username, password, role }),
    });
    setUsername('');
    setPassword('');
    setRole('user');
  }

  return (
    <main>
      <h1>Add User</h1>
      <form onSubmit={addUser}>
        <input value={username} onChange={e => setUsername(e.target.value)} placeholder="username" />
        <input value={password} type="password" onChange={e => setPassword(e.target.value)} placeholder="password" />
        <select value={role} onChange={e => setRole(e.target.value)}>
          <option value="user">User</option>
          <option value="admin">Admin</option>
        </select>
        <button type="submit">Add User</button>
      </form>
    </main>
  );
}
