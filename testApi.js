const http = require('http');

function postJson(path, payload) {
  return new Promise((resolve, reject) => {
    const data = JSON.stringify(payload);
    const req = http.request({
      hostname: 'localhost',
      port: 3000,
      path: path,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(data)
      }
    }, res => {
      let body = '';
      res.on('data', chunk => body += chunk);
      res.on('end', () => resolve(JSON.parse(body)));
    });
    req.on('error', reject);
    req.write(data);
    req.end();
  });
}

function getJson(path) {
  return new Promise((resolve, reject) => {
    http.get(`http://localhost:3000${path}`, res => {
      let body = '';
      res.on('data', chunk => body += chunk);
      res.on('end', () => resolve(JSON.parse(body)));
    }).on('error', reject);
  });
}

async function runTests() {
  console.log('Testing GET /api/data...');
  const init = await getJson('/api/data');
  console.log('Initial class count:', init.data.classes.length);

  console.log('Testing POST /api/classes (Creating JSS 2 Silver)...');
  const classRes = await postJson('/api/classes', {
    name: 'JSS TWO SILVER',
    category: 'JSS_1_3',
    session: '2024/2025',
    term: '1st Term',
    teacherName: 'MRS. ADEBAYO',
    rules: { ca1Max: 20, ca2Max: 20, examMax: 60, aggregateMode: 'template_broadsheet' }
  });
  console.log('Created class ID:', classRes.class.id);

  console.log('Testing POST /api/students (Bulk add 2 students)...');
  const stuRes = await postJson('/api/students', [
    { classId: classRes.class.id, name: 'BELLO FATIMAH', gender: 'F' },
    { classId: classRes.class.id, name: 'CHUKWUMA TOCHUKWU', gender: 'M' }
  ]);
  console.log('Total students now:', stuRes.students.length);

  console.log('Testing POST /api/reset-sample...');
  const resetRes = await postJson('/api/reset-sample', {});
  console.log('Reset complete. Sample student count:', resetRes.data.students.length);

  console.log('ALL API TESTS PASSED SUCCESSFULLY!');
}

runTests().catch(console.error);
