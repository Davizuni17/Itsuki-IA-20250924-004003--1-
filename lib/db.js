import { Low } from 'lowdb'
import { JSONFile } from 'lowdb/node'
import { join, dirname } from 'path'
import { fileURLToPath } from 'url'

// Guardar siempre en la carpeta del proyecto, no en process.cwd()
const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)
const file = join(__dirname, '..', 'database.json')
export const DB_PATH = file
const adapter = new JSONFile(file)
export const db = new Low(adapter, { users: {}, chats: {}, stats: {}, settings: {} })

export async function loadDatabase() {
  await db.read()
  db.data ||= { users: {}, chats: {}, stats: {}, settings: {} }
  // Bind global.db to lowdb instance for consistency
  if (!global.db) global.db = db
  if (!global.db.data) global.db.data = db.data
  // Expose helpers globally if needed
  global.loadDatabase = loadDatabase
  global.saveDatabase = saveDatabase
}

export async function saveDatabase() {
  try {
    if (global.db && global.db.data) db.data = global.db.data
  } catch (e) { console.log('[DB] sync error:', e?.message || e) }
  try { await db.write() } catch (e) { console.log('[DB] write error:', e?.message || e) }
}
