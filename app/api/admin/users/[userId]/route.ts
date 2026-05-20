
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { requireAdmin, getCurrentUser } from '@/lib/auth/admin'
import bcrypt from 'bcryptjs'

// DELETE /api/admin/users/[userId] - Delete a user
export async function DELETE(
  request: NextRequest,
  { params }: { params: { userId: string } }
) {
  try {
    await requireAdmin()
    
    const currentUser = await getCurrentUser()
    const { userId } = params

    // Prevent self-deletion
    if (currentUser?.id === userId) {
      return NextResponse.json(
        { error: 'Sie können Ihren eigenen Account nicht löschen' },
        { status: 400 }
      )
    }

    // Delete the user
    await prisma.user.delete({
      where: { id: userId }
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error deleting user:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to delete user' },
      { status: error instanceof Error && error.message.includes('Unauthorized') ? 403 : 500 }
    )
  }
}

// PUT /api/admin/users/[userId] - Update a user
export async function PUT(
  request: NextRequest,
  { params }: { params: { userId: string } }
) {
  try {
    await requireAdmin()
    
    const { userId } = params
    const body = await request.json()
    const { name, email, password, isAdmin } = body

    // Validate input
    if (!email) {
      return NextResponse.json(
        { error: 'Email ist erforderlich' },
        { status: 400 }
      )
    }

    // Check if user exists
    const existingUser = await prisma.user.findUnique({
      where: { id: userId }
    })

    if (!existingUser) {
      return NextResponse.json(
        { error: 'User nicht gefunden' },
        { status: 404 }
      )
    }

    // Check if email is already taken by another user
    if (email !== existingUser.email) {
      const emailTaken = await prisma.user.findUnique({
        where: { email }
      })

      if (emailTaken) {
        return NextResponse.json(
          { error: 'Diese Email wird bereits verwendet' },
          { status: 400 }
        )
      }
    }

    // Prepare update data
    const updateData: any = {
      name: name || null,
      email,
      isAdmin: isAdmin !== undefined ? isAdmin : existingUser.isAdmin
    }

    // Hash new password if provided
    if (password && password.trim() !== '') {
      updateData.password = await bcrypt.hash(password, 10)
    }

    // Update user
    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: updateData,
      select: {
        id: true,
        name: true,
        email: true,
        isAdmin: true,
        createdAt: true
      }
    })

    return NextResponse.json({ user: updatedUser })
  } catch (error) {
    console.error('Error updating user:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to update user' },
      { status: error instanceof Error && error.message.includes('Unauthorized') ? 403 : 500 }
    )
  }
}

// PATCH /api/admin/users/[userId]/toggle-admin - Toggle admin status
export async function PATCH(
  request: NextRequest,
  { params }: { params: { userId: string } }
) {
  try {
    await requireAdmin()
    
    const currentUser = await getCurrentUser()
    const { userId } = params

    // Prevent self-demotion
    if (currentUser?.id === userId) {
      return NextResponse.json(
        { error: 'Sie können Ihren eigenen Admin-Status nicht ändern' },
        { status: 400 }
      )
    }

    // Get current user status
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { isAdmin: true }
    })

    if (!user) {
      return NextResponse.json(
        { error: 'User nicht gefunden' },
        { status: 404 }
      )
    }

    // Toggle admin status
    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: { isAdmin: !user.isAdmin },
      select: {
        id: true,
        name: true,
        email: true,
        isAdmin: true
      }
    })

    return NextResponse.json({ user: updatedUser })
  } catch (error) {
    console.error('Error toggling admin status:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to update user' },
      { status: error instanceof Error && error.message.includes('Unauthorized') ? 403 : 500 }
    )
  }
}
