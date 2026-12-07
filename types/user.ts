export interface User {
  id: number;
  firstname: string;
  lastname: string;
  email: string;
  phoneNumber: string;
  address: string;
  role?: string;
  status?: string;
  isEmailVerified?: boolean;
  mustResetPassword?: boolean;
  permissions?: string[];
}
