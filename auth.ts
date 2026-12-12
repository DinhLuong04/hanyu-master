import { PrismaAdapter } from "@auth/prisma-adapter";
import Credentials from "next-auth/providers/credentials";
import NextAuth from "next-auth";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { authenticateCredentials } from "@/features/auth/throttle";

const credentialsSchema = z.object({
  email: z.string().email().max(254),
  password: z.string().min(12).max(128),
});

export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter: PrismaAdapter(prisma),
  session: { strategy: "jwt" },
  pages: { signIn: "/login" },
  providers: [
    Credentials({
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Mật khẩu", type: "password" },
      },
      async authorize(rawCredentials) {
        const parsed = credentialsSchema.safeParse(rawCredentials);
        if (!parsed.success) return null;

        return authenticateCredentials(parsed.data.email, parsed.data.password);
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user?.id) token.sub = user.id;
      if (!token.sub) return null;
      const current = await prisma.user.findUnique({ where: { id: token.sub }, select: { sessionVersion: true } });
      if (!current) return null;
      if (user?.id) {
        const validatedVersion = user.sessionVersion ?? current.sessionVersion;
        if (validatedVersion !== current.sessionVersion) return null;
        token.sessionVersion = validatedVersion;
      }
      else if ((typeof token.sessionVersion === "number" ? token.sessionVersion : 0) !== current.sessionVersion) return null;
      return token;
    },
    async session({ session, token }) {
      if (session.user && token.sub) session.user.id = token.sub;
      return session;
    },
  },
});
