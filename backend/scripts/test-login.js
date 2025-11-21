const fetch = require('node-fetch');

async function testLogin() {
  try {
    console.log('Testing login endpoint...\n');
    
    const response = await fetch('http://localhost:5001/api/auth/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: 'vibhagothe4@gmail.com',
        password: 'test123'
      })
    });

    const data = await response.json();
    
    console.log('Status:', response.status);
    console.log('Response:', JSON.stringify(data, null, 2));
    
    if (data.success) {
      console.log('\n✅ Login successful!');
      console.log('Token:', data.token.substring(0, 20) + '...');
    } else {
      console.log('\n❌ Login failed:', data.message);
    }
  } catch (error) {
    console.error('Error:', error.message);
  }
}

testLogin();

