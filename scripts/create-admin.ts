
import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'
import * as dotenv from 'dotenv'

// Load environment variables
dotenv.config()

const prisma = new PrismaClient()

async function createAdmin() {
  try {
    const email = 'admin@seo.sellerfun.de'
    const name = 'admin'
    const password = 'admin123'

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email }
    })

    if (existingUser) {
      console.log(`ℹ️  User ${email} already exists. Updating to admin...`)
      
      const updatedUser = await prisma.user.update({
        where: { email },
        data: { isAdmin: true }
      })

      console.log(`✅ User ${updatedUser.email} is now an admin!`)
      return
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10)

    // Create new admin user
    const user = await prisma.user.create({
      data: {
        email,
        name,
        password: hashedPassword,
        isAdmin: true
      }
    })

    console.log(`✅ Admin user created successfully!`)
    console.log(`   Email: ${user.email}`)
    console.log(`   Name: ${user.name}`)
    console.log(`   Password: admin123`)
    console.log(`   Admin: ${user.isAdmin}`)
    console.log(`\n🔐 You can now login at: /auth/signin`)
  } catch (error) {
    console.error('❌ Error creating admin user:', error)
  } finally {
    await prisma.$disconnect()
  }
}

createAdmin()
