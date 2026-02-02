/* eslint-disable @typescript-eslint/no-explicit-any */
import api from './api-client';
import { AuthResponse, UserRole, UserResponse } from '@/types/api';

export const handleAuthSubmit = async (
  type: 'login' | 'register', 
  data: any, 
  requestedRole: UserRole = 'RIDE_AND_GO_PASSENGER'
) => {
  try {
    if (type === 'login') {
      const response = await api.post<AuthResponse>('/api/v1/auth/login', {
        identifier: data.email,
        password: data.password
      });
      return await finalizeSession(response.data);
    } else {
      // INSCRIPTION MULTIPART
      const formData = new FormData();
      
      const registerDto = {
        username: data.username,
        password: data.password,
        email: data.email,
        phone: data.phone,
        firstName: data.firstName,
        lastName: data.lastName,
        roles: [requestedRole]
      };

      // Le backend attend un champ "data" (le DTO) et un champ "file" (la photo)
      formData.append('data', new Blob([JSON.stringify(registerDto)], { type: 'application/json' }));
      
      if (data.photo) {
        formData.append('file', data.photo);
      }

      const response = await api.post<AuthResponse>('/api/v1/auth/register', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      
      return await finalizeSession(response.data);
    }
  } catch (error: any) {
    return { 
      success: false, 
      message: error.response?.data?.message || "Erreur d'authentification" 
    };
  }
};

const finalizeSession = async (authData: AuthResponse) => {
  if (!authData.accessToken) throw new Error("Token manquant");

  localStorage.setItem('accessToken', authData.accessToken);
  if (authData.refreshToken) localStorage.setItem('refreshToken', authData.refreshToken);
  
  // Utilisation de la nouvelle route agrégée pour les drivers si le rôle correspond
  const isDriver = authData.roles.includes('RIDE_AND_GO_DRIVER');
  const profileRes = await api.get(isDriver ? '/api/v1/users/me/driver-profile' : '/api/v1/users/me');
  
  const userProfile = isDriver ? profileRes.data.user : profileRes.data;

  const userObj = {
    id: userProfile.id,
    name: userProfile.name,
    email: userProfile.email,
    role: userProfile.roles[0].replace('RIDE_AND_GO_', '')
  };
  
  localStorage.setItem('user', JSON.stringify(userObj));

  return { 
    success: true, 
    redirectUrl: isDriver ? "/driver/dashboard" : "/ride" 
  };
};