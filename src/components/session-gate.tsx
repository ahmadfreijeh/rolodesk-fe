"use client";

import { usePathname, useRouter } from "next/navigation";
import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { ErrorAlert } from "@/components/error-alert";
import { Button } from "@/components/ui/button";
import { onSignedOut } from "@/api/api-client";
import { ApiError } from "@/api/api-error";
import { getMe, type AuthUser, type LoginResult } from "@/api/auth-api";
import { clearToken, getToken, saveToken } from "@/lib/auth-token";
import { returnPath, SIGN_IN_PATH, signInUrl } from "@/lib/return-path";

type Session =
  | { status: "checking" }
  | { status: "signedOut" }
  // leaveSignInTo: where to go if the user is on the sign-in page.
  | { status: "signedIn"; user: AuthUser; leaveSignInTo: string }
  | { status: "failed"; error: ApiError };

type SessionContextValue = {
  user: AuthUser | null;
  signIn: (result: LoginResult) => void;
  signOut: () => void;
};

const SessionContext = createContext<SessionContextValue | null>(null);

function useSessionContext(): SessionContextValue {
  const context = useContext(SessionContext);
  if (!context) throw new Error("Used outside SessionGate");
  return context;
}

/** The signed-in user. For any page except the sign-in page. */
export function useUser(): AuthUser {
  const { user } = useSessionContext();
  if (!user) throw new Error("useUser needs a signed-in user");
  return user;
}

/** Starts a session from a successful sign-in. */
export function useSignIn(): SessionContextValue["signIn"] {
  return useSessionContext().signIn;
}

/** Signs out in this browser only. The backend isn't told (Backend TASK-010). */
export function useSignOut(): SessionContextValue["signOut"] {
  return useSessionContext().signOut;
}

async function checkSession(): Promise<Session> {
  if (!getToken()) return { status: "signedOut" };
  try {
    return { status: "signedIn", user: await getMe(), leaveSignInTo: "/" };
  } catch (error) {
    if (!(error instanceof ApiError)) throw error;
    if (error.code !== "Unauthorized") return { status: "failed", error };
    // The API client cleared the rejected token. If there's still one, another
    // tab has just signed in, so check that one.
    return checkSession();
  }
}

/** Shows pages only to signed-in users, and sends everyone else to sign in. */
export function SessionGate({ children }: { children: ReactNode }) {
  const router = useRouter();
  const onSignInPage = usePathname() === SIGN_IN_PATH;
  const [session, setSession] = useState<Session>({ status: "checking" });

  useEffect(() => {
    let active = true;
    checkSession().then((result) => {
      if (active) setSession(result);
    });
    const unsubscribe = onSignedOut(() => setSession({ status: "signedOut" }));
    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (session.status === "signedOut" && !onSignInPage) {
      router.replace(signInUrl(window.location));
    }
    if (session.status === "signedIn" && onSignInPage) {
      router.replace(session.leaveSignInTo);
    }
  }, [session, onSignInPage, router]);

  async function retry() {
    setSession({ status: "checking" });
    setSession(await checkSession());
  }

  function signIn({ token, user }: LoginResult) {
    saveToken(token);
    setSession({
      status: "signedIn",
      user,
      leaveSignInTo: returnPath(window.location),
    });
  }

  function signOut() {
    clearToken();
    setSession({ status: "signedOut" });
  }

  if (session.status === "failed") {
    return (
      <main className="flex flex-col items-start gap-4 p-6">
        <ErrorAlert
          message={session.error.message}
          requestId={session.error.requestId}
        />
        <Button variant="outline" onClick={retry}>
          Try again
        </Button>
      </main>
    );
  }

  // Blank while checking, and while being sent to another page.
  const canShowPage =
    session.status === (onSignInPage ? "signedOut" : "signedIn");
  if (!canShowPage) return null;

  const user = session.status === "signedIn" ? session.user : null;
  return (
    <SessionContext value={{ user, signIn, signOut }}>
      {children}
    </SessionContext>
  );
}
