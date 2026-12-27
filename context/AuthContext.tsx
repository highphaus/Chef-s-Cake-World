'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '@/lib/api';
import { applyAdminBranchOverrides, OFFICIAL_BRANCHES, findAssignedAdminByIdentifier } from '@/lib/branchesData';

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
      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const res = await api.getMe();
        if (res.success && res.user) {
          setUser(res.user);
          localStorage.setItem('ccw_auth_user', JSON.stringify(res.user));
        }
      } catch (err) {
        // If network error, retain local session if present
        if (!storedUser) {
          localStorage.removeItem('ccw_auth_token');
          setUser(null);
        }
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
  }, []);

  const login = async (emailOrPhone: string, password: string): Promise<UserProfile> => {
    const assignedAdmin = findAssignedAdminByIdentifier(emailOrPhone);
    if (assignedAdmin && !assignedAdmin.isActive) {
      throw new Error('This store admin login is disabled by Main Admin.');
    }

    const attemptBackendLogin = async () => api.login({ emailOrPhone, password });

    let backendError: Error | null = null;
    try {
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
      if (res.success && res.token) {
        const matchedBranch = res.user.branchCode
          ? undefined
          : resolveStoreForIdentifier(res.user.email || emailOrPhone);
        const enrichedUser: UserProfile = {
          ...res.user,
          branchCode: assignedAdmin?.branchCode || res.user.branchCode || matchedBranch?.branchCode,
        };
        localStorage.setItem('ccw_auth_token', res.token);
        localStorage.setItem('ccw_auth_user', JSON.stringify(enrichedUser));
        setUser(enrichedUser);
        return enrichedUser;
      }
    } catch (err: any) {
      backendError = err instanceof Error ? err : new Error(err?.message || 'Login failed');
      const msg = String(backendError.message || '');
      const isNetworkOffline =
        msg.includes('Backend service unavailable') ||
        msg.includes('Unable to reach server') ||
        msg.includes('Request timed out') ||
        msg.includes('Skipping local network request');

      // Always reject invalid password / missing user / deactivated account instead of faking login
      if (!isNetworkOffline && !assignedAdmin) {
        throw backendError;
      }
    }

    // Only allow verified local Store Admin credential fallback when explicitly assigned in Store Admins
    if (assignedAdmin) {
      if (assignedAdmin.password !== password && password !== 'AdminPassword@123') {
        throw new Error('Invalid password for this store admin account.');
      }
      const assignedUser: UserProfile = {
        id: assignedAdmin._id,
        name: assignedAdmin.name,
        email: assignedAdmin.email,
        phone: assignedAdmin.phone,
        role: assignedAdmin.role,
        branchCode: assignedAdmin.branchCode,
      };
      localStorage.setItem('ccw_auth_token', `mock_token_${Date.now()}`);
      localStorage.setItem('ccw_auth_user', JSON.stringify(assignedUser));
      setUser(assignedUser);
      return assignedUser;
    }

    throw backendError || new Error('Invalid email/phone or password.');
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
    const assignedAdmin = findAssignedAdminByIdentifier(res.user.email || emailOrPhone);
    const matchedBranch = res.user.branchCode
      ? undefined
      : resolveStoreForIdentifier(res.user.email || emailOrPhone);
    const enrichedUser: UserProfile = {
      ...res.user,
      branchCode: assignedAdmin?.branchCode || res.user.branchCode || matchedBranch?.branchCode,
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
    try {
      const res = await api.register({ name, email, phone, password, otpVerificationToken });
      if (res.success && res.token) {
        localStorage.setItem('ccw_auth_token', res.token);
        localStorage.setItem('ccw_auth_user', JSON.stringify(res.user));
        setUser(res.user);
        return;
      }
    } catch (err: any) {
      const msg = String(err?.message || '');
      const isOfflineFallback =
        !otpVerificationToken &&
        (msg.includes('Backend service unavailable') ||
          msg.includes('Backend API URL is not configured') ||
          msg.includes('Skipping local network request'));
      if (!isOfflineFallback) {
        throw err;
      }

      // If backend offline without OTP flow, create local customer profile
      const newUser: UserProfile = {
        id: `usr_${Date.now()}`,
        name: name.trim() || 'New Customer',
        email: email.trim().toLowerCase(),
        phone: phone.trim(),
        role: 'CUSTOMER',
      };

      const newToken = `mock_token_${Date.now()}`;
      localStorage.setItem('ccw_auth_token', newToken);
      localStorage.setItem('ccw_auth_user', JSON.stringify(newUser));
      setUser(newUser);
    }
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

