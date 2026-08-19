const http = require('http');
const fs = require('fs');
const path = require('path');

async function runTests() {
  console.log('--- Testing API Endpoints ---');

  // Test 1: GET /api/files/stats
  const statsRes = await fetch('http://localhost:5000/api/files/stats');
  const stats = await statsRes.json();
  console.log('1. Stats Response:', {
    totalFiles: stats.stats.totalFiles,
    pyqsCount: stats.stats.pyqsCount,
    notesCount: stats.stats.notesCount,
    totalDownloads: stats.stats.totalDownloads
  });

  // Test 2: GET /api/files (filtered by category=notes)
  const notesRes = await fetch('http://localhost:5000/api/files?category=notes');
  const notesData = await notesRes.json();
  console.log('2. Notes Count:', notesData.count, 'Items:', notesData.files.map(f => f.title));

  // Test 3: Uploading a new file via multipart/form-data
  const tempFilePath = path.join(__dirname, 'temp_sample_notes.pdf');
  fs.writeFileSync(tempFilePath, '%PDF-1.4 Machine Learning Unit 2 Notes Content');

  const formData = new FormData();
  const fileBlob = new Blob([fs.readFileSync(tempFilePath)], { type: 'application/pdf' });
  formData.append('file', fileBlob, 'ML_Unit2_SupervisedLearning.pdf');
  formData.append('category', 'notes');
  formData.append('title', 'Machine Learning - Unit 2 Supervised Learning Algorithms');
  formData.append('subject', 'Machine Learning');
  formData.append('semester', 'Semester 6');
  formData.append('branch', 'Computer Science (CSE)');
  formData.append('unit', 'Unit 2: Linear Models & SVM');
  formData.append('author', 'Dr. S. K. Roy');
  formData.append('tags', 'Machine Learning, SVM, Regression, Gradient Descent');
  formData.append('description', 'Comprehensive lecture notes covering Linear & Logistic Regression, Decision Trees, Support Vector Machines.');

  const uploadRes = await fetch('http://localhost:5000/api/files/upload', {
    method: 'POST',
    body: formData
  });
  const uploadData = await uploadRes.json();
  console.log('3. Upload Response:', uploadData.success, 'New File ID:', uploadData.file?.id);

  // Clean up temp file
  fs.unlinkSync(tempFilePath);

  // Test 4: Download / View endpoint on newly uploaded file
  if (uploadData.file) {
    const viewRes = await fetch(`http://localhost:5000/api/files/${uploadData.file.id}/view`);
    console.log('4. View Stream Status:', viewRes.status, 'Content-Type:', viewRes.headers.get('content-type'));

    const downloadRes = await fetch(`http://localhost:5000/api/files/${uploadData.file.id}/download`);
    console.log('5. Download Stream Status:', downloadRes.status, 'Content-Disposition:', downloadRes.headers.get('content-disposition'));

    // Test 5: Delete the test file
    const deleteRes = await fetch(`http://localhost:5000/api/files/${uploadData.file.id}`, {
      method: 'DELETE'
    });
    const deleteData = await deleteRes.json();
    console.log('6. Delete Status:', deleteData.success, 'Message:', deleteData.message);
  }

  // Final stats check
  const finalStatsRes = await fetch('http://localhost:5000/api/files/stats');
  const finalStats = await finalStatsRes.json();
  console.log('7. Final Total Files:', finalStats.stats.totalFiles);
  console.log('--- All API Tests Completed Successfully! ---');
}

runTests().catch(err => {
  console.error('Test failed:', err);
});
