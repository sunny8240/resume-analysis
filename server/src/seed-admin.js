import dotenv from 'dotenv'
import mongoose from 'mongoose'
import { User } from './models.js'
import { hashPassword } from './auth.js'

dotenv.config()
const { ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env
if (!ADMIN_NAME || !ADMIN_EMAIL || !ADMIN_PASSWORD) throw new Error('Set ADMIN_NAME, ADMIN_EMAIL and ADMIN_PASSWORD in server/.env before seeding.')
await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/resume_review')
await User.findOneAndUpdate({ email: ADMIN_EMAIL.toLowerCase() }, { name: ADMIN_NAME, email: ADMIN_EMAIL.toLowerCase(), passwordHash: await hashPassword(ADMIN_PASSWORD), role: 'admin' }, { upsert: true, new: true, setDefaultsOnInsert: true })
console.log(`Admin account ready: ${ADMIN_EMAIL}`)
await mongoose.disconnect()
