export interface User {
  user_id: string;
  username: string;
  password_hash: string;
  role: 'admin' | 'user';
  tenant_id?: string;
}
