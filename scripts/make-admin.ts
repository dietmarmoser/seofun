
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function makeAdmin(email: string) {
  try {
    const user = await prisma.user.update({
      where: { email },
      data: { isAdmin: true }
    })

    console.log(`✅ User ${user.email} is now an admin!`)
  } catch (error) {
    console.error('❌ Error making user admin:', error)
    console.error('Make sure the user exists in the database.')
  } finally {
    await prisma.$disconnect()
  }
}

// Get email from command line argument
const email = process.argv[2]

if (!email) {
  console.error('❌ Please provide an email address.')
  console.log('Usage: yarn make-admin <email>')
  process.exit(1)
}

makeAdmin(email)
