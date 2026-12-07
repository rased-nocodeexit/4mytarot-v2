/**
 * Starts a persistent local MongoDB for development (no Docker needed): it reuses the
 * mongod binary that mongodb-memory-server downloads, with data in ./.data/db.
 * Usage: npm run db:local   (then MONGODB_URI=mongodb://127.0.0.1:27017)
 */
import { spawn } from 'node:child_process'
import { mkdirSync } from 'node:fs'
import { resolve } from 'node:path'
import { MongoBinary } from 'mongodb-memory-server-core'

const dbPath = resolve('.data/db')
mkdirSync(dbPath, { recursive: true })
const binary = await MongoBinary.getPath()
console.log(`mongod: ${binary}\ndata:   ${dbPath}`)
const child = spawn(binary, ['--dbpath', dbPath, '--port', process.env.MONGO_PORT ?? '27017', '--bind_ip', '127.0.0.1'], {
  stdio: 'inherit',
})
child.on('exit', (code) => process.exit(code ?? 0))
