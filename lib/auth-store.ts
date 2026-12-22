"use client";

import { useSyncExternalStore } from "react";
import type { AuthUser } from "@/lib/api/auth";

/**
 * Tiny client-side auth store shared by the Navbar, sign-in/sign-up forms and
 * the Google OAuth callback page. Updates are synchronous, so the Navbar
 * reflects login / signup / logout immediately.
 */
let currentUser: AuthUser | null = null;
const listeners = new Set<() => void>();

export function setAuthUser(user: AuthUser | null): void {
  if (currentUser === user) return;
  currentUser = user;
  for (const listener of listeners) listener();
}

export function getAuthUser(): AuthUser | null {
  return currentUser;
}

export function subscribeAuth(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

const getServerSnapshot = () => null;

/** Subscribe a component to the current user (null when signed out). */
export function useAuthUser(): AuthUser | null {
  return useSyncExternalStore(subscribeAuth, getAuthUser, getServerSnapshot);
}
