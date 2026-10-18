const GradingEngine = require('./public/js/gradingEngine');
const SampleData = require('./public/js/sampleData');

const dataset = SampleData.getInitialDataset();
const sampleClass = dataset.classes[0];
const subjects = dataset.subjects;
const students = dataset.students;
const scores = dataset.scores;

console.log('--- TESTING GRADING & BROADSHEET ENGINE ---');
console.log(`Class: ${sampleClass.name} (${sampleClass.term})`);

const evaluated = students.map(st => {
  return GradingEngine.evaluateStudent(st, subjects, scores[st.id] || {}, sampleClass);
});

const rankedResult = GradingEngine.rankClassResults(evaluated, 'percentage');

console.log('\nTop 10 Students Ranked by Percentage:');
rankedResult.students.slice(0, 10).forEach(s => {
  console.log(`${s.positionFormatted.padEnd(5)} | ${s.name.padEnd(25)} | Subjs: ${s.offeredCount} | 2ndTerm: ${s.currentTermTotal} | 1stTerm: ${s.term1Total || '-'} | Avg: ${s.cumulativeAverage} | %: ${s.percentage}% | Grade: ${s.grade} | Remark: ${s.remark}`);
});

console.log('\nBottom 5 Students:');
rankedResult.students.slice(-5).forEach(s => {
  console.log(`${s.positionFormatted.padEnd(5)} | ${s.name.padEnd(25)} | Subjs: ${s.offeredCount} | 2ndTerm: ${s.currentTermTotal} | 1stTerm: ${s.term1Total || '-'} | Avg: ${s.cumulativeAverage} | %: ${s.percentage}% | Grade: ${s.grade} | Remark: ${s.remark}`);
});

console.log('\nClass Statistics:', rankedResult.stats);
