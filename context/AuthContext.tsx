'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '@/lib/api';
import { applyAdminBranchOverrides, OFFICIAL_BRANCHES } from '@/lib/branchesData';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: string;
  branchId?: string;
  branchCode?: string;
  permissions?: string[];
}

interface AuthContextType {
  user: UserProfile | null;
  loading: boolean;
  login: (emailOrPhone: string, password: string) => Promise<UserProfile>;
  sendOtp: (payload: { email?: string; emailOrPhone?: string; name?: string; purpose: 'signup' | 'login' | 'reset' }) => Promise<{ maskedEmail?: string; message: string }>;
  verifySignupOtp: (email: string, otp: string) => Promise<string>;
  verifyOtpLogin: (emailOrPhone: string, otp: string) => Promise<UserProfile>;
  resetPassword: (payload: { emailOrPhone: string; otp: string; newPassword: string }) => Promise<string>;
  register: (name: string, email: string, phone: string, password: string, otpVerificationToken?: string) => Promise<void>;
  logout: () => void;
  isSuperAdmin: boolean;
  isAdmin: boolean;
  isMainAdmin: boolean;
  isStoreManager: boolean;
  hasPermission: (permission: string) => boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const resolveStoreForIdentifier = (identifier: string) => {
  const lower = identifier.toLowerCase().trim();
  const branches = applyAdminBranchOverrides(OFFICIAL_BRANCHES);
  return branches.find(
    (b) =>
      b.email.toLowerCase() === lower ||
      b.branchCode.toLowerCase() === lower ||
      lower.startsWith(`${b.shortName.toLowerCase()}@`) ||
      lower === `store:${b.branchCode.toLowerCase()}`
  );
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkAuth = async () => {
      const storedUser = localStorage.getItem('ccw_auth_user');
      if (storedUser) {
        try {
          setUser(JSON.parse(storedUser));
        } catch {
          // Ignore parse error
        }
      }

      const token = localStorage.getItem('ccw_auth_token');
      if (!token || token.startsWith('mock_token_')) {
        localStorage.removeItem('ccw_auth_token');
        localStorage.removeItem('ccw_auth_user');
        setUser(null);
        setLoading(false);
        return;
      }

      try {
        const res = await api.getMe();
        if (res.success && res.user) {
          setUser(res.user);
          localStorage.setItem('ccw_auth_user', JSON.stringify(res.user));
        }
      } catch (err: any) {
        const msg = String(err?.message || '');
        const isTransientNetworkError =
          msg.includes('Backend service unavailable') ||
          msg.includes('Unable to reach server') ||
          msg.includes('Request timed out');
        if (!isTransientNetworkError || !storedUser) {
          localStorage.removeItem('ccw_auth_token');
          localStorage.removeItem('ccw_auth_user');
          setUser(null);
        }
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
  }, []);

  const login = async (emailOrPhone: string, password: string): Promise<UserProfile> => {
    const attemptBackendLogin = async () => api.login({ emailOrPhone, password });

    let res: any;
    try {
      res = await attemptBackendLogin();
    } catch (firstErr: any) {
      const msg = String(firstErr?.message || '');
      const isCredentialFailure = /invalid credentials|incorrect password|user not found|deactivated|required/i.test(msg);
      if (!isCredentialFailure) {
        // Retry once cleanly in case Render backend was waking from cold start
        res = await attemptBackendLogin();
      } else {
        throw firstErr;
      }
    }

    if (res?.success && res?.token && res?.user) {
      const matchedBranch = res.user.branchCode
        ? undefined
        : resolveStoreForIdentifier(res.user.email || emailOrPhone);
      const enrichedUser: UserProfile = {
        ...res.user,
        branchCode: res.user.branchCode || matchedBranch?.branchCode,
      };
      localStorage.setItem('ccw_auth_token', res.token);
      localStorage.setItem('ccw_auth_user', JSON.stringify(enrichedUser));
      setUser(enrichedUser);
      return enrichedUser;
    }

    throw new Error(res?.message || 'Invalid email/phone or password.');
  };

  const sendOtp = async (payload: {
    email?: string;
    emailOrPhone?: string;
    name?: string;
    purpose: 'signup' | 'login' | 'reset';
  }) => {
    const res = await api.sendOtp(payload);
    return { maskedEmail: res.maskedEmail, message: res.message };
  };

  const resetPassword = async (payload: {
    emailOrPhone: string;
    otp: string;
    newPassword: string;
  }): Promise<string> => {
    const res = await api.resetPassword(payload);
    if (!res.success) {
      throw new Error(res.message || 'Could not reset password.');
    }
    return res.message || 'Password reset successfully!';
  };

  const verifySignupOtp = async (email: string, otp: string): Promise<string> => {
    const res = await api.verifyOtp({ email, otp, purpose: 'signup' });
    if (!res.success || !res.verificationToken) {
      throw new Error(res.message || 'OTP verification failed.');
    }
    return res.verificationToken;
  };

  const verifyOtpLogin = async (emailOrPhone: string, otp: string): Promise<UserProfile> => {
    const res = await api.verifyOtp({ emailOrPhone, otp, purpose: 'login' });
    if (!res.success || !res.token || !res.user) {
      throw new Error(res.message || 'OTP verification failed.');
    }
    const matchedBranch = res.user.branchCode
      ? undefined
      : resolveStoreForIdentifier(res.user.email || emailOrPhone);
    const enrichedUser: UserProfile = {
      ...res.user,
      branchCode: res.user.branchCode || matchedBranch?.branchCode,
    };
    localStorage.setItem('ccw_auth_token', res.token);
    localStorage.setItem('ccw_auth_user', JSON.stringify(enrichedUser));
    setUser(enrichedUser);
    return enrichedUser;
  };

  const register = async (
    name: string,
    email: string,
    phone: string,
    password: string,
    otpVerificationToken?: string
  ) => {
    const res = await api.register({ name, email, phone, password, otpVerificationToken });
    if (res?.success && res?.token && res?.user) {
      localStorage.setItem('ccw_auth_token', res.token);
      localStorage.setItem('ccw_auth_user', JSON.stringify(res.user));
      setUser(res.user);
      return;
    }
    throw new Error('Registration failed. Please verify your details and try again.');
  };

  const logout = () => {
    localStorage.removeItem('ccw_auth_token');
    localStorage.removeItem('ccw_auth_user');
    setUser(null);
    window.location.href = '/';
  };

  const isSuperAdmin = user?.role === 'SUPER_ADMIN';
  const isMainAdmin = isSuperAdmin || user?.role === 'ADMIN';
  const isStoreManager =
    user?.role === 'BRANCH_MANAGER' ||
    user?.role === 'BRANCH_STAFF' ||
    user?.role === 'DELIVERY_STAFF';
  const isAdmin = isMainAdmin || isStoreManager;

  const hasPermission = (permission: string): boolean => {
    if (!user) return false;
    if (isSuperAdmin) return true;
    if (Array.isArray(user.permissions) && user.permissions.length > 0) {
      return user.permissions.includes(permission) || user.permissions.includes('*');
    }
    if (user.role === 'ADMIN') return permission !== 'manage_settings';
    if (user.role === 'BRANCH_MANAGER') {
      return [
        'manage_orders',
        'delete_orders',
        'manage_products',
        'manage_branches',
        'manage_custom_cakes',
      ].includes(permission);
    }
    if (user.role === 'BRANCH_STAFF' || user.role === 'DELIVERY_STAFF') {
      return permission === 'manage_orders';
    }
    return false;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        sendOtp,
        verifySignupOtp,
        verifyOtpLogin,
        resetPassword,
        register,
        logout,
        isSuperAdmin,
        isAdmin,
        isMainAdmin,
        isStoreManager,
        hasPermission,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

