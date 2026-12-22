
"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

import { useSession } from "@/lib/auth-client";

interface JwtContextType {
  accessToken: string | null;
  isTokenLoading: boolean;
  refreshAccessToken: () => Promise<string | null>;
  clearAccessToken: () => void;
}

const JwtContext = createContext<JwtContextType | undefined>(
  undefined
);

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export function JwtProvider({
  children,
}: {
  children: ReactNode;
}) {
  const { data: session, isPending } = useSession();

  const [accessToken, setAccessToken] = useState<string | null>(
    null
  );

  const [isTokenLoading, setIsTokenLoading] = useState(true);

  const refreshAccessToken = useCallback(async () => {
    try {
      if (!API_URL) {
        throw new Error("API URL is not configured.");
      }

      const response = await fetch(`${API_URL}/api/token/issue`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        setAccessToken(null);
        return null;
      }

      const token = result.data.accessToken as string;

      setAccessToken(token);

      return token;
    } catch (error) {
      console.error("Access token error:", error);
      setAccessToken(null);
      return null;
    }
  }, []);

  const clearAccessToken = useCallback(() => {
    setAccessToken(null);
  }, []);

  useEffect(() => {
    if (isPending) return;

    let isActive = true;

    const initializeToken = async () => {
      // Defer state updates until after the effect starts.
      await Promise.resolve();

      if (!isActive) return;

      setIsTokenLoading(true);

      if (!session?.user) {
        setAccessToken(null);
        setIsTokenLoading(false);
        return;
      }

      try {
        if (!API_URL) {
          throw new Error("API URL is not configured.");
        }

        const response = await fetch(
          `${API_URL}/api/token/issue`,
          {
            method: "POST",
            credentials: "include",
            headers: {
              "Content-Type": "application/json",
            },
          }
        );

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(
            result.message || "Failed to generate access token."
          );
        }

        if (isActive) {
          setAccessToken(result.data.accessToken);
        }
      } catch (error) {
        console.error("JWT initialization error:", error);

        if (isActive) {
          setAccessToken(null);
        }
      } finally {
        if (isActive) {
          setIsTokenLoading(false);
        }
      }
    };

    void initializeToken();

    return () => {
      isActive = false;
    };
  }, [session, isPending]);

  return (
    <JwtContext.Provider
      value={{
        accessToken,
        isTokenLoading: isPending || isTokenLoading,
        refreshAccessToken,
        clearAccessToken,
      }}
    >
      {children}
    </JwtContext.Provider>
  );
}

export function useJwt() {
  const context = useContext(JwtContext);

  if (!context) {
    throw new Error("useJwt must be used inside JwtProvider");
  }

  return context;
}
