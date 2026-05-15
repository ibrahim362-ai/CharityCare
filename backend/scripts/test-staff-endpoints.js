const axios = require('axios');

const API_URL = 'http://localhost:8000/api/v1';

// Test credentials
const ADMIN_EMAIL = 'ibrahimkamil362@gmail.com';
const ADMIN_PASSWORD = '123123';

let adminToken = '';
let staffToken = '';
let staffId = '';
let staffUsername = '';
let staffPassword = '';

async function testAdminLogin() {
  console.log('\n📝 Test 1: Admin Login');
  console.log('='.repeat(60));
  
  try {
    const response = await axios.post(`${API_URL}/auth/login`, {
      email: ADMIN_EMAIL,
      password: ADMIN_PASSWORD
    });
    
    // Check different possible token locations
    adminToken = response.data.token || response.data.data?.token;
    
    if (!adminToken) {
      console.error('❌ No token in response:', JSON.stringify(response.data, null, 2));
      return false;
    }
    
    console.log('✅ Admin login successful');
    console.log(`   Token: ${adminToken.substring(0, 20)}...`);
    return true;
  } catch (error) {
    console.error('❌ Admin login failed:', error.response?.data?.message || error.message);
    console.error('   Response:', JSON.stringify(error.response?.data, null, 2));
    return false;
  }
}

async function testRegisterStaff() {
  console.log('\n📝 Test 2: Register Staff');
  console.log('='.repeat(60));
  
  try {
    const response = await axios.post(`${API_URL}/admin/staff`, {
      name: 'Test Staff Member',
      email: `test.staff.${Date.now()}@example.com`,
      phone: '+251911111111',
      role: 'caregiver',
      id_number: 'TEST001',
      emergency_contact: '+251922222222',
      address: 'Test Address'
    }, {
      headers: { Authorization: `Bearer ${adminToken}` }
    });
    
    staffId = response.data.data.id;
    staffUsername = response.data.data.username;
    staffPassword = response.data.data.password;
    
    console.log('✅ Staff registered successfully');
    console.log(`   ID: ${staffId}`);
    console.log(`   Username: ${staffUsername}`);
    console.log(`   Password: ${staffPassword}`);
    return true;
  } catch (error) {
    console.error('❌ Staff registration failed:', error.response?.data?.message || error.message);
    return false;
  }
}

async function testGetAllStaff() {
  console.log('\n📝 Test 3: Get All Staff');
  console.log('='.repeat(60));
  
  try {
    const response = await axios.get(`${API_URL}/admin/staff`, {
      headers: { Authorization: `Bearer ${adminToken}` }
    });
    
    console.log('✅ Get all staff successful');
    console.log(`   Total staff: ${response.data.data.length}`);
    return true;
  } catch (error) {
    console.error('❌ Get all staff failed:', error.response?.data?.message || error.message);
    return false;
  }
}

async function testGetStaffById() {
  console.log('\n📝 Test 4: Get Staff by ID');
  console.log('='.repeat(60));
  
  try {
    const response = await axios.get(`${API_URL}/admin/staff/${staffId}`, {
      headers: { Authorization: `Bearer ${adminToken}` }
    });
    
    console.log('✅ Get staff by ID successful');
    console.log(`   Name: ${response.data.data.name}`);
    console.log(`   Role: ${response.data.data.role}`);
    return true;
  } catch (error) {
    console.error('❌ Get staff by ID failed:', error.response?.data?.message || error.message);
    return false;
  }
}

async function testStaffLogin() {
  console.log('\n📝 Test 5: Staff Login');
  console.log('='.repeat(60));
  
  try {
    const response = await axios.post(`${API_URL}/staff/login`, {
      username: staffUsername,
      password: staffPassword
    });
    
    staffToken = response.data.data.token;
    console.log('✅ Staff login successful');
    console.log(`   Token: ${staffToken.substring(0, 20)}...`);
    return true;
  } catch (error) {
    console.error('❌ Staff login failed:', error.response?.data?.message || error.message);
    return false;
  }
}

async function testGetStaffProfile() {
  console.log('\n📝 Test 6: Get Staff Profile');
  console.log('='.repeat(60));
  
  try {
    const response = await axios.get(`${API_URL}/staff/profile`, {
      headers: { Authorization: `Bearer ${staffToken}` }
    });
    
    console.log('✅ Get staff profile successful');
    console.log(`   Name: ${response.data.data.name}`);
    console.log(`   Email: ${response.data.data.email}`);
    return true;
  } catch (error) {
    console.error('❌ Get staff profile failed:', error.response?.data?.message || error.message);
    return false;
  }
}

async function testResetPassword() {
  console.log('\n📝 Test 7: Reset Staff Password');
  console.log('='.repeat(60));
  
  try {
    const response = await axios.put(`${API_URL}/admin/staff/${staffId}/reset-password`, {}, {
      headers: { Authorization: `Bearer ${adminToken}` }
    });
    
    console.log('✅ Reset password successful');
    console.log(`   New password: ${response.data.data.password}`);
    return true;
  } catch (error) {
    console.error('❌ Reset password failed:', error.response?.data?.message || error.message);
    return false;
  }
}

async function testDeleteStaff() {
  console.log('\n📝 Test 8: Delete Staff');
  console.log('='.repeat(60));
  
  try {
    await axios.delete(`${API_URL}/admin/staff/${staffId}`, {
      headers: { Authorization: `Bearer ${adminToken}` }
    });
    
    console.log('✅ Delete staff successful');
    return true;
  } catch (error) {
    console.error('❌ Delete staff failed:', error.response?.data?.message || error.message);
    return false;
  }
}

async function runTests() {
  console.log('\n' + '='.repeat(60));
  console.log('🧪 STAFF SYSTEM API TESTS');
  console.log('='.repeat(60));
  
  const results = {
    passed: 0,
    failed: 0
  };
  
  // Run tests sequentially
  if (await testAdminLogin()) results.passed++; else results.failed++;
  if (await testRegisterStaff()) results.passed++; else results.failed++;
  if (await testGetAllStaff()) results.passed++; else results.failed++;
  if (await testGetStaffById()) results.passed++; else results.failed++;
  if (await testStaffLogin()) results.passed++; else results.failed++;
  if (await testGetStaffProfile()) results.passed++; else results.failed++;
  if (await testResetPassword()) results.passed++; else results.failed++;
  if (await testDeleteStaff()) results.passed++; else results.failed++;
  
  // Summary
  console.log('\n' + '='.repeat(60));
  console.log('📊 TEST SUMMARY');
  console.log('='.repeat(60));
  console.log(`✅ Passed: ${results.passed}`);
  console.log(`❌ Failed: ${results.failed}`);
  console.log(`📈 Success Rate: ${((results.passed / (results.passed + results.failed)) * 100).toFixed(1)}%`);
  console.log('='.repeat(60) + '\n');
  
  process.exit(results.failed > 0 ? 1 : 0);
}

// Run tests
runTests().catch(error => {
  console.error('\n❌ Test suite failed:', error);
  process.exit(1);
});
