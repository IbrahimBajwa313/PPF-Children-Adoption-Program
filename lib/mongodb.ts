import { MongoClient, ServerApiVersion } from "mongodb"

declare global {
  // eslint-disable-next-line no-var
  var _mongoClientPromise: Promise<MongoClient> | undefined
}

const uri = process.env.MONGODB_URI
const dbName = process.env.MONGODB_DB

if (!uri || !dbName) {
  throw new Error(
    "Missing MongoDB configuration. Please set MONGODB_URI and MONGODB_DB in your project Environment Variables.",
  )
}

let clientPromise = global._mongoClientPromise
if (!clientPromise) {
  const client = new MongoClient(uri, {
    serverApi: {
      version: ServerApiVersion.v1,
      strict: true,
      deprecationErrors: true,
    },
  })
  clientPromise = client.connect()
  global._mongoClientPromise = clientPromise
}

export async function getDb() {
  const client = await clientPromise!
  return client.db(dbName)
}

export async function getCollection<T>(name: string) {
  const db = await getDb()
  return db.collection<T>(name)
}
