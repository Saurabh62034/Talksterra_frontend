export interface GuestUser {
  id: string;
  type: 'guest';
  name: string;
  gender: string;
  country: string;
  createdAt: number;
}

export interface RegisteredUser {
  id: string;
  type: 'registered';
  email: string;
  username: string;
  name?: string;
  gender?: string;
  country?: string;
}

export type UserIdentity = GuestUser | RegisteredUser;



