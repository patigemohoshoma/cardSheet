/**
 * JSS 1 - 3 Master Broadsheet Component
 * Accurately replicates the official Nigerian school broadsheet template
 * with sticky student roster, live calculations, CSV export, and print mode.
 */

(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.BroadsheetView = factory();
  }
})(typeof self !== 'undefined' ? self : this, function () {

  let currentSort = 'position'; // 'position' | 'name' | 'total'
  let searchQuery = '';

  function render(containerId, classData, subjects, students, scores, onSelectStudent) {
    const container = document.getElementById(containerId);
    if (!container) return;

    if (!classData || !students || students.length === 0) {
      container.innerHTML = `
        <div class="bg-white rounded-xl border border-gray-200 p-8 text-center text-gray-500 shadow-sm">
          <svg class="w-12 h-12 mx-auto text-gray-400 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
          </svg>
          <h3 class="text-base font-semibold text-gray-800">No Student Records Yet</h3>
          <p class="text-xs text-gray-500 mt-1">Add students to this class or load the sample JSS 1 dataset to generate the broadsheet.</p>
        </div>
      `;
      return;
    }

    // Active subjects for this class
    const activeSubjects = subjects.filter(s => !classData.subjects || classData.subjects.includes(s.id));

    // Evaluate each student
    const evaluatedList = students.map(st => {
      const studentScores = scores[st.id] || {};
      return window.GradingEngine.evaluateStudent(st, activeSubjects, studentScores, classData);
    });

    // Rank class
    const rankedData = window.GradingEngine.rankClassResults(evaluatedList, 'percentage');
    let displayStudents = [...rankedData.students];

    // Filter by search query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      displayStudents = displayStudents.filter(s => s.name.toLowerCase().includes(q));
    }

    // Sort
    if (currentSort === 'name') {
      displayStudents.sort((a, b) => a.name.localeCompare(b.name));
    } else if (currentSort === 'total') {
      displayStudents.sort((a, b) => (b.currentTermTotal || 0) - (a.currentTermTotal || 0));
    } // default is position

    const rules = classData.rules || { ca1Max: 20, ca2Max: 20, examMax: 60 };
    const term = classData.term || '2nd Term';
    const isTerm1 = term === '1st Term';
    const isTerm2 = term === '2nd Term';
    const isTerm3 = term === '3rd Term';

    const headerTitle = `${classData.term.toUpperCase()} BROADSHEET FOR ${classData.name.toUpperCase()} ${classData.session || '2024/2025'} ACADEMIC SESSION PREPARED BY ${classData.teacherName ? classData.teacherName.toUpperCase() : 'CLASS TEACHER'}`;

    let html = `
      <div class="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden mb-8">
        <!-- Top Controls Bar -->
        <div class="p-4 bg-slate-50 border-b border-gray-200 flex flex-wrap items-center justify-between gap-3">
          <div class="flex items-center gap-2 flex-1 min-w-[240px]">
            <div class="relative w-full max-w-xs">
              <input type="text" id="broadsheetSearchInput" placeholder="Filter student name..." value="${searchQuery}"
                class="w-full text-xs pl-8 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none">
              <svg class="w-4 h-4 text-gray-400 absolute left-2.5 top-2.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path>
              </svg>
            </div>
            <select id="broadsheetSortSelect" class="text-xs py-2 px-2.5 border border-gray-300 rounded-lg bg-white focus:outline-none">
              <option value="position" ${currentSort === 'position' ? 'selected' : ''}>Rank (1st → Last)</option>
              <option value="name" ${currentSort === 'name' ? 'selected' : ''}>Name (A → Z)</option>
              <option value="total" ${currentSort === 'total' ? 'selected' : ''}>Total Score (High → Low)</option>
            </select>
          </div>

          <div class="flex items-center gap-2">
            <button id="btnExportCsv" class="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-medium rounded-lg shadow-sm transition">
              <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"></path>
              </svg>
              Export CSV
            </button>
            <button id="btnPrintBroadsheet" class="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-900 text-white text-xs font-medium rounded-lg shadow-sm transition">
              <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z"></path>
              </svg>
              Print Sheet
            </button>
          </div>
        </div>

        <!-- Official Broadsheet Header Banner -->
        <div class="bg-emerald-900 text-white text-center py-3 px-4 font-bold text-xs sm:text-sm tracking-wide border-b border-emerald-800">
          ${headerTitle}
        </div>

        <!-- Broadsheet Scrollable Table Grid -->
        <div class="overflow-x-auto broadsheet-table-wrapper">
          <table class="w-full text-[11px] border-collapse min-w-[1400px]">
            <thead>
              <!-- Top Header: Subject Names -->
              <tr class="bg-slate-100 text-slate-800 border-b border-gray-300">
                <th rowspan="2" class="sticky left-0 z-20 bg-slate-100 border-r border-gray-300 px-2.5 py-2 w-10 text-center font-bold">S/N</th>
                <th rowspan="2" class="sticky left-10 z-20 bg-slate-100 border-r-2 border-emerald-500 px-3 py-2 text-left font-bold min-w-[190px]">NAMES</th>
                
                ${activeSubjects.map(subj => `
                  <th colspan="5" class="border-r border-gray-300 px-1 py-1.5 text-center font-bold bg-slate-50 text-[10px] uppercase truncate max-w-[160px]" title="${subj.name}">
                    ${subj.name}
                  </th>
                `).join('')}

                <th rowspan="2" class="border-r border-gray-300 px-2 py-1.5 text-center font-bold bg-amber-50 text-amber-900 min-w-[70px]">
                  ${classData.term.toUpperCase()} TOTAL
                </th>

                ${isTerm2 ? `
                  <th rowspan="2" class="border-r border-gray-300 px-2 py-1.5 text-center font-bold bg-blue-50 text-blue-900 min-w-[65px]">
                    1ST TERM
                  </th>
                  <th rowspan="2" class="border-r border-gray-300 px-2 py-1.5 text-center font-bold bg-indigo-50 text-indigo-900 min-w-[65px]">
                    AVERAGE
                  </th>
                ` : ''}

                ${isTerm3 ? `
                  <th rowspan="2" class="border-r border-gray-300 px-2 py-1.5 text-center font-bold bg-blue-50 text-blue-900 min-w-[60px]">
                    1ST TERM
                  </th>
                  <th rowspan="2" class="border-r border-gray-300 px-2 py-1.5 text-center font-bold bg-sky-50 text-sky-900 min-w-[60px]">
                    2ND TERM
                  </th>
                  <th rowspan="2" class="border-r border-gray-300 px-2 py-1.5 text-center font-bold bg-indigo-50 text-indigo-900 min-w-[65px]">
                    CUM. AVG
                  </th>
                ` : ''}

                <th rowspan="2" class="border-r border-gray-300 px-2 py-1.5 text-center font-bold bg-emerald-100 text-emerald-900 min-w-[55px]">%</th>
                <th rowspan="2" class="border-r border-gray-300 px-2 py-1.5 text-center font-bold bg-slate-100 min-w-[50px]">GRADE</th>
                <th rowspan="2" class="border-r border-gray-300 px-2 py-1.5 text-center font-bold bg-emerald-700 text-white min-w-[55px]">POS</th>
                <th rowspan="2" class="border-r border-gray-300 px-3 py-1.5 text-left font-bold bg-slate-100 min-w-[100px]">REMARK</th>
                <th rowspan="2" class="px-2 py-1.5 text-center font-bold bg-slate-50 min-w-[70px]">REPORT</th>
              </tr>

              <!-- Sub-header: Marks allocations -->
              <tr class="bg-slate-50 text-slate-600 border-b-2 border-gray-300 text-[10px]">
                ${activeSubjects.map(() => `
                  <th class="border-r border-gray-200 px-1 py-1 text-center font-semibold text-slate-500 w-8" title="Continuous Assessment 1">${rules.ca1Max || 20}</th>
                  <th class="border-r border-gray-200 px-1 py-1 text-center font-semibold text-slate-500 w-8" title="Continuous Assessment 2">${rules.ca2Max || 20}</th>
                  <th class="border-r border-gray-200 px-1 py-1 text-center font-semibold bg-gray-100 text-slate-700 w-9" title="Total Continuous Assessment">${(rules.ca1Max || 20) + (rules.ca2Max || 20)}</th>
                  <th class="border-r border-gray-200 px-1 py-1 text-center font-semibold text-slate-500 w-9" title="Terminal Exam">${rules.examMax || 60}</th>
                  <th class="border-r border-gray-300 px-1 py-1 text-center font-bold bg-slate-200 text-slate-800 w-10" title="Subject Total (100)">100</th>
                `).join('')}
              </tr>
            </thead>

            <tbody class="divide-y divide-gray-200">
              ${displayStudents.map((st, idx) => {
                const isEven = idx % 2 === 0;
                const rowBg = isEven ? 'bg-white' : 'bg-slate-50';
                const posBadge = st.position === 1 ? 'bg-amber-100 text-amber-800 font-bold border border-amber-300' :
                                 st.position === 2 ? 'bg-slate-100 text-slate-700 font-bold border border-slate-300' :
                                 st.position === 3 ? 'bg-amber-50 text-amber-900 font-bold border border-amber-200' : 'text-slate-700';

                return `
                  <tr class="${rowBg} hover:bg-emerald-50/50 transition-colors">
                    <!-- S/N -->
                    <td class="sticky left-0 z-10 ${rowBg} border-r border-gray-300 px-2 py-1.5 text-center font-medium text-slate-500">
                      ${idx + 1}
                    </td>

                    <!-- NAME -->
                    <td class="sticky left-10 z-10 ${rowBg} border-r-2 border-emerald-500 px-3 py-1.5 text-left font-semibold text-slate-800 whitespace-nowrap">
                      ${st.name}
                    </td>

                    <!-- SUBJECTS -->
                    ${st.subjectBreakdown.map(sb => {
                      if (sb.isExempt) {
                        return `
                          <td colspan="5" class="border-r border-gray-200 px-1 py-1.5 text-center text-slate-400 font-medium bg-gray-50/80 text-[10px]">
                            - Exempt -
                          </td>
                        `;
                      }
                      return `
                        <td class="border-r border-gray-200 px-1 py-1 text-center text-slate-600">${sb.ca1 ?? '-'}</td>
                        <td class="border-r border-gray-200 px-1 py-1 text-center text-slate-600">${sb.ca2 ?? '-'}</td>
                        <td class="border-r border-gray-200 px-1 py-1 text-center font-medium bg-slate-100/60 text-slate-700">${sb.caTotal ?? '-'}</td>
                        <td class="border-r border-gray-200 px-1 py-1 text-center text-slate-600">${sb.exam ?? '-'}</td>
                        <td class="border-r border-gray-300 px-1 py-1 text-center font-bold bg-slate-100 text-slate-900">${sb.total ?? '-'}</td>
                      `;
                    }).join('')}

                    <!-- TERM TOTAL -->
                    <td class="border-r border-gray-300 px-2 py-1 text-center font-bold bg-amber-50/70 text-amber-950">
                      ${st.currentTermTotal}
                    </td>

                    ${isTerm2 ? `
                      <!-- 1ST TERM TOTAL -->
                      <td class="border-r border-gray-300 px-2 py-1 text-center text-slate-700 bg-blue-50/50">
                        ${st.term1Total !== null ? st.term1Total : '-'}
                      </td>
                      <!-- AVERAGE -->
                      <td class="border-r border-gray-300 px-2 py-1 text-center font-semibold text-slate-800 bg-indigo-50/50">
                        ${st.cumulativeAverage !== null ? st.cumulativeAverage : '-'}
                      </td>
                    ` : ''}

                    ${isTerm3 ? `
                      <td class="border-r border-gray-300 px-2 py-1 text-center text-slate-700 bg-blue-50/50">
                        ${st.term1Total !== null ? st.term1Total : '-'}
                      </td>
                      <td class="border-r border-gray-300 px-2 py-1 text-center text-slate-700 bg-sky-50/50">
                        ${st.term2Total !== null ? st.term2Total : '-'}
                      </td>
                      <td class="border-r border-gray-300 px-2 py-1 text-center font-semibold text-slate-800 bg-indigo-50/50">
                        ${st.cumulativeAverage !== null ? st.cumulativeAverage : '-'}
                      </td>
                    ` : ''}

                    <!-- PERCENTAGE -->
                    <td class="border-r border-gray-300 px-2 py-1 text-center font-bold text-emerald-800 bg-emerald-50/70">
                      ${st.percentage}%
                    </td>

                    <!-- GRADE -->
                    <td class="border-r border-gray-300 px-1.5 py-1 text-center font-bold" style="color: ${st.gradeColor};">
                      <span class="inline-block px-1.5 py-0.5 rounded text-[10px]" style="background-color: ${st.gradeBg};">
                        ${st.grade}
                      </span>
                    </td>

                    <!-- POSITION -->
                    <td class="border-r border-gray-300 px-1.5 py-1 text-center">
                      <span class="inline-block px-2 py-0.5 rounded text-[10px] font-bold ${posBadge}">
                        ${st.positionFormatted}
                      </span>
                    </td>

                    <!-- REMARK -->
                    <td class="border-r border-gray-300 px-3 py-1 text-left font-semibold text-[10px] text-slate-700">
                      ${st.remark}
                    </td>

                    <!-- VIEW REPORT CARD ACTION -->
                    <td class="px-2 py-1 text-center">
                      <button data-student-id="${st.studentId}" class="btn-row-report-card text-[10px] text-emerald-700 hover:text-emerald-900 font-semibold underline hover:no-underline">
                        Card →
                      </button>
                    </td>
                  </tr>
                `;
              }).join('')}
            </tbody>

            <!-- Table Footer: Summary Statistics -->
            <tfoot>
              <tr class="bg-slate-200 border-t-2 border-gray-400 font-bold text-[11px] text-slate-800">
                <td colspan="2" class="sticky left-0 z-10 bg-slate-200 px-3 py-2 text-left border-r-2 border-emerald-500">
                  CLASS STATS (${rankedData.stats.totalStudents} STUDENTS)
                </td>
                <td colspan="${activeSubjects.length * 5}" class="border-r border-gray-300 px-3 py-2 text-left text-slate-600">
                  Total Active Subjects: ${activeSubjects.length} • All Continuous Assessments (CA1: ${rules.ca1Max || 20}, CA2: ${rules.ca2Max || 20}, Exam: ${rules.examMax || 60})
                </td>
                <td colspan="${isTerm1 ? 1 : (isTerm2 ? 3 : 4)}" class="border-r border-gray-300 px-2 py-2 text-center text-amber-900">
                  Class Avg: ${rankedData.stats.classAverage}%
                </td>
                <td class="border-r border-gray-300 px-2 py-2 text-center text-emerald-900">
                  Top: ${rankedData.stats.highestPercentage}%
                </td>
                <td colspan="4" class="px-3 py-2 text-left text-slate-700">
                  Pass Rate: ${rankedData.stats.passRate}% (${rankedData.stats.passedCount}/${rankedData.stats.totalStudents})
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    `;

    container.innerHTML = html;

    // Attach Search listener
    const searchInput = document.getElementById('broadsheetSearchInput');
    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        searchQuery = e.target.value;
        render(containerId, classData, subjects, students, scores, onSelectStudent);
      });
    }

    // Attach Sort listener
    const sortSelect = document.getElementById('broadsheetSortSelect');
    if (sortSelect) {
      sortSelect.addEventListener('change', (e) => {
        currentSort = e.target.value;
        render(containerId, classData, subjects, students, scores, onSelectStudent);
      });
    }

    // Attach Export CSV button
    const btnExportCsv = document.getElementById('btnExportCsv');
    if (btnExportCsv) {
      btnExportCsv.addEventListener('click', () => {
        exportBroadsheetCsv(classData, activeSubjects, rankedData.students);
      });
    }

    // Attach Print button
    const btnPrint = document.getElementById('btnPrintBroadsheet');
    if (btnPrint) {
      btnPrint.addEventListener('click', () => {
        window.print();
      });
    }

    // Attach Row Report Card buttons
    container.querySelectorAll('.btn-row-report-card').forEach(btn => {
      btn.addEventListener('click', () => {
        const sId = btn.getAttribute('data-student-id');
        if (onSelectStudent) onSelectStudent(sId);
      });
    });
  }

  // Export to CSV helper matching the user's template format
  function exportBroadsheetCsv(classData, subjects, students) {
    const rules = classData.rules || { ca1Max: 20, ca2Max: 20, examMax: 60 };
    const term = classData.term || '2nd Term';
    const isTerm1 = term === '1st Term';
    const isTerm2 = term === '2nd Term';
    const isTerm3 = term === '3rd Term';

    const lines = [];

    // Header 1: School / Class info
    const title = `${term.toUpperCase()} BROADSHEET FOR ${classData.name.toUpperCase()} ${classData.session || '2024/2025'} ACADEMIC SESSION PREPARED BY ${classData.teacherName ? classData.teacherName.toUpperCase() : 'CLASS TEACHER'}`;
    lines.push(`,,${title},,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,`);

    // Header 2: Subjects
    const subjHeaders = [`,${classData.name.toUpperCase()}`];
    subjects.forEach(s => {
      subjHeaders.push(s.name, '', '', '', '');
    });
    subjHeaders.push(`${term.toUpperCase()} TOTAL`);
    if (isTerm2) {
      subjHeaders.push('1ST TERM', 'AVERAGE');
    } else if (isTerm3) {
      subjHeaders.push('1ST TERM', '2ND TERM', 'CUMULATIVE AVERAGE');
    }
    subjHeaders.push('%', 'GRADE', 'POSITION', 'REMARK');
    lines.push(subjHeaders.join(','));

    // Header 3: Score column allocations
    const allocHeaders = [',NAMES'];
    subjects.forEach(() => {
      allocHeaders.push(rules.ca1Max || 20, rules.ca2Max || 20, (rules.ca1Max || 20) + (rules.ca2Max || 20), rules.examMax || 60, 100);
    });
    const maxTotalPossible = subjects.length * 100;
    allocHeaders.push(maxTotalPossible);
    if (isTerm2) allocHeaders.push(maxTotalPossible, maxTotalPossible);
    if (isTerm3) allocHeaders.push(maxTotalPossible, maxTotalPossible, maxTotalPossible);
    allocHeaders.push(100, 'A-F', '', '');
    lines.push(allocHeaders.join(','));

    // Data rows
    students.forEach((st, idx) => {
      const row = [`${idx + 1}`, `"${st.name}"`];

      st.subjectBreakdown.forEach(sb => {
        if (sb.isExempt) {
          row.push('', '', '', '', '');
        } else {
          row.push(sb.ca1 ?? '', sb.ca2 ?? '', sb.caTotal ?? '', sb.exam ?? '', sb.total ?? '');
        }
      });

      row.push(st.currentTermTotal);

      if (isTerm2) {
        row.push(st.term1Total !== null ? st.term1Total : '');
        row.push(st.cumulativeAverage !== null ? st.cumulativeAverage : '');
      } else if (isTerm3) {
        row.push(st.term1Total !== null ? st.term1Total : '');
        row.push(st.term2Total !== null ? st.term2Total : '');
        row.push(st.cumulativeAverage !== null ? st.cumulativeAverage : '');
      }

      row.push(st.percentage);
      row.push(st.grade);
      row.push(st.position);
      row.push(`"${st.remark}"`);

      lines.push(row.join(','));
    });

    const csvContent = lines.join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `${classData.name.replace(/\s+/g, '_')}_${term.replace(/\s+/g, '_')}_Broadsheet.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  return {
    render,
    exportBroadsheetCsv
  };
});
