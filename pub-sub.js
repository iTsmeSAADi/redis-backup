const { createClient } = require("redis");

const client = createClient({
  host: "localhost",
  port: 6379,
});

client.on("error", (error) => console.log("Redis error:", error));

const connectRedis = async () => {
  try {
    await client.connect();
    const subscriber = client.duplicate()

    await subscriber.connect()

    await subscriber.subscribe('test', (message, channel) => {
        console.log(`received message on channel ${channel}: ${message}`)
    })

    await client.publish('test', '01 message from publisher')
    await client.publish('test', '02 another message from publisher')

    await new Promise((resolve) => setTimeout(resolve, 1000))
    await subscriber.unsubscribe('test')
    await subscriber.quit()

    // pipelines (send multiple commands in a batch) 
    // transactions (execute multiple commands as a single unit)

    // create instance for multiple command execution
    const multi = client.multi()

    // create key:value pairs in batch
    multi.set('key-transaction1', 'value1')
    multi.set('key-transaction2', 'value2')
    multi.get('key-transaction1')
    multi.get('key-transaction2')

    // execute the batch of multiple key:value pairs at once
    const executeMultipleCommands = await multi.exec()

    console.log(executeMultipleCommands) // [ 'OK', 'OK', 'value1', 'value2' ]

    // name the same process as pipeline

    const pipeline = client.multi()

    pipeline.set('key:pipeline1', 'value1')
    pipeline.set('key:pipeline2', 'value2')

    pipeline.get('key:pipeline1')
    pipeline.get('key:pipeline2')

    const executePipeline = await pipeline.exec()
    console.log(executePipeline)

    // batch data operation

    const operationPipeline = client.multi()

    for(let i = 0; i<= 1000; i++) {
      operationPipeline.set(`key:user${i}`, `User Action${i}`)
    }

    const executeOperationalPipeline = await operationPipeline.exec()
    console.log(executeOperationalPipeline)

    // transactions example using pipelines

    const transactionPipeline = client.multi()

    transactionPipeline.decrBy('account:123:balance', 500) // send 
    transactionPipeline.incrBy('account:456:balance', 100) // receive

    const executeTransactionPipeline = await transactionPipeline.exec()
    console.log(executeTransactionPipeline)

    // carts example using pipelines (hashmap)

    const cartPipeline = client.multi()
    cartPipeline.hIncrBy("mycart", "item_count", 1)
    cartPipeline.hIncrBy("mycart", "item_price", 100)
    const executeCartPipeline = await cartPipeline.exec()
    console.log(executeCartPipeline)

    // pipeline vs no pipeline execution (time comparison)

    console.time('No pipeline')
    for(let i = 0; i<= 1000; i++) {
      await client.set(`nopipeline:test${i}`, `nopipelineValue${i}`) // 78.882ms
    }

    console.timeEnd('No pipeline')

    console.time('Pipeline included')
    const pipelineTime = client.multi()
    for(let i = 0; i <= 1000; i++) {
      pipelineTime.set(`pipeline:test${i}`, `pipelineValue${i}`) // 0.53ms
    }
    console.timeEnd('Pipeline included')




  } catch (error) {
  } finally {
    await client.quit();
  }
};

connectRedis();
