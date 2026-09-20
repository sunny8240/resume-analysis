import mongoose from 'mongoose'

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 80 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true },
  role: { type: String, enum: ['candidate', 'reviewer', 'admin'], default: 'candidate' },
}, { timestamps: true })

const analysisSchema = new mongoose.Schema({
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  fileName: { type: String, required: true },
  score: { type: Number, required: true, min: 0, max: 100 },
  pages: Number,
  detectedSkills: [String],
  missingSkills: [String],
  suggestions: [String],
  extractedText: { type: String, select: false },
}, { timestamps: true })

export const User = mongoose.model('User', userSchema)
export const Analysis = mongoose.model('Analysis', analysisSchema)
