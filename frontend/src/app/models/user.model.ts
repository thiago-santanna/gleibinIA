export interface User {
  id: string;
  name: string;
  email: string;
  institution?: string;
  course?: string;
  avatarUrl?: string;
  planId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface UserRegistration {
  name: string;
  email: string;
  password: string;
  institution?: string;
  course?: string;
}

export interface UserLogin {
  email: string;
  password: string;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  user: User;
}
