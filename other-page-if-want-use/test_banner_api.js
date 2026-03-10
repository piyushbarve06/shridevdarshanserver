const http = require('http');

// Test banner API endpoints
const testEndpoints = [
  {
    name: 'Get All Banners',
    path: '/api/banners',
    method: 'GET'
  },
  {
    name: 'Get Top Position Banners',
    path: '/api/banners/position/top',
    method: 'GET'
  }
];

// Make HTTP request
const makeRequest = (path, method = 'GET') => {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: 'localhost',
      port: 3001,
      path: path,
      method: method,
      headers: {
        'Content-Type': 'application/json',
      }
    };

    const req = http.request(options, (res) => {
      let data = '';

      res.on('data', (chunk) => {
        data += chunk;
      });

      res.on('end', () => {
        try {
          const jsonData = JSON.parse(data);
          resolve({
            statusCode: res.statusCode,
            data: jsonData
          });
        } catch (error) {
          resolve({
            statusCode: res.statusCode,
            data: data,
            error: 'Invalid JSON response'
          });
        }
      });
    });

    req.on('error', (error) => {
      reject(error);
    });

    req.end();
  });
};

// Test all endpoints
const testAllEndpoints = async () => {
  console.log('🧪 Testing Banner API Endpoints...\n');

  for (const endpoint of testEndpoints) {
    try {
      console.log(`📡 Testing: ${endpoint.name}`);
      console.log(`   URL: http://localhost:3001${endpoint.path}`);
      
      const response = await makeRequest(endpoint.path, endpoint.method);
      
      console.log(`   Status: ${response.statusCode}`);
      
      if (response.statusCode === 200) {
        console.log('   ✅ Success');
        if (response.data && response.data.data) {
          console.log(`   📊 Found ${response.data.data.length} banners`);
          response.data.data.forEach((banner, index) => {
            console.log(`      ${index + 1}. ${banner.title} (${banner.position})`);
          });
        }
      } else {
        console.log('   ❌ Failed');
        console.log(`   Error: ${response.data.message || 'Unknown error'}`);
      }
      
      console.log('');
    } catch (error) {
      console.log(`   ❌ Request failed: ${error.message}`);
      console.log('');
    }
  }
};

// Main function
const main = async () => {
  try {
    await testAllEndpoints();
    console.log('✅ API testing completed!');
  } catch (error) {
    console.error('❌ Testing failed:', error);
  }
};

// Run the test
main();