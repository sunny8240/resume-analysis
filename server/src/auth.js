import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { User } from './models.js'

const secret = process.env.JWT_SECRET || 'development-only-change-this-secret'

export const createToken = (user) => jwt.sign({ sub: user._id.toString(), role: user.role, name: user.name, email: user.email }, secret, { expiresIn: '7d' })

export const requireAuth = async (request, response, next) => {
  try {
    const token = request.headers.authorization?.replace('Bearer ', '')
    if (!token) return response.status(401).json({ message: 'Authentication required.' })
    request.user = jwt.verify(token, secret)
    next()
  } catch {
    response.status(401).json({ message: 'Your session is invalid or has expired.' })
  }
}

export const allowRoles = (...roles) => (request, response, next) => {
  if (!roles.includes(request.user.role)) return response.status(403).json({ message: 'You do not have permission for this action.' })
  next()
}

export const hashPassword = (password) => bcrypt.hash(password, 12)
export const comparePassword = (password, hash) => bcrypt.compare(password, hash)
export const publicUser = (user) => ({ id: user._id, name: user.name, email: user.email, role: user.role })
export const findUser = (id) => User.findById(id)
