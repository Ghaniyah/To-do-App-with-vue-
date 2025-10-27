import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import morgan from 'morgan'
import { PrismaClient } from '@prisma/client'
import jwt from 'jsonwebtoken'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()
const app = express()
const PORT = process.env.PORT || 4000
const JWT_SECRET = process.env.JWT_SECRET || 'change-me'

app.use(cors())
app.use(express.json())
app.use(morgan('dev'))

// Auth helpers
function signToken(user: { id: number; email: string }) {
  return jwt.sign({ sub: user.id, email: user.email }, JWT_SECRET, { expiresIn: '7d' })
}

function authMiddleware(req: any, res: any, next: any) {
  const header = req.headers.authorization || ''
  const token = header.startsWith('Bearer ') ? header.slice(7) : ''
  if (!token) return res.status(401).json({ message: 'Missing token' })
  try {
    const payload = jwt.verify(token, JWT_SECRET) as any
    req.userId = payload.sub
    next()
  } catch {
    return res.status(401).json({ message: 'Invalid token' })
  }
}

// Routes
app.post('/auth/register', async (req, res) => {
  try {
    const { email, password } = req.body || {}
    if (typeof email !== 'string' || typeof password !== 'string') {
      return res.status(400).json({ message: 'Invalid input: email and password are required' })
    }
    const trimmedEmail = email.trim().toLowerCase()
    if (!trimmedEmail || password.length < 6) {
      return res.status(400).json({ message: 'Invalid input: ensure valid email and password length >= 6' })
    }

    // Check for existing user
    const existing = await prisma.user.findUnique({ where: { email: trimmedEmail } })
    if (existing) {
      return res.status(409).json({ message: 'Email already in use' })
    }

    const hash = await bcrypt.hash(password, 10)
    const user = await prisma.user.create({ data: { email: trimmedEmail, passwordHash: hash } })

    return res.status(201).json({ id: user.id, email: user.email })
  } catch (err: any) {
    // Handle Prisma unique constraint just in case of race condition
    if (err?.code === 'P2002') {
      return res.status(409).json({ message: 'Email already in use' })
    }
    console.error('Register error:', err)
    return res.status(500).json({ message: 'Internal server error' })
  }
})

app.post('/auth/login', async (req, res) => {
  const { email, password } = req.body
  const user = await prisma.user.findUnique({ where: { email } })
  if (!user) return res.status(401).json({ message: 'Invalid credentials' })
  const valid = await bcrypt.compare(password, user.passwordHash)
  if (!valid) return res.status(401).json({ message: 'Invalid credentials' })
  const token = signToken({ id: user.id, email: user.email })
  return res.json({ token, user: { id: user.id, email: user.email } })
})

app.get('/todos', authMiddleware, async (req: any, res) => {
  const todos = await prisma.todo.findMany({ where: { userId: req.userId }, orderBy: { id: 'desc' } })
  res.json(todos)
})

app.post('/todos', authMiddleware, async (req: any, res) => {
  const { title } = req.body
  if (!title) return res.status(400).json({ message: 'Title required' })
  const todo = await prisma.todo.create({ data: { title, completed: false, userId: req.userId } })
  res.status(201).json(todo)
})

app.patch('/todos/:id', authMiddleware, async (req: any, res) => {
  const id = Number(req.params.id)
  const { completed, title } = req.body
  const current = await prisma.todo.findFirst({ where: { id, userId: req.userId } })
  if (!current) return res.status(404).json({ message: 'Not found' })
  const todo = await prisma.todo.update({ where: { id }, data: { completed, title } })
  res.json(todo)
})

app.delete('/todos/:id', authMiddleware, async (req: any, res) => {
  const id = Number(req.params.id)
  const current = await prisma.todo.findFirst({ where: { id, userId: req.userId } })
  if (!current) return res.status(404).json({ message: 'Not found' })
  await prisma.todo.delete({ where: { id } })
  res.status(204).send()
})

app.get('/', (_, res) => res.send('API OK'))

app.listen(PORT, () => {
  console.log(`API listening on http://localhost:${PORT}`)
})
