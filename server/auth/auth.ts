import { GraphQLError } from "graphql";
import { database } from "../data/database";
import type { User, UserRole } from "../../src/types/user.types";

export interface AuthPayload {
  userId: string;
  role: UserRole;
  exp: number;
}

export interface GraphQLContext {
  currentUser?: User;
}

const TOKEN_TTL_MS = 60 * 60 * 1000;

const encode = (payload: AuthPayload): string => Buffer.from(JSON.stringify(payload)).toString("base64url");

const decode = (token: string): AuthPayload | undefined => {
  try {
    const payload = JSON.parse(Buffer.from(token, "base64url").toString("utf8")) as AuthPayload;
    if (!payload.userId || !payload.role || !payload.exp) {
      return undefined;
    }
    return payload;
  } catch {
    return undefined;
  }
};

export const createToken = (user: User, ttlMs = TOKEN_TTL_MS): string =>
  encode({ userId: user.id, role: user.role, exp: Date.now() + ttlMs });

export const authenticate = (authorization?: string): User | undefined => {
  if (!authorization) {
    return undefined;
  }

  const token = authorization.replace(/^Bearer\s+/i, "");
  const payload = decode(token);

  if (!payload) {
    throw new GraphQLError("Invalid authentication token", {
      extensions: { code: "UNAUTHENTICATED" }
    });
  }

  if (payload.exp < Date.now()) {
    throw new GraphQLError("Authentication token has expired", {
      extensions: { code: "UNAUTHENTICATED" }
    });
  }

  const user = database.users.find((candidate) => candidate.id === payload.userId);
  if (!user || user.status !== "ACTIVE") {
    throw new GraphQLError("Authenticated user is not active", {
      extensions: { code: "UNAUTHENTICATED" }
    });
  }

  return user;
};

export const requireAuthenticated = (context: GraphQLContext): User => {
  if (!context.currentUser) {
    throw new GraphQLError("Authentication is required", {
      extensions: { code: "UNAUTHENTICATED" }
    });
  }

  return context.currentUser;
};

export const requireRole = (context: GraphQLContext, role: UserRole): User => {
  const user = requireAuthenticated(context);
  if (user.role !== role) {
    throw new GraphQLError(`${role} role is required`, {
      extensions: { code: "FORBIDDEN" }
    });
  }

  return user;
};

export const canAccessUser = (context: GraphQLContext, userId: string): boolean =>
  context.currentUser?.role === "ADMIN" || context.currentUser?.id === userId;
