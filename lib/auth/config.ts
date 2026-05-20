
/**
 * NextAuth Configuration
 * 
 * This app supports two authentication methods:
 * 1. Email + Password (Credentials Provider)
 * 2. Google OAuth SSO
 * 
 * GOOGLE OAuth SETUP (Optional):
 * To enable Google SSO, you need to:
 * 
 * 1. Go to Google Cloud Console: https://console.cloud.google.com/
 * 2. Create a new project or select existing one
 * 3. Enable Google+ API
 * 4. Go to "Credentials" → "Create Credentials" → "OAuth Client ID"
 * 5. Application type: "Web application"
 * 6. Add Authorized redirect URI:
 *    - https://seo-analyze.abacusai.app/api/auth/callback/google
 * 7. Copy Client ID and Client Secret
 * 8. Add to .env:
 *    GOOGLE_OAUTH_CLIENT_ID=your_client_id
 *    GOOGLE_OAUTH_CLIENT_SECRET=your_client_secret
 * 
 * Without these credentials, Google SSO won't work but Email+Password will still function.
 */

import { NextAuthOptions } from 'next-auth'
import CredentialsProvider from 'next-auth/providers/credentials'
import GoogleProvider from 'next-auth/providers/google'
import { PrismaAdapter } from '@next-auth/prisma-adapter'
import { prisma } from '@/lib/db'
import bcrypt from 'bcryptjs'

export const authOptions: NextAuthOptions = {
  // Note: PrismaAdapter is only used for Google OAuth (to store accounts)
  // For credentials provider, we handle users directly in the database
  adapter: (process.env.GOOGLE_OAUTH_CLIENT_ID && process.env.GOOGLE_OAUTH_CLIENT_SECRET) 
    ? PrismaAdapter(prisma) 
    : undefined,
  providers: [
    // Google SSO Provider (only if credentials are set)
    ...(process.env.GOOGLE_OAUTH_CLIENT_ID && process.env.GOOGLE_OAUTH_CLIENT_SECRET
      ? [GoogleProvider({
          clientId: process.env.GOOGLE_OAUTH_CLIENT_ID,
          clientSecret: process.env.GOOGLE_OAUTH_CLIENT_SECRET,
        })]
      : []),
    
    // Email + Password Provider
    CredentialsProvider({
      name: 'credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' }
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          throw new Error('Bitte E-Mail und Passwort eingeben')
        }

        const user = await prisma.user.findUnique({
          where: { email: credentials.email }
        })

        if (!user || !user.password) {
          throw new Error('Ungültige Anmeldedaten')
        }

        const isPasswordValid = await bcrypt.compare(
          credentials.password,
          user.password
        )

        if (!isPasswordValid) {
          throw new Error('Ungültige Anmeldedaten')
        }

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          image: user.image,
        }
      }
    })
  ],
  
  pages: {
    signIn: '/auth/signin',
    error: '/auth/error',
  },
  
  session: {
    strategy: 'jwt',
  },
  
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id
      }
      return token
    },
    
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string
      }
      return session
    }
  },
  
  // Use APP_SECRET as fallback if platform-managed secrets are not available
  secret: process.env.NEXTAUTH_SECRET || process.env.AUTH_SECRET || process.env.APP_SECRET,
}
