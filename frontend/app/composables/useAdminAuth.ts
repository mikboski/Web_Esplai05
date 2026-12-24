import type { AdminUser } from "~/types/api";

const adminUser = ref<AdminUser | null>(null);
const authLoaded = ref(false);

export function useAdminAuth() {
  const api = useApi();
  const config = useRuntimeConfig();

  const loginUrl = computed(() => `${config.public.apiBase}/auth/google/start`);

  async function loadAdmin() {
    try {
      const response = await api.request<{ user: AdminUser }>("/auth/me");
      adminUser.value = response.user;
    } catch {
      adminUser.value = null;
    } finally {
      authLoaded.value = true;
    }
  }

  async function logout() {
    await api.request<{ ok: boolean }>("/auth/logout", {
      method: "POST"
    });
    adminUser.value = null;
    await navigateTo("/admin/login");
  }

  async function devLogin(email: string) {
    await api.request<{ ok: boolean }>("/auth/dev-login", {
      method: "POST",
      body: {
        email
      }
    });
    await loadAdmin();
    await navigateTo("/admin");
  }

  return {
    adminUser: readonly(adminUser),
    authLoaded: readonly(authLoaded),
    isAdmin: computed(() => adminUser.value?.role === "ADMIN"),
    loginUrl,
    loadAdmin,
    logout,
    devLogin
  };
}
