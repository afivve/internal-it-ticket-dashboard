import "next-auth";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      name: string;
      email: string;
      role: string;
      department: string | null;
    };
  }

  interface User {
    id: string;
    name: string;
    email: string;
    role: string;
    department: string | null;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id: string;
    name: string;
    role: string;
    department: string | null;
  }
}
