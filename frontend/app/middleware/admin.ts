export default defineNuxtRouteMiddleware(async (to) => {
  const auth = useAdminAuth();

  if (!auth.authLoaded.value) {
    await auth.loadAdmin();
  }

  if (!auth.isAdmin.value && to.path !== "/admin/login") {
    return navigateTo("/admin/login");
  }

  if (auth.isAdmin.value && to.path === "/admin/login") {
    return navigateTo("/admin");
  }
});
