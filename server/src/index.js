import cors from 'cors'
import dotenv from 'dotenv'
import express from 'express'
import rateLimit from 'express-rate-limit'
import mongoose from 'mongoose'
import multer from 'multer'
import pdf from 'pdf-parse'
import { Analysis, User } from './models.js'
import { allowRoles, comparePassword, createToken, findUser, hashPassword, publicUser, requireAuth } from './auth.js'

dotenv.config()
const app = express()
const port = process.env.PORT || 5000
const upload = multer({ limits: { fileSize: 10 * 1024 * 1024 }, fileFilter: (_, file, callback) => callback(null, file.mimetype === 'application/pdf') })
const skillCatalog = ['JavaScript', 'React', 'Node.js', 'MongoDB', 'Express', 'HTML', 'CSS', 'Python', 'Git', 'SQL', 'REST API', 'TypeScript']
const suggestions = ['Add measurable outcomes to project descriptions.', 'Strengthen the professional summary with your target role.', 'Include links to relevant projects or a portfolio.']

const allowedOrigins = [...new Set([
  'https://resumeanalysis-pi.vercel.app',
  ...(process.env.CLIENT_ORIGIN || 'http://localhost:5173').split(',').map((origin) => origin.trim()).filter(Boolean),
])]
app.set('trust proxy', 1)
app.use(cors({ origin: (origin, callback) => { if (!origin || allowedOrigins.includes(origin)) return callback(null, true); callback(new Error('Origin is not allowed.')) } }))
app.use(express.json({ limit: '50kb' }))
app.use('/api', rateLimit({ windowMs: 15 * 60 * 1000, limit: 120, standardHeaders: true, legacyHeaders: false }))

app.get('/api/health', (_, response) => response.json({ status: 'ok', service: 'resume-review-api' }))

app.post('/api/auth/register', async (request, response) => {
  try {
    const { name, email, password } = request.body
    if (!name || !email || !password || password.length < 8) return response.status(400).json({ message: 'Name, email and a password of at least 8 characters are required.' })
    if (await User.exists({ email: email.toLowerCase() })) return response.status(409).json({ message: 'An account with this email already exists.' })
    const user = await User.create({ name, email, passwordHash: await hashPassword(password) })
    response.status(201).json({ token: createToken(user), user: publicUser(user) })
  } catch { response.status(500).json({ message: 'Unable to create the account.' }) }
})

app.post('/api/auth/login', async (request, response) => {
  const { email, password } = request.body
  const user = await User.findOne({ email: email?.toLowerCase() })
  if (!user || !(await comparePassword(password || '', user.passwordHash))) return response.status(401).json({ message: 'Invalid email or password.' })
  response.json({ token: createToken(user), user: publicUser(user) })
})

app.get('/api/auth/me', requireAuth, async (request, response) => {
  const user = await findUser(request.user.sub)
  if (!user) return response.status(401).json({ message: 'Account no longer exists.' })
  response.json({ user: publicUser(user) })
})

app.get('/api/analyses', requireAuth, async (request, response) => {
  const filter = request.user.role === 'admin' || request.user.role === 'reviewer' ? {} : { owner: request.user.sub }
  const analyses = await Analysis.find(filter).sort({ createdAt: -1 }).limit(50).populate('owner', 'name email')
  response.json({ analyses })
})

app.post('/api/analyze', requireAuth, allowRoles('candidate', 'reviewer', 'admin'), upload.single('resume'), async (request, response) => {
  if (!request.file) return response.status(400).json({ message: 'Please upload a PDF resume.' })
  try {
    const document = await pdf(request.file.buffer)
    const text = document.text.toLowerCase()
    const detectedSkills = skillCatalog.filter((skill) => text.includes(skill.toLowerCase()))
    const score = Math.min(100, Math.round(35 + (detectedSkills.length / skillCatalog.length) * 45 + (document.text.length > 700 ? 15 : 5)))
    const analysis = await Analysis.create({ owner: request.user.sub, fileName: request.file.originalname, score, pages: document.numpages, detectedSkills, missingSkills: skillCatalog.filter((skill) => !detectedSkills.includes(skill)).slice(0, 5), suggestions, extractedText: document.text })
    response.status(201).json({ analysis })
  } catch { response.status(422).json({ message: 'The PDF could not be read. Try exporting it again as a text-based PDF.' }) }
})

app.delete('/api/analyses/:id', requireAuth, async (request, response) => {
  const filter = request.user.role === 'admin' ? { _id: request.params.id } : { _id: request.params.id, owner: request.user.sub }
  const deleted = await Analysis.findOneAndDelete(filter)
  if (!deleted) return response.status(404).json({ message: 'Analysis not found.' })
  response.status(204).send()
})

mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/resume_review', { serverSelectionTimeoutMS: 10000 }).then(() => console.log('MongoDB connected')).catch((error) => console.error(`MongoDB connection failed: ${error.message}`))
app.listen(port, '0.0.0.0', () => console.log(`Resume Review API running on port ${port}`))
