/**
 * Nigerian Grading and Broadsheet Calculation Engine
 * Supports JSS 1 - 3 (Primary Focus), with extensible configurations for
 * Nursery, Basic 1 - 3, Basic 4 - 5, and SSS 1 - 3 (Science, Art, Commercial).
 */

(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.GradingEngine = factory();
  }
})(typeof self !== 'undefined' ? self : this, function () {

  // Category constants
  const CATEGORIES = {
    NURSERY: {
      id: 'NURSERY',
      name: 'Nursery / Early Years',
      description: 'Foundational developmental evaluation',
      active: false
    },
    BASIC_1_3: {
      id: 'BASIC_1_3',
      name: 'Basic 1 - 3 (Lower Primary)',
      description: 'Lower primary basic education curriculum',
      active: false
    },
    BASIC_4_5: {
      id: 'BASIC_4_5',
      name: 'Basic 4 - 5 (Upper Primary)',
      description: 'Upper primary continuous assessment',
      active: false
    },
    JSS_1_3: {
      id: 'JSS_1_3',
      name: 'JSS 1 - 3 (Junior Secondary)',
      description: 'Universal Basic Education (UBE) 9-year curriculum • Active Engine',
      active: true
    },
    SSS_SCIENCE: {
      id: 'SSS_SCIENCE',
      name: 'SS 1 - 3 (Science)',
      description: 'Senior Secondary STEM division (WAEC/NECO)',
      active: false
    },
    SSS_ART: {
      id: 'SSS_ART',
      name: 'SS 1 - 3 (Arts & Humanities)',
      description: 'Senior Secondary Arts division (WAEC/NECO)',
      active: false
    },
    SSS_COMMERCIAL: {
      id: 'SSS_COMMERCIAL',
      name: 'SS 1 - 3 (Commercial / Business)',
      description: 'Senior Secondary Commercial division (WAEC/NECO)',
      active: false
    }
  };

  // Standard Broadsheet Scale for JSS (mirrors Nigerian school template)
  const JSS_BROADSHEET_SCALE = [
    { min: 90, max: 100,   grade: 'A', remark: 'EXCELLENT', color: '#16a34a', bg: '#dcfce7' },
    { min: 70, max: 89.99, grade: 'B', remark: 'VERY GOOD', color: '#2563eb', bg: '#dbeafe' },
    { min: 50, max: 69.99, grade: 'C', remark: 'GOOD',      color: '#d97706', bg: '#fef3c7' },
    { min: 40, max: 49.99, grade: 'D', remark: 'PASS',      color: '#ea580c', bg: '#ffedd5' },
    { min: 0,  max: 39.99, grade: 'F', remark: 'FAIL',      color: '#dc2626', bg: '#fee2e2' }
  ];

  // Standard WAEC 9-point scale
  const WAEC_SCALE = [
    { min: 75, max: 100,   grade: 'A1', remark: 'DISTINCTION', color: '#16a34a', bg: '#dcfce7' },
    { min: 70, max: 74.99, grade: 'B2', remark: 'VERY GOOD',   color: '#2563eb', bg: '#dbeafe' },
    { min: 65, max: 69.99, grade: 'B3', remark: 'GOOD',        color: '#3b82f6', bg: '#eff6ff' },
    { min: 60, max: 64.99, grade: 'C4', remark: 'CREDIT',      color: '#059669', bg: '#ecfdf5' },
    { min: 55, max: 59.99, grade: 'C5', remark: 'CREDIT',      color: '#10b981', bg: '#f0fdf4' },
    { min: 50, max: 54.99, grade: 'C6', remark: 'CREDIT',      color: '#d97706', bg: '#fef3c7' },
    { min: 45, max: 49.99, grade: 'D7', remark: 'PASS',        color: '#ea580c', bg: '#ffedd5' },
    { min: 40, max: 44.99, grade: 'E8', remark: 'PASS',        color: '#f97316', bg: '#fff7ed' },
    { min: 0,  max: 39.99, grade: 'F9', remark: 'FAIL',        color: '#dc2626', bg: '#fee2e2' }
  ];

  // Primary School Scale
  const PRIMARY_SCALE = [
    { min: 80, max: 100,   grade: 'A', remark: 'EXCELLENT', color: '#16a34a', bg: '#dcfce7' },
    { min: 70, max: 79.99, grade: 'B', remark: 'VERY GOOD', color: '#2563eb', bg: '#dbeafe' },
    { min: 60, max: 69.99, grade: 'C', remark: 'GOOD',      color: '#d97706', bg: '#fef3c7' },
    { min: 50, max: 59.99, grade: 'D', remark: 'PASS',      color: '#ea580c', bg: '#ffedd5' },
    { min: 0,  max: 49.99, grade: 'E', remark: 'NEEDS IMPROVEMENT', color: '#dc2626', bg: '#fee2e2' }
  ];

  // Default Subject List for JSS 1 - 3
  const DEFAULT_JSS_SUBJECTS = [
    { id: 'subj-1',  name: 'ENGLISH LANGUAGE', code: 'ENG' },
    { id: 'subj-2',  name: 'LITERATURE', code: 'LIT' },
    { id: 'subj-3',  name: 'MATHEMATICS', code: 'MTH' },
    { id: 'subj-4',  name: 'BASIC SCIENCE', code: 'BSC' },
    { id: 'subj-5',  name: 'BASIC TECHNOLOGY', code: 'BTC' },
    { id: 'subj-6',  name: 'COMPUTER SCIENCE', code: 'COM' },
    { id: 'subj-7',  name: 'P.H.E', code: 'PHE' },
    { id: 'subj-8',  name: 'HOME ECONOMICS', code: 'HEC' },
    { id: 'subj-9',  name: 'AGRIC.SCIENCE', code: 'AGR' },
    { id: 'subj-10', name: 'C.R.S', code: 'CRS' },
    { id: 'subj-11', name: 'SOCIAL STUDIES', code: 'SOS' },
    { id: 'subj-12', name: 'CIVIC EDUCATION', code: 'CIV' },
    { id: 'subj-13', name: 'SECURITY EDUCATION', code: 'SEC' },
    { id: 'subj-14', name: 'BUSINESS STUDIES', code: 'BUS' },
    { id: 'subj-15', name: 'HISTORY', code: 'HIS' },
    { id: 'subj-16', name: 'YORUBA', code: 'YOR' },
    { id: 'subj-17', name: 'FRENCH', code: 'FRE' }
  ];

  // Grade calculator
  function calculateGrade(scoreValue, system = 'JSS_BROADSHEET') {
    const score = Number(scoreValue) || 0;
    let scale = JSS_BROADSHEET_SCALE;
    if (system === 'WAEC') scale = WAEC_SCALE;
    else if (system === 'PRIMARY') scale = PRIMARY_SCALE;

    const match = scale.find(s => score >= s.min && score <= s.max);
    return match || { grade: (system === 'WAEC' ? 'F9' : 'F'), remark: 'FAIL', color: '#dc2626', bg: '#fee2e2' };
  }

  // Position ordinal formatter: 1 -> "1st", 2 -> "2nd", 3 -> "3rd", 21 -> "21st"
  function formatPosition(pos) {
    if (!pos && pos !== 0) return '-';
    const n = Number(pos);
    if (isNaN(n) || n <= 0) return '-';
    const s = ['th', 'st', 'nd', 'rd'];
    const v = n % 100;
    return n + (s[(v - 20) % 10] || s[v] || s[0]);
  }

  // Calculate single subject scores
  function calculateSubjectScore(rawScores = {}, rules = { ca1Max: 20, ca2Max: 20, examMax: 60 }) {
    const ca1Raw = rawScores.ca1;
    const ca2Raw = rawScores.ca2;
    const examRaw = rawScores.exam;

    // Check if exempt (all fields null, undefined or empty string, or explicitly marked)
    const isBlank = (ca1Raw === undefined || ca1Raw === null || ca1Raw === '') &&
                    (ca2Raw === undefined || ca2Raw === null || ca2Raw === '') &&
                    (examRaw === undefined || examRaw === null || examRaw === '');

    if (rawScores.isExempt || isBlank) {
      return {
        ca1: null,
        ca2: null,
        caTotal: null,
        exam: null,
        total: null,
        isExempt: true,
        grade: '-',
        remark: 'EXEMPT',
        color: '#6b7280',
        bg: '#f3f4f6'
      };
    }

    const ca1 = ca1Raw !== '' && ca1Raw !== null && ca1Raw !== undefined ? Number(ca1Raw) : 0;
    const ca2 = ca2Raw !== '' && ca2Raw !== null && ca2Raw !== undefined ? Number(ca2Raw) : 0;
    const exam = examRaw !== '' && examRaw !== null && examRaw !== undefined ? Number(examRaw) : 0;

    const caTotal = ca1 + ca2;
    const total = caTotal + exam;
    const gradeObj = calculateGrade(total, rules.gradingSystem || 'JSS_BROADSHEET');

    return {
      ca1,
      ca2,
      caTotal,
      exam,
      total,
      isExempt: false,
      grade: gradeObj.grade,
      remark: gradeObj.remark,
      color: gradeObj.color,
      bg: gradeObj.bg
    };
  }

  /**
   * Process a student's full terminal and aggregate results.
   * Handles 1st Term (no aggregate), 2nd Term (aggregate of 1st & 2nd),
   * and 3rd Term (aggregate of 1st, 2nd, and 3rd).
   */
  function evaluateStudent(student, subjects, scoresForStudent = {}, classConfig = {}) {
    const rules = Object.assign({
      ca1Max: 20,
      ca2Max: 20,
      examMax: 60,
      aggregateMode: 'template_broadsheet' // 'template_broadsheet' uses term % while showing cumulative average, or 'pure_cumulative'
    }, classConfig.rules || {});

    const term = classConfig.term || '2nd Term';
    const gradingSystem = classConfig.gradingSystem || 'JSS_BROADSHEET';

    let currentTermTotal = 0;
    let offeredCount = 0;
    const subjectBreakdown = [];

    subjects.forEach(subject => {
      const raw = scoresForStudent[subject.id] || {};
      const calculated = calculateSubjectScore(raw, { ...rules, gradingSystem });

      if (!calculated.isExempt) {
        currentTermTotal += calculated.total;
        offeredCount += 1;
      }

      subjectBreakdown.push({
        subjectId: subject.id,
        subjectName: subject.name,
        subjectCode: subject.code,
        ...calculated
      });
    });

    const maxPossibleCurrent = offeredCount * ((rules.ca1Max || 20) + (rules.ca2Max || 20) + (rules.examMax || 60));

    // Term 1 carryover
    const term1Total = student.term1Total !== undefined && student.term1Total !== null && student.term1Total !== ''
      ? Number(student.term1Total)
      : null;

    // Term 2 carryover (for 3rd term)
    const term2Total = student.term2Total !== undefined && student.term2Total !== null && student.term2Total !== ''
      ? Number(student.term2Total)
      : null;

    let cumulativeAverage = null;
    let percentage = 0;
    let termPercentage = offeredCount > 0 ? Number(((currentTermTotal / offeredCount)).toFixed(2)) : 0;

    if (term === '1st Term') {
      // 1st Term: No aggregate, only 1st term
      cumulativeAverage = currentTermTotal;
      percentage = termPercentage;
    } else if (term === '2nd Term') {
      // 2nd Term: Aggregate of 1st and 2nd term
      if (term1Total !== null && !isNaN(term1Total)) {
        cumulativeAverage = Math.round((currentTermTotal + term1Total) / 2);
      } else {
        // If 1st term is not provided (e.g., student 5 Anthony Bright), fallback to current term
        cumulativeAverage = currentTermTotal;
      }

      if (rules.aggregateMode === 'pure_cumulative') {
        percentage = offeredCount > 0 ? Number((cumulativeAverage / offeredCount).toFixed(2)) : 0;
      } else {
        // In the attached template: % column is 2nd Term percentage (e.g. Yusuf Hassan: 1492 / 16 = 93.25%)
        percentage = termPercentage;
      }
    } else if (term === '3rd Term') {
      // 3rd Term: Aggregate of 1st, 2nd, and 3rd terms
      const t1 = term1Total !== null ? term1Total : currentTermTotal;
      const t2 = term2Total !== null ? term2Total : currentTermTotal;
      cumulativeAverage = Math.round((t1 + t2 + currentTermTotal) / 3);

      if (rules.aggregateMode === 'pure_cumulative') {
        percentage = offeredCount > 0 ? Number((cumulativeAverage / offeredCount).toFixed(2)) : 0;
      } else {
        percentage = termPercentage;
      }
    }

    const overallGrade = calculateGrade(percentage, gradingSystem);

    return {
      studentId: student.id,
      name: student.name,
      admissionNo: student.admissionNo || `STU-${student.id.toString().slice(-4)}`,
      gender: student.gender || 'M',
      offeredCount,
      currentTermTotal,
      maxPossibleCurrent,
      term1Total,
      term2Total,
      cumulativeAverage,
      termPercentage,
      percentage,
      grade: overallGrade.grade,
      remark: overallGrade.remark,
      gradeColor: overallGrade.color,
      gradeBg: overallGrade.bg,
      subjectBreakdown,
      teacherRemark: getTeacherRemark(percentage, student.name),
      principalRemark: getPrincipalRemark(percentage)
    };
  }

  // Ranking calculation
  function rankClassResults(evaluatedStudents, rankKey = 'percentage') {
    // Sort descending by rankKey (and secondary tiebreaker by currentTermTotal)
    const sorted = [...evaluatedStudents].sort((a, b) => {
      const diff = (Number(b[rankKey]) || 0) - (Number(a[rankKey]) || 0);
      if (Math.abs(diff) > 0.0001) return diff;
      return (Number(b.currentTermTotal) || 0) - (Number(a.currentTermTotal) || 0);
    });

    let currentRank = 1;
    const ranked = sorted.map((student, index) => {
      if (index > 0) {
        const prevScore = Number(sorted[index - 1][rankKey]) || 0;
        const currScore = Number(student[rankKey]) || 0;
        if (currScore < prevScore) {
          currentRank = index + 1;
        }
      }
      return {
        ...student,
        position: currentRank,
        positionFormatted: formatPosition(currentRank)
      };
    });

    // Calculate class summary statistics
    const count = ranked.length;
    const totalPercentages = ranked.reduce((acc, s) => acc + (s.percentage || 0), 0);
    const classAverage = count > 0 ? Number((totalPercentages / count).toFixed(2)) : 0;
    const highestPercentage = count > 0 ? Math.max(...ranked.map(s => s.percentage || 0)) : 0;
    const lowestPercentage = count > 0 ? Math.min(...ranked.map(s => s.percentage || 0)) : 0;
    const passedCount = ranked.filter(s => (s.percentage || 0) >= 50).length;

    return {
      students: ranked,
      stats: {
        totalStudents: count,
        classAverage,
        highestPercentage,
        lowestPercentage,
        passedCount,
        passRate: count > 0 ? Number(((passedCount / count) * 100).toFixed(1)) : 0
      }
    };
  }

  // Teacher comment generator
  function getTeacherRemark(percentage, name = 'Student') {
    if (percentage >= 90) return `An outstanding and exemplary academic achievement! A consistent, brilliant scholar.`;
    if (percentage >= 80) return `An excellent performance. Demonstrated sharp intellect and consistent diligence.`;
    if (percentage >= 70) return `A very commendable result. Keep up this high standard in the next term.`;
    if (percentage >= 60) return `A good performance with commendable effort. Can attain higher heights with more focus.`;
    if (percentage >= 50) return `Satisfactory progress. Needs to devote more time to home study and revisions.`;
    if (percentage >= 40) return `Fair attempt, but improvement is urgently needed in weaker subjects.`;
    return `Weak performance. Requires close supervision, intensive remedial classes, and dedicated study time.`;
  }

  // Principal comment generator
  function getPrincipalRemark(percentage) {
    if (percentage >= 90) return `Distinction. Commended for academic excellence!`;
    if (percentage >= 75) return `Very good result. Promising potential, keep aiming high.`;
    if (percentage >= 60) return `Good result. Keep pushing for greater heights.`;
    if (percentage >= 50) return `Pass. Encouraged to step up effort next term.`;
    return `Below expectation. Parent-teacher consultation strongly recommended.`;
  }

  return {
    CATEGORIES,
    JSS_BROADSHEET_SCALE,
    WAEC_SCALE,
    PRIMARY_SCALE,
    DEFAULT_JSS_SUBJECTS,
    calculateGrade,
    formatPosition,
    calculateSubjectScore,
    evaluateStudent,
    rankClassResults,
    getTeacherRemark,
    getPrincipalRemark
  };
});
