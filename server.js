const redis = require('redis')

const client = redis.createClient({
    host: 'localhost',
    port: 6379 // 
})

client.on('error', error => console.log('Redis error:', error))

async function connectRedis() {
    try {
        await client.connect()
        console.log('Connected to redis')
        await client.set("key", "Jane")
        await client.del('key')
        const extract = await client.get("key")
        await client.set('count', '100')
        await client.incr('count')
        console.log(await client.get('count'))
        await client.set('key', 'June')
        console.log(await client.get('key'))
        await client.decr('count')
        await client.decr('count')
        await client.decr('count')
        console.log(await client.decr('count'))
    } catch (error) {
        console.log('Error connecting to redis:', error)
    } finally {
        await client.quit()
    }
}


connectRedis()
