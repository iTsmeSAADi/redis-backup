const Redis = require('ioredis')

const redis = new Redis()

const connectIoRedis = async () => {
    try {
        await redis.set('key:key1', 'value1')
        const keyVal = await redis.get('key:key1')
        console.log(keyVal)
    } catch (error) {
        console.log(error)
    } finally {
        await redis.quit()
    }
}

connectIoRedis()