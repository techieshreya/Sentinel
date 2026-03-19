const url = 'http://localhost:3002/refund';

async function executeTest() {
  console.log('Fired 10 concurrent identical refund requests...');
  
  const promises = [];
  for (let i = 0; i < 10; i++) {
    // Exact same transaction details to trigger the Redis lock
    const req = fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        transactionId: '123e4567-e89b-12d3-a456-426614174000',
        amount: 500,
        userId: 'user_123'
      })
    }).then(async res => {
      const text = await res.text();
      console.log(`[Status: ${res.status}] ${text.substring(0, 100)}`);
    });
    promises.push(req);
  }
  
  await Promise.all(promises);
  console.log('Test complete. You should see one 202 and nine 429s.');
}

executeTest();
