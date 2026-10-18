/**
 * Sample JSS ONE Broadsheet Dataset
 * Source: 2ND TERM BROADSHEET FOR JSS ONE 2024/2025 ACADEMIC SESSION
 * PREPARED BY MR. PAT-IGEMOH EMMANUEL
 */

(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.SampleData = factory();
  }
})(typeof self !== 'undefined' ? self : this, function () {

  const defaultTraits = [
    { id: 'trait-punctuality', name: 'Punctuality', category: 'affective' },
    { id: 'trait-attentiveness', name: 'Attentiveness', category: 'affective' },
    { id: 'trait-neatness', name: 'Neatness', category: 'affective' },
    { id: 'trait-handwriting', name: 'Handwriting', category: 'psychomotor' },
    { id: 'trait-politeness', name: 'Politeness', category: 'affective' },
    { id: 'trait-sports', name: 'Sports / Games', category: 'psychomotor' },
    { id: 'trait-honesty', name: 'Honesty', category: 'affective' },
    { id: 'trait-leadership', name: 'Leadership', category: 'affective' }
  ];

  const defaultSchool = {
    name: 'LAKESIDE COMPREHENSIVE COLLEGE',
    motto: 'Knowledge, Character & Excellence',
    address: 'Plot 12, Education Boulevard, Victoria Island, Lagos State, Nigeria',
    phone: '+234 802 345 6789',
    email: 'info@lakesidecollege.edu.ng',
    resumptionDate: 'Monday, 28th April, 2025',
    currentSession: '2024/2025',
    currentTerm: '2nd Term',
    daysSchoolOpened: 62,
    traits: defaultTraits
  };

  const defaultSubjects = [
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

  // Exact raw scores for 20 students from the broadsheet
  // Format per subject: [ca1, ca2, exam] or null if exempt
  const rawStudentRecords = [
    {
      id: 'stu-1',
      name: 'AGBOLUAYE FATHIA',
      gender: 'F',
      admissionNo: 'LCC/24/001',
      term1Total: 1071,
      scores: [
        [12, 8, 30],  // ENG
        [9, 19, 20],  // LIT
        [13, 13, 26], // MTH
        [18, 15, 36], // BSC
        [19, 19, 44], // BTC
        [10, 13, 40], // COM
        [16, 20, 40], // PHE
        [20, 10, 50], // HEC
        [15, 15, 36], // AGR
        null,         // CRS (Muslim pupil - exempt)
        [18, 18, 34], // SOS
        [14, 12, 34], // CIV
        [11, 15, 37], // SEC
        [19, 19, 23], // BUS
        [11, 20, 42], // HIS
        [17, 20, 42], // YOR
        [16, 16, 56]  // FRE
      ]
    },
    {
      id: 'stu-2',
      name: 'AJULOOPIN OLUWADARASIMI',
      gender: 'F',
      admissionNo: 'LCC/24/002',
      term1Total: 1268,
      scores: [
        [14, 14, 41], [19, 14, 37], [14, 14, 46], [20, 20, 38], [20, 20, 53],
        [10, 13, 39], [16, 20, 42], [20, 18, 57], [20, 20, 46], [14, 16, 48],
        [18, 18, 46], [16, 16, 38], [17, 19, 53], [19, 19, 46], [20, 16, 52],
        [17, 20, 46], [16, 16, 55]
      ]
    },
    {
      id: 'stu-3',
      name: 'AKINTUNDE AYOMIDE HANOT',
      gender: 'M',
      admissionNo: 'LCC/24/003',
      term1Total: 818,
      scores: [
        [10, 6, 22], [10, 3, 24], [14, 14, 37], [12, 16, 22], [19, 19, 45],
        [12, 10, 26], [10, 20, 38], [20, 10, 60], [10, 15, 32], null, // CRS exempt
        [10, 10, 23], [14, 14, 34], [11, 18, 40], [17, 17, 27], [12, 19, 43],
        [11, 12, 26], [12, 12, 56]
      ]
    },
    {
      id: 'stu-4',
      name: 'ALASHE SEKUNMIDAYO',
      gender: 'M',
      admissionNo: 'LCC/24/004',
      term1Total: 1326,
      scores: [
        [17, 11, 40], [17, 13, 40], [14, 14, 31], [20, 20, 46], [20, 20, 53],
        [10, 16, 47], [16, 20, 52], [20, 15, 50], [19, 20, 48], [14, 20, 50],
        [20, 17, 44], [19, 17, 42], [20, 20, 52], [19, 19, 43], [12, 20, 44],
        [17, 20, 38], [12, 12, 56]
      ]
    },
    {
      id: 'stu-5',
      name: 'ANTHONY BRIGHT',
      gender: 'M',
      admissionNo: 'LCC/24/005',
      term1Total: null, // Left empty in official broadsheet
      scores: [
        [10, 10, 33], [11, 8, 33], [12, 12, 35], [17, 20, 30], [20, 20, 46],
        [13, 12, 36], [13, 20, 48], [20, 15, 58], [20, 16, 34], [12, 19, 49],
        [17, 18, 42], [16, 12, 40], [18, 14, 46], [17, 17, 27], [14, 20, 48],
        [13, 14, 44], [18, 18, 54]
      ]
    },
    {
      id: 'stu-6',
      name: 'ASEKOMHE OSHIOKHA',
      gender: 'M',
      admissionNo: 'LCC/24/006',
      term1Total: 1160,
      scores: [
        [13, 9, 30], [17, 10, 32], [18, 18, 52], [19, 18, 51], [20, 20, 45],
        [10, 10, 31], [16, 20, 42], [20, 16, 58], [20, 18, 55], [10, 16, 47],
        [18, 17, 48], [18, 18, 48], [18, 19, 49], [12, 11, 41], [15, 20, 50],
        [14, 18, 23], [16, 16, 52]
      ]
    },
    {
      id: 'stu-7',
      name: 'DAUDA RASHIDAT',
      gender: 'F',
      admissionNo: 'LCC/24/007',
      term1Total: 1283,
      scores: [
        [14, 15, 46], [20, 18, 46], [17, 17, 49], [20, 20, 47], [20, 20, 54],
        [20, 17, 50], [16, 20, 56], [20, 20, 58], [20, 20, 51], null, // CRS exempt (Muslim pupil)
        [18, 17, 54], [20, 18, 52], [14, 20, 48], [17, 18, 60], [14, 20, 48],
        [17, 20, 50], [13, 13, 57]
      ]
    },
    {
      id: 'stu-8',
      name: 'EDEKHE ANTHONIA',
      gender: 'F',
      admissionNo: 'LCC/24/008',
      term1Total: 1165,
      scores: [
        [13, 8, 30], [16, 16, 36], [15, 15, 45], [16, 18, 41], [19, 19, 42],
        [10, 12, 35], [16, 20, 48], [0, 12, 51], [18, 16, 32], [15, 15, 45],
        [18, 18, 40], [16, 16, 44], [15, 18, 48], [19, 20, 40], [13, 19, 45],
        [12, 16, 32], [17, 17, 58]
      ]
    },
    {
      id: 'stu-9',
      name: 'IKEDIUBA EMMANUEL',
      gender: 'M',
      admissionNo: 'LCC/24/009',
      term1Total: 1232,
      scores: [
        [11, 11, 31], [15, 11, 26], [8, 8, 34], [19, 20, 34], [20, 20, 44],
        [14, 14, 41], [16, 20, 46], [20, 12, 60], [20, 20, 52], [16, 18, 48],
        [19, 19, 42], [17, 18, 45], [19, 20, 46], [19, 19, 35], [13, 19, 45],
        [14, 20, 33], [17, 17, 50]
      ]
    },
    {
      id: 'stu-10',
      name: 'OGUNNAIKE OLUWANIFESIMI',
      gender: 'F',
      admissionNo: 'LCC/24/010',
      term1Total: 1169,
      scores: [
        [10, 10, 30], [10, 11, 40], [16, 16, 37], [18, 18, 38], [20, 20, 44],
        [16, 11, 34], [15, 20, 48], [20, 17, 60], [20, 15, 30], [16, 19, 43],
        [17, 17, 34], [20, 17, 43], [14, 19, 47], [10, 10, 48], [20, 14, 48],
        [13, 12, 42], [15, 15, 37]
      ]
    },
    {
      id: 'stu-11',
      name: 'OLASUNBOYE MARVELLOUS',
      gender: 'M',
      admissionNo: 'LCC/24/011',
      term1Total: 1164,
      scores: [
        [13, 10, 40], [17, 10, 42], [14, 14, 38], [15, 20, 36], [20, 20, 52],
        [10, 15, 45], [10, 20, 45], [0, 5, 60], [18, 20, 52], [19, 15, 49],
        [15, 14, 38], [16, 16, 38], [16, 18, 44], [19, 18, 43], [15, 20, 50],
        [12, 12, 41], [15, 15, 50]
      ]
    },
    {
      id: 'stu-12',
      name: 'OMIYALE ESTHER',
      gender: 'F',
      admissionNo: 'LCC/24/012',
      term1Total: 1415,
      scores: [
        [14, 12, 34], [19, 19, 50], [15, 15, 44], [20, 20, 43], [20, 20, 54],
        [15, 18, 54], [16, 20, 54], [20, 15, 56], [20, 20, 50], [14, 20, 49],
        [19, 19, 52], [20, 18, 52], [20, 18, 52], [19, 19, 48], [18, 20, 56],
        [17, 14, 41], [17, 17, 58]
      ]
    },
    {
      id: 'stu-13',
      name: 'ONAH CHUKWUEMEKA',
      gender: 'M',
      admissionNo: 'LCC/24/013',
      term1Total: 1198,
      scores: [
        [10, 10, 35], [16, 13, 40], [9, 9, 36], [10, 18, 36], [20, 20, 46],
        [11, 10, 26], [15, 20, 44], [20, 10, 60], [18, 16, 50], [16, 16, 54],
        [17, 17, 42], [17, 16, 44], [15, 18, 48], [20, 19, 47], [15, 20, 50],
        [15, 16, 22], [17, 17, 56]
      ]
    },
    {
      id: 'stu-14',
      name: 'ONYEMA JULIET',
      gender: 'F',
      admissionNo: 'LCC/24/014',
      term1Total: 1372,
      scores: [
        [15, 12, 43], [18, 13, 44], [20, 20, 52], [18, 20, 52], [20, 20, 58],
        [17, 16, 47], [16, 20, 52], [20, 14, 58], [20, 20, 51], [16, 18, 52],
        [19, 19, 44], [20, 18, 51], [20, 20, 46], [19, 18, 46], [14, 20, 48],
        [13, 12, 30], [17, 17, 56]
      ]
    },
    {
      id: 'stu-15',
      name: 'OTIKO DESTINY',
      gender: 'M',
      admissionNo: 'LCC/24/015',
      term1Total: 1313,
      scores: [
        [7, 14, 45], [16, 13, 32], [20, 20, 35], [16, 18, 44], [20, 20, 51],
        [14, 17, 51], [16, 20, 42], [20, 15, 60], [20, 18, 48], [16, 14, 51],
        [17, 18, 50], [12, 17, 42], [19, 20, 52], [17, 18, 52], [15, 20, 50],
        [15, 20, 35], [12, 12, 56]
      ]
    },
    {
      id: 'stu-16',
      name: 'OYEBADE OLUWADARASIMI',
      gender: 'M',
      admissionNo: 'LCC/24/016',
      term1Total: 905,
      scores: [
        [5, 8, 26], [5, 8, 20], [8, 8, 34], [10, 10, 32], [17, 17, 33],
        [12, 4, 12], [16, 20, 32], [20, 12, 60], [10, 10, 23], [14, 18, 34],
        [7, 8, 27], [16, 16, 44], [10, 6, 26], [10, 10, 14], [10, 10, 30],
        [5, 16, 18], [10, 10, 30]
      ]
    },
    {
      id: 'stu-17',
      name: 'SALAMI OLUWADAMILARE',
      gender: 'M',
      admissionNo: 'LCC/24/017',
      term1Total: 1334,
      scores: [
        [18, 9, 42], [15, 13, 37], [20, 20, 30], [20, 20, 47], [20, 20, 46],
        [15, 17, 52], [16, 20, 48], [20, 15, 60], [20, 20, 43], [18, 20, 53],
        [19, 19, 46], [18, 18, 44], [20, 20, 50], [19, 20, 37], [20, 16, 52],
        [17, 20, 36], [19, 19, 50]
      ]
    },
    {
      id: 'stu-18',
      name: 'TEMITOPE PEACE',
      gender: 'F',
      admissionNo: 'LCC/24/018',
      term1Total: 1399,
      scores: [
        [12, 15, 42], [20, 18, 42], [20, 20, 46], [20, 20, 50], [20, 20, 56],
        [18, 16, 48], [16, 20, 50], [20, 18, 60], [20, 20, 49], [14, 18, 51],
        [19, 19, 52], [19, 14, 48], [18, 19, 47], [19, 19, 49], [16, 20, 52],
        [17, 20, 52], [13, 13, 56]
      ]
    },
    {
      id: 'stu-19',
      name: 'TIAMIYU IREMIDE',
      gender: 'M',
      admissionNo: 'LCC/24/019',
      term1Total: 985,
      scores: [
        [6, 8, 35], [19, 10, 36], [9, 9, 30], [14, 20, 27], [20, 20, 40],
        [14, 11, 34], [10, 20, 40], [20, 12, 60], [18, 15, 42], null, // CRS exempt (Muslim pupil)
        [16, 16, 46], [14, 14, 42], [14, 18, 46], [19, 19, 39], [13, 16, 42],
        [9, 14, 36], [15, 15, 52]
      ]
    },
    {
      id: 'stu-20',
      name: 'YUSUF HASSAN',
      gender: 'M',
      admissionNo: 'LCC/24/020',
      term1Total: 1433,
      scores: [
        [18, 11, 51], [20, 17, 56], [20, 20, 51], [20, 20, 56], [20, 20, 59],
        [20, 19, 57], [16, 20, 58], [20, 20, 60], [20, 20, 55], null, // CRS exempt (Muslim pupil)
        [19, 19, 52], [19, 18, 55], [20, 20, 52], [20, 19, 60], [17, 20, 56],
        [15, 20, 53], [19, 19, 56]
      ]
    }
  ];

  // Map into ready-to-use initial database state
  function getInitialDataset() {
    const classId = 'class-jss1-sample';
    const students = [];
    const scores = {}; // format: { studentId: { subjectId: { ca1, ca2, exam, isExempt } } }

    rawStudentRecords.forEach(rec => {
      students.push({
        id: rec.id,
        classId: classId,
        name: rec.name,
        gender: rec.gender,
        admissionNo: rec.admissionNo,
        term1Total: rec.term1Total,
        term2Total: null
      });

      scores[rec.id] = {};
      defaultSubjects.forEach((subj, idx) => {
        const item = rec.scores[idx];
        if (item === null) {
          scores[rec.id][subj.id] = { ca1: null, ca2: null, exam: null, isExempt: true };
        } else {
          scores[rec.id][subj.id] = {
            ca1: item[0],
            ca2: item[1],
            exam: item[2],
            isExempt: false
          };
        }
      });
    });

    const sampleClass = {
      id: classId,
      name: 'JSS ONE',
      category: 'JSS_1_3',
      session: '2024/2025',
      term: '2nd Term',
      teacherName: 'MR. PAT-IGEMOH EMMANUEL',
      rules: {
        ca1Max: 20,
        ca2Max: 20,
        examMax: 60,
        aggregateMode: 'template_broadsheet'
      },
      subjects: defaultSubjects.map(s => s.id),
      createdDate: new Date().toISOString()
    };

    // Initialize term-scoped assessments (attendance, traits, and remarks)
    const studentAssessments = {
      [classId]: {
        '2nd Term': {
          daysSchoolOpened: 62,
          assessments: {}
        }
      }
    };

    students.forEach((st, idx) => {
      const daysPresent = Math.min(62, 58 + (idx % 5));
      studentAssessments[classId]['2nd Term'].assessments[st.id] = {
        daysPresent: daysPresent,
        daysAbsent: 62 - daysPresent,
        traits: {
          'trait-punctuality': 5,
          'trait-attentiveness': idx % 3 === 0 ? 4 : 5,
          'trait-neatness': 5,
          'trait-handwriting': 4,
          'trait-politeness': 5,
          'trait-sports': idx % 2 === 0 ? 5 : 4,
          'trait-honesty': 5,
          'trait-leadership': idx < 3 ? 5 : 4
        },
        customTeacherRemark: '',
        customPrincipalRemark: ''
      };
    });

    return {
      school: defaultSchool,
      classes: [sampleClass],
      subjects: defaultSubjects,
      students: students,
      scores: scores,
      studentAssessments: studentAssessments
    };
  }

  return {
    defaultSchool,
    defaultTraits,
    defaultSubjects,
    rawStudentRecords,
    getInitialDataset
  };
});
