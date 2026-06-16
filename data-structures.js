const redis = require("redis");

const client = redis.createClient({
  host: "localhost",
  port: 6379,
});

client.on("error", (error) => console.log("redis error:", error));

const connectToRedis = async () => {
  try {
    await client.connect();

    // 1. redis string methods

    // store key:value pair
    await client.set("name", "Jane");
    // get the stored value by key
    const name = await client.get("name");
    console.log(name);

    // store a number of key count
    await client.set("count", "100");
    // increment count by 1
    await client.incr("count"); // inc by 1
    console.log(await client.get("count")); // 101
    await client.incr("count"); // inc by 1 again
    console.log(await client.get("count")); // 102

    // decrement count by 1
    await client.decr("count"); // dec by 1
    console.log(await client.get("count")); // 101
    await client.decr("count");
    console.log(await client.get("count")); // 100

    // store multiple values corresponding to their own keys
    await client.mSet([
      "username",
      "June",
      "userid",
      "user-01",
      "usernationality",
      "United States",
    ]);
    // get multiple values by their corresponding keys
    const [username, userid, usernationality] = await client.mGet([
      "username",
      "userid",
      "usernationality",
    ]);
    console.log(username, userid, usernationality); // June user-01 United States

    // 2. redis list methods

    // LPUSH -> push at the left side, 
    // RPUSH -> push at the right side, 
    // LRANGE -> retrieve from a certain range, 
    // LPOP -> remove from left side, 
    // RPOP -> remove from right side

    await client.lPush('notes', ['note 1', 'note 2', 'note 3'])
    const extractAllNotes = await client.lRange('notes', 0, -1)
    console.log(extractAllNotes)

    const firstNote = await client.lPop('notes')
    console.log(firstNote)

    // 3. redis set methods
    // SADD -> add data to the set,
    // SMEMBERS -> retrieve set memebers, 
    // SISMEMBER -> check if this member belongs to the set,
    // SREM -> remove member from the set

    await client.sAdd("members", ['member 1', 'member 2', 'member 3'])
    const setMembers = await client.sMembers("members")
    console.log(setMembers)

    const isMemberPartOfTheSet = await client.sIsMember('members', 'member 2') // retrieves 1 or 0 as true or false

    console.log(isMemberPartOfTheSet) // 1 -> because member 2 does exist in the set

    const removeMember = await client.sRem('members', 'member 3')
    console.log(removeMember)
    console.log(setMembers)

    // 4. redis sorted sets (included scores)
    // ZADD -> add set with score
    // ZRANGE -> retrieve sorted set 
    // ZRANK -> retrieve set with score
    // ZREM -> remove the sorted set element/elements

    // await client.zAdd("cart", [
    //     { score: 201, value: 'cart 1' }, // 3rd
    //     { score: 150, value: 'cart 3' }, // 1st
    //     { score: 110, value: 'cart 2' }, // 2nd
    // ])

    const getTopCartItems = await client.zRange("cart", 0, -1)
    console.log(getTopCartItems)

    const getCartItemsWithScores = await client.zRangeWithScores("cart", 0, -1)
    console.log(getCartItemsWithScores)

    const getCart2Rank = await client.zRank("cart", "cart 2") // 0 -> because cart 2 is top ranked.
    const getCart3Rank = await client.zRank("cart", "cart 3") // 1 -> because cart 3 is top 2nd ranked.
    const getCart1Rank = await client.zRank("cart", "cart 1") // 2 -> because cart 1 is top 3rd ranked.

    console.log(getCart2Rank, getCart3Rank, getCart1Rank) // 0 1 2

    const removeCartMember = await client.zRem("cart", "cart 3")
    console.log(removeCartMember) // retrieve 0 or 1 in case of false or true
    console.log(getTopCartItems)

    // 5. hashes -> store an object like key:value pairs under a single key
    // HSET -> sets up hash data
    // HGET -> retrieves single hash key 
    // HGETALL -> retrieve all key:value paired object set in hash

    // set hash data under a key (takes an object)
    await client.hSet('product:1', {
        name: "product 1",
        description: 'some description related to product 1',
        rating: '5'
    })

    // get single hash value
    const productDescription = await client.hGet('product:1', 'description')
    console.log(productDescription)

    // get all hash values (returns an object)
    const allProducts = await client.hGetAll('product:1')
    
    // delete an entry from hash object
    await client.hDel('product:1', 'rating')
    console.log(allProducts)
    
  } catch (error) {
    console.log("could not connect to redis", error);
  } finally {
    await client.quit();
  }
};

connectToRedis();
