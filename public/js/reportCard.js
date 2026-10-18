/**
 * Agency-Grade A4 Printable Student Report Card Component
 * Fully formatted for Nigerian Secondary & Primary Schools.
 * Includes executive school header, subject breakdown, affective domains,
 * WhatsApp 1-click dispatch, and single-page A4 print stylesheet.
 */

(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.ReportCardView = factory();
  }
})(typeof self !== 'undefined' ? self : this, function () {

  let selectedStudentId = null;

  function render(containerId, classData, subjects, students, scores, schoolData, defaultStudentId = null) {
    const container = document.getElementById(containerId);
    if (!container) return;

    if (!classData || !students || students.length === 0) {
      container.innerHTML = `
        <div class="bg-white rounded-xl border border-gray-200 p-8 text-center text-gray-500 shadow-sm">
          <p class="text-sm">No students in this class to display report card.</p>
        </div>
      `;
      return;
    }

    // Active subjects
    const activeSubjects = subjects.filter(s => !classData.subjects || classData.subjects.includes(s.id));

    // Rank all students in class first to have exact rank and stats
    const evaluatedAll = students.map(st => {
      const sScores = scores[st.id] || {};
      return window.GradingEngine.evaluateStudent(st, activeSubjects, sScores, classData);
    });
    const rankedData = window.GradingEngine.rankClassResults(evaluatedAll, 'percentage');

    if (defaultStudentId) {
      selectedStudentId = defaultStudentId;
    } else if (!selectedStudentId || !students.some(s => s.id === selectedStudentId)) {
      selectedStudentId = rankedData.students[0] ? rankedData.students[0].studentId : students[0].id;
    }

    const currentStudent = rankedData.students.find(s => s.studentId === selectedStudentId) || rankedData.students[0];
    const currentIndex = rankedData.students.findIndex(s => s.studentId === selectedStudentId);

    const school = schoolData || window.SampleData.defaultSchool;
    const rules = classData.rules || { ca1Max: 20, ca2Max: 20, examMax: 60 };
    const term = classData.term || '2nd Term';
    const isTerm1 = term === '1st Term';
    const isTerm2 = term === '2nd Term';
    const isTerm3 = term === '3rd Term';

    // WhatsApp prefilled message
    const waText = encodeURIComponent(
      `*${school.name}*\n` +
      `OFFICIAL TERMINAL PERFORMANCE REPORT\n\n` +
      `*Student Name:* ${currentStudent.name}\n` +
      `*Class:* ${classData.name} | *Term:* ${term}\n` +
      `*Total Score:* ${currentStudent.currentTermTotal} / ${currentStudent.maxPossibleCurrent}\n` +
      `*Average:* ${currentStudent.percentage}%\n` +
      `*Position in Class:* ${currentStudent.positionFormatted} out of ${rankedData.stats.totalStudents}\n` +
      `*Overall Grade:* ${currentStudent.grade} (${currentStudent.remark})\n` +
      `*Next Term Resumes:* ${school.resumptionDate || 'To be announced'}\n\n` +
      `Teacher's Remark: "${currentStudent.teacherRemark}"`
    );

    let html = `
      <div class="mb-6 flex flex-col gap-4">
        <!-- Student Selection & Print / Share Controls -->
        <div class="no-print bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex flex-wrap items-center justify-between gap-3">
          <div class="flex items-center gap-2 flex-1 min-w-[280px]">
            <label class="text-xs font-semibold text-gray-700 whitespace-nowrap">Select Student:</label>
            <select id="reportCardStudentSelect" class="flex-1 text-xs py-2 px-3 border border-gray-300 rounded-lg bg-white font-medium focus:ring-2 focus:ring-emerald-500 focus:outline-none">
              ${rankedData.students.map(s => `
                <option value="${s.studentId}" ${s.studentId === selectedStudentId ? 'selected' : ''}>
                  ${s.positionFormatted} • ${s.name} (${s.percentage}%)
                </option>
              `).join('')}
            </select>

            <button id="btnPrevStudent" ${currentIndex <= 0 ? 'disabled' : ''} class="p-2 border border-gray-300 rounded-lg hover:bg-gray-100 disabled:opacity-40" title="Previous Student">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"></path></svg>
            </button>
            <button id="btnNextStudent" ${currentIndex >= rankedData.students.length - 1 ? 'disabled' : ''} class="p-2 border border-gray-300 rounded-lg hover:bg-gray-100 disabled:opacity-40" title="Next Student">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"></path></svg>
            </button>
          </div>

          <div class="flex items-center gap-2">
            <a href="https://wa.me/?text=${waText}" target="_blank" rel="noopener noreferrer"
               class="inline-flex items-center gap-1.5 px-3 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-medium rounded-lg shadow-sm transition">
              <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12.031 6.172c-3.181 0-5.767 2.586-5.768 5.766-.001 1.298.38 2.27 1.019 3.287l-.582 2.128 2.182-.573c.978.58 1.911.928 3.145.929 3.178 0 5.767-2.587 5.768-5.766.001-3.187-2.575-5.771-5.764-5.771zm3.392 8.244c-.144.405-.837.774-1.17.824-.299.045-.677.063-1.092-.069-.252-.08-.575-.187-.988-.365-1.739-.751-2.874-2.502-2.961-2.617-.087-.116-.708-.941-.708-1.792s.448-1.27.607-1.444c.159-.175.348-.219.464-.219.116 0 .232.001.333.006.106.005.249-.04.39.299.144.348.492 1.2.535 1.288.043.087.072.189.014.305-.058.116-.087.189-.174.29-.087.102-.183.227-.261.305-.088.087-.179.182-.077.357.101.174.451.744.968 1.205.666.594 1.228.778 1.402.865.174.087.276.073.377-.044.102-.116.435-.508.551-.682.116-.174.232-.145.39-.087.16.058 1.014.478 1.188.565.174.087.29.13.333.203.043.072.043.42-.101.825z"></path>
              </svg>
              Share WhatsApp
            </a>

            <button id="btnPrintReportCard" class="inline-flex items-center gap-1.5 px-3.5 py-2 bg-slate-900 hover:bg-black text-white text-xs font-semibold rounded-lg shadow-sm transition">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z"></path>
              </svg>
              Print A4 Report Card
            </button>
          </div>
        </div>

        <!-- Official Report Card Sheet (A4 Styled Container) -->
        <div id="reportCardPrintArea" class="report-card-container mx-auto bg-white border-2 border-slate-800 p-6 sm:p-8 rounded-lg shadow-md max-w-4xl text-slate-800">
          
          <!-- School Header -->
          <div class="border-b-2 border-emerald-800 pb-4 mb-4 text-center relative">
            <div class="flex items-center justify-between mb-2">
              <!-- School Crest Placeholder -->
              <div class="w-16 h-16 rounded-full border-2 border-emerald-700 flex items-center justify-center bg-emerald-50 text-emerald-800 font-bold text-xs p-1 text-center shadow-inner">
                <span>SEAL</span>
              </div>

              <!-- Main School Details -->
              <div class="flex-1 px-4">
                <h1 class="text-xl sm:text-2xl font-black text-emerald-950 tracking-wide uppercase font-serif">
                  ${school.name}
                </h1>
                <p class="text-[11px] font-semibold text-emerald-800 italic mt-0.5">
                  "${school.motto}"
                </p>
                <p class="text-[10px] text-gray-600 mt-1">
                  ${school.address} • Tel: ${school.phone}
                </p>
              </div>

              <!-- Student Passport Frame -->
              <div class="w-16 h-20 border-2 border-dashed border-gray-400 bg-gray-50 flex flex-col items-center justify-center text-[9px] text-gray-500 rounded p-1 text-center">
                <span>PASSPORT</span>
                <span>PHOTO</span>
              </div>
            </div>

            <!-- Report Card Title Bar -->
            <div class="bg-emerald-900 text-white font-bold text-xs py-1 px-4 rounded uppercase tracking-wider inline-block">
              STUDENT CONTINUOUS ASSESSMENT & TERMINAL REPORT SHEET
            </div>
          </div>

          <!-- Student Profile Grid -->
          <div class="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px] bg-slate-50 border border-slate-300 rounded p-3 mb-4">
            <div>
              <span class="text-gray-500 block text-[10px] uppercase font-semibold">Student Name:</span>
              <strong class="text-slate-900 text-xs">${currentStudent.name}</strong>
            </div>
            <div>
              <span class="text-gray-500 block text-[10px] uppercase font-semibold">Admission No:</span>
              <strong class="text-slate-900">${currentStudent.admissionNo}</strong>
            </div>
            <div>
              <span class="text-gray-500 block text-[10px] uppercase font-semibold">Class / Arm:</span>
              <strong class="text-slate-900">${classData.name}</strong>
            </div>
            <div>
              <span class="text-gray-500 block text-[10px] uppercase font-semibold">Gender:</span>
              <strong class="text-slate-900">${currentStudent.gender === 'F' ? 'Female' : 'Male'}</strong>
            </div>
            <div>
              <span class="text-gray-500 block text-[10px] uppercase font-semibold">Academic Session:</span>
              <strong class="text-slate-900">${classData.session || '2024/2025'}</strong>
            </div>
            <div>
              <span class="text-gray-500 block text-[10px] uppercase font-semibold">Current Term:</span>
              <strong class="text-slate-900">${term}</strong>
            </div>
            <div>
              <span class="text-gray-500 block text-[10px] uppercase font-semibold">Class Population:</span>
              <strong class="text-slate-900">${rankedData.stats.totalStudents} Pupils</strong>
            </div>
            <div>
              <span class="text-gray-500 block text-[10px] uppercase font-semibold">Position in Class:</span>
              <strong class="text-emerald-800 text-xs font-bold">${currentStudent.positionFormatted}</strong>
            </div>
          </div>

          <!-- Academic Performance Table -->
          <div class="mb-4">
            <h3 class="text-xs font-bold text-slate-800 uppercase mb-1.5 flex items-center justify-between">
              <span>Cognitive Domain (Subject Academic Breakdown)</span>
              <span class="text-[10px] text-gray-500 font-normal">Continuous Assessment (${rules.ca1Max}+${rules.ca2Max}=40) • Exam (${rules.examMax})</span>
            </h3>

            <table class="w-full text-[11px] border border-slate-400 border-collapse">
              <thead>
                <tr class="bg-slate-200 text-slate-900 text-[10px] uppercase border-b border-slate-400">
                  <th class="border border-slate-300 px-2 py-1.5 text-left">Subject</th>
                  <th class="border border-slate-300 px-1 py-1.5 text-center w-12" title="Continuous Assessment 1">CA 1 (${rules.ca1Max})</th>
                  <th class="border border-slate-300 px-1 py-1.5 text-center w-12" title="Continuous Assessment 2">CA 2 (${rules.ca2Max})</th>
                  <th class="border border-slate-300 px-1 py-1.5 text-center w-14 bg-slate-300 font-bold">CA Tot (40)</th>
                  <th class="border border-slate-300 px-1 py-1.5 text-center w-14">Exam (${rules.examMax})</th>
                  <th class="border border-slate-300 px-1.5 py-1.5 text-center w-16 bg-emerald-100 font-bold text-emerald-950">Total (100)</th>
                  <th class="border border-slate-300 px-1 py-1.5 text-center w-12 font-bold">Grade</th>
                  <th class="border border-slate-300 px-2 py-1.5 text-left w-24">Remark</th>
                </tr>
              </thead>
              <tbody>
                ${currentStudent.subjectBreakdown.map(sb => {
                  if (sb.isExempt) {
                    return `
                      <tr class="border-b border-slate-300 text-gray-400 italic">
                        <td class="border border-slate-300 px-2 py-1 font-medium">${sb.subjectName}</td>
                        <td colspan="7" class="border border-slate-300 px-2 py-1 text-center bg-gray-50 text-[10px]">
                          Not Offered / Religious Exemption
                        </td>
                      </tr>
                    `;
                  }
                  return `
                    <tr class="border-b border-slate-300 hover:bg-slate-50">
                      <td class="border border-slate-300 px-2 py-1 font-semibold text-slate-800">${sb.subjectName}</td>
                      <td class="border border-slate-300 px-1 py-1 text-center text-slate-600">${sb.ca1 ?? '-'}</td>
                      <td class="border border-slate-300 px-1 py-1 text-center text-slate-600">${sb.ca2 ?? '-'}</td>
                      <td class="border border-slate-300 px-1 py-1 text-center font-semibold bg-slate-100">${sb.caTotal ?? '-'}</td>
                      <td class="border border-slate-300 px-1 py-1 text-center text-slate-600">${sb.exam ?? '-'}</td>
                      <td class="border border-slate-300 px-1.5 py-1 text-center font-bold bg-emerald-50 text-emerald-900">${sb.total ?? '-'}</td>
                      <td class="border border-slate-300 px-1 py-1 text-center font-bold" style="color: ${sb.color};">${sb.grade}</td>
                      <td class="border border-slate-300 px-2 py-1 text-left text-[10px] font-medium text-slate-700">${sb.remark}</td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
          </div>

          <!-- Terminal Summary & Cumulative Progress Analysis -->
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
            
            <!-- Terminal Aggregate Stats Box -->
            <div class="border border-slate-300 rounded p-2.5 bg-slate-50 text-[11px]">
              <h4 class="font-bold text-slate-900 text-[10px] uppercase mb-1.5 border-b border-slate-200 pb-0.5">
                Terminal & Cumulative Aggregate Summary
              </h4>
              <div class="grid grid-cols-2 gap-y-1.5 text-slate-700">
                <div>Total Marks Obtained: <strong class="text-slate-900">${currentStudent.currentTermTotal}</strong></div>
                <div>Subjects Offered: <strong class="text-slate-900">${currentStudent.offeredCount}</strong></div>
                <div>Term Percentage (%): <strong class="text-emerald-800 font-bold">${currentStudent.termPercentage}%</strong></div>
                <div>Class Average (%): <strong class="text-slate-900">${rankedData.stats.classAverage}%</strong></div>
                ${isTerm2 ? `
                  <div>1st Term Total: <strong class="text-slate-900">${currentStudent.term1Total !== null ? currentStudent.term1Total : 'N/A'}</strong></div>
                  <div>Cumulative Average: <strong class="text-indigo-900 font-bold">${currentStudent.cumulativeAverage !== null ? currentStudent.cumulativeAverage : 'N/A'}</strong></div>
                ` : ''}
                ${isTerm3 ? `
                  <div>1st Term Total: <strong class="text-slate-900">${currentStudent.term1Total ?? 'N/A'}</strong></div>
                  <div>2nd Term Total: <strong class="text-slate-900">${currentStudent.term2Total ?? 'N/A'}</strong></div>
                  <div>3-Term Cumulative Avg: <strong class="text-indigo-900 font-bold">${currentStudent.cumulativeAverage}</strong></div>
                ` : ''}
                <div>Final Term Position: <strong class="text-emerald-900 font-bold">${currentStudent.positionFormatted}</strong></div>
                <div>Overall Grade: <strong class="text-slate-900 font-bold">${currentStudent.grade} (${currentStudent.remark})</strong></div>
              </div>
            </div>

            <!-- Affective & Psychomotor Traits -->
            <div class="border border-slate-300 rounded p-2.5 bg-slate-50 text-[10px]">
              <h4 class="font-bold text-slate-900 uppercase mb-1.5 border-b border-slate-200 pb-0.5 flex justify-between">
                <span>Affective & Psychomotor Domains</span>
                <span class="text-gray-500 font-normal">Rating Scale (1 - 5)</span>
              </h4>
              <div class="grid grid-cols-2 gap-x-2 gap-y-1 text-slate-700">
                <div class="flex justify-between border-b border-gray-200 pb-0.5"><span>Punctuality:</span> <strong class="text-emerald-800">5 / 5</strong></div>
                <div class="flex justify-between border-b border-gray-200 pb-0.5"><span>Attentiveness:</span> <strong class="text-emerald-800">${currentStudent.percentage >= 70 ? '5' : '4'} / 5</strong></div>
                <div class="flex justify-between border-b border-gray-200 pb-0.5"><span>Neatness:</span> <strong class="text-emerald-800">5 / 5</strong></div>
                <div class="flex justify-between border-b border-gray-200 pb-0.5"><span>Handwriting:</span> <strong class="text-emerald-800">4 / 5</strong></div>
                <div class="flex justify-between border-b border-gray-200 pb-0.5"><span>Politeness:</span> <strong class="text-emerald-800">5 / 5</strong></div>
                <div class="flex justify-between border-b border-gray-200 pb-0.5"><span>Sports / Games:</span> <strong class="text-emerald-800">4 / 5</strong></div>
                <div class="flex justify-between"><span>Honesty:</span> <strong class="text-emerald-800">5 / 5</strong></div>
                <div class="flex justify-between"><span>Leadership:</span> <strong class="text-emerald-800">${currentStudent.position <= 3 ? '5' : '4'} / 5</strong></div>
              </div>
            </div>

          </div>

          <!-- Attendance & Remarks Section -->
          <div class="border border-slate-300 rounded p-3 bg-slate-50/50 text-[11px] mb-4 space-y-2">
            <div class="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-1.5 text-[10px]">
              <div>Days School Opened: <strong class="text-slate-800">62</strong></div>
              <div>Days Present: <strong class="text-slate-800">60</strong></div>
              <div>Days Absent: <strong class="text-slate-800">2</strong></div>
              <div>Next Term Resumption: <strong class="text-emerald-900 font-bold">${school.resumptionDate || 'Monday, 28th April, 2025'}</strong></div>
            </div>

            <!-- Class Teacher's Remark -->
            <div>
              <span class="text-gray-500 font-semibold block text-[10px]">FORM TEACHER'S REMARK:</span>
              <p class="text-slate-900 font-medium italic mt-0.5">
                "${currentStudent.teacherRemark}"
              </p>
            </div>

            <!-- Principal's Remark -->
            <div>
              <span class="text-gray-500 font-semibold block text-[10px]">PRINCIPAL / HEAD TEACHER'S REMARK:</span>
              <p class="text-slate-900 font-medium italic mt-0.5">
                "${currentStudent.principalRemark}"
              </p>
            </div>
          </div>

          <!-- Signatures Footer -->
          <div class="grid grid-cols-2 gap-8 pt-4 border-t border-slate-300 text-center text-[10px] text-slate-700">
            <div>
              <div class="border-b border-slate-400 w-3/4 mx-auto mb-1"></div>
              <p class="font-semibold">${classData.teacherName || 'Form Teacher'}</p>
              <p class="text-gray-500">Class Teacher's Signature & Date</p>
            </div>

            <div>
              <div class="border-b border-slate-400 w-3/4 mx-auto mb-1"></div>
              <p class="font-semibold">Principal / Administrator</p>
              <p class="text-gray-500">Stamp & Official Signature</p>
            </div>
          </div>

        </div>
      </div>
    `;

    container.innerHTML = html;

    // Student select listener
    const select = document.getElementById('reportCardStudentSelect');
    if (select) {
      select.addEventListener('change', (e) => {
        selectedStudentId = e.target.value;
        render(containerId, classData, subjects, students, scores, schoolData, selectedStudentId);
      });
    }

    // Prev / Next button listeners
    const btnPrev = document.getElementById('btnPrevStudent');
    if (btnPrev) {
      btnPrev.addEventListener('click', () => {
        if (currentIndex > 0) {
          selectedStudentId = rankedData.students[currentIndex - 1].studentId;
          render(containerId, classData, subjects, students, scores, schoolData, selectedStudentId);
        }
      });
    }

    const btnNext = document.getElementById('btnNextStudent');
    if (btnNext) {
      btnNext.addEventListener('click', () => {
        if (currentIndex < rankedData.students.length - 1) {
          selectedStudentId = rankedData.students[currentIndex + 1].studentId;
          render(containerId, classData, subjects, students, scores, schoolData, selectedStudentId);
        }
      });
    }

    // Print button listener
    const btnPrint = document.getElementById('btnPrintReportCard');
    if (btnPrint) {
      btnPrint.addEventListener('click', () => {
        window.print();
      });
    }
  }

  return {
    render
  };
});
