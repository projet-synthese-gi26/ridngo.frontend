import { UserRole } from "@/types";

export const handleAuthSubmit = async (type: 'login' | 'register', data: any, requestedRole: UserRole = 'PASSENGER') => {
  return new Promise((resolve) => {
    setTimeout(() => {
      let role: UserRole = requestedRole;

      // Logique des comptes par défaut
      if (type === 'login') {
        if (data.email === 'client@ridego.com' && data.password === 'client') role = 'PASSENGER';
        else if (data.email === 'driver@ridego.com' && data.password === 'driver') role = 'DRIVER';
        else if (data.email === 'superadmin@ridego.com' && data.password === 'superadmin') role = 'ADMIN';
      }

      const mockUser = {
        id: Math.random().toString(36).substr(2, 9),
        name: data.fullName || (role === 'ADMIN' ? "Super Admin" : role === 'DRIVER' ? "Chauffeur" : "Client"),
        email: data.email,
        role: role,
        token: "jwt-mock-token"
      };

      localStorage.setItem('user', JSON.stringify(mockUser));
      
      let redirectUrl = "/";
      
      // REDIRECTIONS CIBLÉES
      if (role === 'PASSENGER') redirectUrl = "/ride"; // Nouvelle page App Client
      if (role === 'DRIVER') redirectUrl = "/driver/dashboard";
      if (role === 'ADMIN') redirectUrl = "/admin/dashboard";

      resolve({ success: true, user: mockUser, redirectUrl });
    }, 1000);
  });
};