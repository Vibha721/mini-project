const fetch = require('node-fetch');

async function testLogin() {
  const email = '1by23cs265@bmsit.in';
  const password = 'test123';
  
  console.log('Testing login for:', email);
  console.log('Password:', password);
  console.log('URL: http://localhost:5001/api/auth/login\n');
  
  try {
    const response = await fetch('http://localhost:5001/api/auth/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email, password })
    });

    console.log('Response Status:', response.status);
    console.log('Response Headers:', Object.fromEntries(response.headers.entries()));
    
    const text = await response.text();
    console.log('Response Body:', text);
    
    try {
      const data = JSON.parse(text);
      if (data.success) {
        console.log('\n✅ Login successful!');
        console.log('Token:', data.token.substring(0, 30) + '...');
      } else {
        console.log('\n❌ Login failed:', data.message);
      }
    } catch (e) {
      console.log('\n❌ Response is not JSON');
    }
  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

testLogin();


