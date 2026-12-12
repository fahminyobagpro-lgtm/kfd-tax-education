export interface DemoUser {
  nama: string;
  email: string;
  role: "peserta" | "admin";
  paket: string;
  anonCode: string;
}

const DEMO_USER_KEY = "kfd_demo_user_v1";

export const DEMO_ACCOUNTS: Record<string, { password: string; user: DemoUser }> = {
  "peserta@kfdtax.id": {
    password: "demo123",
    user: {
      nama: "Budi Santoso (Tes)",
      email: "peserta@kfdtax.id",
      role: "peserta",
      paket: "Akun Gratis (Mode Tes)",
      anonCode: "Peserta #A7F3",
    },
  },
  "admin@kfdtax.id": {
    password: "admin123",
    user: {
      nama: "Admin KFD (Tes)",
      email: "admin@kfdtax.id",
      role: "admin",
      paket: "Akses Penuh (Admin)",
      anonCode: "Admin #KFD1",
    },
  },
};

export function getDemoUser(): DemoUser | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(DEMO_USER_KEY);
    return raw ? (JSON.parse(raw) as DemoUser) : null;
  } catch {
    return null;
  }
}

export function setDemoUser(user: DemoUser) {
  if (typeof window === "undefined") return;
  localStorage.setItem(DEMO_USER_KEY, JSON.stringify(user));
  window.dispatchEvent(new Event("kfd-auth-change"));
}

export function clearDemoUser() {
  if (typeof window === "undefined") return;
  localStorage.removeItem(DEMO_USER_KEY);
  window.dispatchEvent(new Event("kfd-auth-change"));
}
