/**
 * Teacher Result Portal - Main Application Controller
 * Designed specifically for Nigerian Primary & Secondary school teachers.
 * Focuses on extreme simplicity, fast score entry, accurate JSS broadsheets,
 * and elegant A4 student report cards.
 */

(function () {
  'use strict';

  // App State
  const state = {
    school: {},
    classes: [],
    subjects: [],
    students: [],
    scores: {},
    activeClassId: null,
    activeTab: 'scores', // 'scores' | 'broadsheet' | 'reportcard' | 'roster' | 'classes' | 'settings'
    activeSubjectId: null,
    saveDebounceTimer: null
  };

  // DOM Elements cache
  const el = {};

  // Initialize App
  document.addEventListener('DOMContentLoaded', async () => {
    cacheElements();
    setupNavigation();
    setupEventListeners();
    await loadInitialData();
  });

  function cacheElements() {
    el.activeClassTitle = document.getElementById('activeClassTitle');
    el.activeClassSubtitle = document.getElementById('activeClassSubtitle');
    el.activeClassPill = document.getElementById('activeClassPill');
    el.classSelector = document.getElementById('globalClassSelector');
    el.mobileClassSelector = document.getElementById('mobileClassSelector');
    el.toast = document.getElementById('toast');
    el.tabContent = document.getElementById('tabContent');
    el.modalContainer = document.getElementById('modalContainer');
  }

  // Load state from API / localStorage
  async function loadInitialData() {
    showToast('Loading portal data...', 'info');
    const data = await window.PortalAPI.loadData();

    state.school = data.school || {};
    state.classes = data.classes || [];
    state.subjects = data.subjects || [];
    state.students = data.students || [];
    state.scores = data.scores || {};

    if (state.classes.length > 0 && !state.activeClassId) {
      state.activeClassId = state.classes[0].id;
    }

    if (state.subjects.length > 0 && !state.activeSubjectId) {
      state.activeSubjectId = state.subjects[0].id;
    }

    updateGlobalHeader();
    renderCurrentTab();
  }

  // Update Global Header with active class details
  function updateGlobalHeader() {
    const activeClass = getActiveClass();

    // Populate global and mobile class selector dropdowns
    const optionsHtml = state.classes.map(c => `
      <option value="${c.id}" ${c.id === state.activeClassId ? 'selected' : ''}>
        ${c.name} (${c.term || '2nd Term'})
      </option>
    `).join('');

    if (el.classSelector) el.classSelector.innerHTML = optionsHtml;
    if (el.mobileClassSelector) el.mobileClassSelector.innerHTML = optionsHtml;

    if (activeClass) {
      const studentCount = getStudentsForActiveClass().length;
      if (el.activeClassTitle) el.activeClassTitle.textContent = activeClass.name;
      if (el.activeClassSubtitle) {
        el.activeClassSubtitle.textContent = `${activeClass.term} • ${activeClass.session || '2024/2025'} • ${activeClass.teacherName || 'Teacher'}`;
      }
      if (el.activeClassPill) {
        el.activeClassPill.textContent = `${studentCount} Students`;
        el.activeClassPill.className = 'inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold bg-emerald-100 text-emerald-800 shrink-0';
      }
    } else {
      if (el.activeClassTitle) el.activeClassTitle.textContent = 'No Class Selected';
      if (el.activeClassSubtitle) el.activeClassSubtitle.textContent = 'Create a class to begin';
      if (el.activeClassPill) el.activeClassPill.textContent = '0 Students';
    }
  }

  // Tab Navigation Handling
  function setupNavigation() {
    const navButtons = document.querySelectorAll('[data-tab-target]');
    navButtons.forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        const tab = btn.getAttribute('data-tab-target');
        switchTab(tab);
      });
    });

    const handleClassChange = (e) => {
      state.activeClassId = e.target.value;
      updateGlobalHeader();
      renderCurrentTab();
    };

    if (el.classSelector) el.classSelector.addEventListener('change', handleClassChange);
    if (el.mobileClassSelector) el.mobileClassSelector.addEventListener('change', handleClassChange);
  }

  function switchTab(tabName) {
    state.activeTab = tabName;

    // Update active nav button styles
    document.querySelectorAll('[data-tab-target]').forEach(btn => {
      const target = btn.getAttribute('data-tab-target');
      if (target === tabName) {
        btn.classList.add('nav-active', 'mobile-nav-active', 'text-emerald-700');
        btn.classList.remove('nav-inactive', 'text-gray-500');
      } else {
        btn.classList.remove('nav-active', 'mobile-nav-active', 'text-emerald-700');
        btn.classList.add('nav-inactive', 'text-gray-500');
      }
    });

    renderCurrentTab();
  }

  // Render content according to active tab
  function renderCurrentTab() {
    const activeClass = getActiveClass();
    const students = getStudentsForActiveClass();

    switch (state.activeTab) {
      case 'scores':
        renderScoresTab(activeClass, students);
        break;
      case 'broadsheet':
        renderBroadsheetTab(activeClass, students);
        break;
      case 'reportcard':
        renderReportCardTab(activeClass, students);
        break;
      case 'roster':
        renderRosterTab(activeClass, students);
        break;
      case 'classes':
        renderClassesTab();
        break;
      case 'settings':
        renderSettingsTab();
        break;
      default:
        renderScoresTab(activeClass, students);
    }
  }

  // --- TAB 1: FAST MOBILE SCORE ENTRY ---
  function renderScoresTab(activeClass, students) {
    if (!activeClass) {
      el.tabContent.innerHTML = renderNoClassEmptyState();
      return;
    }

    const activeSubjects = getActiveSubjects(activeClass);
    if (!state.activeSubjectId || !activeSubjects.some(s => s.id === state.activeSubjectId)) {
      state.activeSubjectId = activeSubjects[0] ? activeSubjects[0].id : null;
    }

    const currentSubject = activeSubjects.find(s => s.id === state.activeSubjectId);
    const rules = activeClass.rules || { ca1Max: 20, ca2Max: 20, examMax: 60 };

    el.tabContent.innerHTML = `
      <div class="space-y-4">
        <!-- Subject Selection Bar -->
        <div class="bg-white rounded-xl border border-gray-200 p-4 shadow-sm flex flex-wrap items-center justify-between gap-3">
          <div class="flex items-center gap-2 flex-1 min-w-[260px]">
            <label class="text-xs font-bold text-gray-700 whitespace-nowrap">Choose Subject:</label>
            <select id="scoreSubjectSelect" class="flex-1 text-xs sm:text-sm py-2 px-3 border border-gray-300 rounded-lg bg-white font-semibold text-slate-800 focus:ring-2 focus:ring-emerald-500 focus:outline-none">
              ${activeSubjects.map(s => `
                <option value="${s.id}" ${s.id === state.activeSubjectId ? 'selected' : ''}>
                  ${s.name} (${s.code || ''})
                </option>
              `).join('')}
            </select>
          </div>

          <div class="flex items-center gap-2">
            <span class="text-[11px] font-medium text-gray-500 hidden sm:inline">
              Max: CA1 (${rules.ca1Max}) + CA2 (${rules.ca2Max}) + Exam (${rules.examMax}) = 100
            </span>
            <button id="btnSwitchToBroadsheetQuick" class="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 text-emerald-800 border border-emerald-300 hover:bg-emerald-100 rounded-lg text-xs font-medium transition">
              <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path></svg>
              View Broadsheet
            </button>
          </div>
        </div>

        ${students.length === 0 ? `
          <div class="bg-white rounded-xl border border-gray-200 p-8 text-center text-gray-500 shadow-sm">
            <p class="text-sm font-semibold text-gray-700">No students found in ${activeClass.name}</p>
            <p class="text-xs text-gray-500 mt-1">Add student names in the "Roster & Students" tab to enter scores.</p>
            <button id="btnGoToRoster" class="mt-4 px-4 py-2 bg-emerald-600 text-white text-xs font-semibold rounded-lg hover:bg-emerald-700">
              Add Students Now
            </button>
          </div>
        ` : `
          <!-- Rapid Score Input Table -->
          <div class="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
            <div class="p-3 bg-slate-50 border-b border-gray-200 flex items-center justify-between">
              <span class="text-xs font-bold text-slate-800">
                Score Sheet: <span class="text-emerald-700">${currentSubject ? currentSubject.name : ''}</span>
              </span>
              <span id="saveStatusIndicator" class="text-[11px] text-emerald-600 font-semibold flex items-center gap-1">
                <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path></svg>
                Auto-saved
              </span>
            </div>

            <div class="overflow-x-auto">
              <table class="w-full text-xs text-left border-collapse">
                <thead>
                  <tr class="bg-slate-100 text-slate-700 border-b border-gray-300 font-bold text-[11px]">
                    <th class="py-2.5 px-3 w-10 text-center">S/N</th>
                    <th class="py-2.5 px-3 min-w-[180px]">Student Name</th>
                    <th class="py-2.5 px-2 w-20 text-center" title="Continuous Assessment 1 (Max ${rules.ca1Max})">CA 1 (${rules.ca1Max})</th>
                    <th class="py-2.5 px-2 w-20 text-center" title="Continuous Assessment 2 (Max ${rules.ca2Max})">CA 2 (${rules.ca2Max})</th>
                    <th class="py-2.5 px-2 w-20 text-center bg-slate-200/60 font-bold" title="Total Continuous Assessment">CA Tot (40)</th>
                    <th class="py-2.5 px-2 w-24 text-center" title="Terminal Examination (Max ${rules.examMax})">Exam (${rules.examMax})</th>
                    <th class="py-2.5 px-2 w-20 text-center bg-emerald-100 font-bold text-emerald-900">Total (100)</th>
                    <th class="py-2.5 px-2 w-16 text-center">Grade</th>
                    <th class="py-2.5 px-3 w-28 text-center">Exempt?</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-gray-200" id="scoreTableBody">
                  ${students.map((st, idx) => {
                    const studentScores = (state.scores[st.id] && state.scores[st.id][state.activeSubjectId]) || {};
                    const calc = window.GradingEngine.calculateSubjectScore(studentScores, {
                      ...rules,
                      gradingSystem: activeClass.gradingSystem || 'JSS_BROADSHEET'
                    });

                    return `
                      <tr class="hover:bg-emerald-50/40 transition-colors ${idx % 2 === 0 ? 'bg-white' : 'bg-slate-50/50'}" data-row-student="${st.id}">
                        <td class="py-2 px-3 text-center text-gray-500 font-medium">${idx + 1}</td>
                        <td class="py-2 px-3 font-semibold text-slate-800 whitespace-nowrap">
                          ${st.name}
                        </td>
                        <td class="py-1 px-2 text-center">
                          <input type="number" min="0" max="${rules.ca1Max}" inputmode="numeric"
                            data-student-id="${st.id}" data-field="ca1" value="${studentScores.ca1 !== undefined && studentScores.ca1 !== null ? studentScores.ca1 : ''}"
                            class="score-cell-input text-xs w-16 py-1.5 font-bold ${studentScores.isExempt ? 'opacity-30 pointer-events-none' : ''}"
                            placeholder="0-${rules.ca1Max}">
                        </td>
                        <td class="py-1 px-2 text-center">
                          <input type="number" min="0" max="${rules.ca2Max}" inputmode="numeric"
                            data-student-id="${st.id}" data-field="ca2" value="${studentScores.ca2 !== undefined && studentScores.ca2 !== null ? studentScores.ca2 : ''}"
                            class="score-cell-input text-xs w-16 py-1.5 font-bold ${studentScores.isExempt ? 'opacity-30 pointer-events-none' : ''}"
                            placeholder="0-${rules.ca2Max}">
                        </td>
                        <td class="py-1 px-2 text-center font-bold text-slate-700 bg-slate-100/60" id="live-catot-${st.id}">
                          ${calc.isExempt ? '-' : (calc.caTotal ?? '-')}
                        </td>
                        <td class="py-1 px-2 text-center">
                          <input type="number" min="0" max="${rules.examMax}" inputmode="numeric"
                            data-student-id="${st.id}" data-field="exam" value="${studentScores.exam !== undefined && studentScores.exam !== null ? studentScores.exam : ''}"
                            class="score-cell-input text-xs w-16 py-1.5 font-bold ${studentScores.isExempt ? 'opacity-30 pointer-events-none' : ''}"
                            placeholder="0-${rules.examMax}">
                        </td>
                        <td class="py-1 px-2 text-center font-black bg-emerald-50 text-emerald-950" id="live-total-${st.id}">
                          ${calc.isExempt ? '-' : (calc.total ?? '-')}
                        </td>
                        <td class="py-1 px-2 text-center font-bold" id="live-grade-${st.id}">
                          <span class="inline-block px-1.5 py-0.5 rounded text-[10px]" style="color: ${calc.color}; background-color: ${calc.bg};">
                            ${calc.grade}
                          </span>
                        </td>
                        <td class="py-1 px-3 text-center">
                          <label class="inline-flex items-center cursor-pointer gap-1 text-[11px] text-gray-500">
                            <input type="checkbox" data-student-id="${st.id}" data-field="isExempt" ${studentScores.isExempt ? 'checked' : ''} class="exempt-toggle rounded text-emerald-600 focus:ring-emerald-500">
                            <span>Exempt</span>
                          </label>
                        </td>
                      </tr>
                    `;
                  }).join('')}
                </tbody>
              </table>
            </div>
          </div>
        `}
      </div>
    `;

    // Event Listeners for Scores Tab
    const subjSelect = document.getElementById('scoreSubjectSelect');
    if (subjSelect) {
      subjSelect.addEventListener('change', (e) => {
        state.activeSubjectId = e.target.value;
        renderScoresTab(activeClass, students);
      });
    }

    const btnBroadsheet = document.getElementById('btnSwitchToBroadsheetQuick');
    if (btnBroadsheet) {
      btnBroadsheet.addEventListener('click', () => switchTab('broadsheet'));
    }

    const btnGoRoster = document.getElementById('btnGoToRoster');
    if (btnGoRoster) {
      btnGoRoster.addEventListener('click', () => switchTab('roster'));
    }

    // Attach keystroke handlers for score inputs
    attachScoreInputListeners(activeClass);
  }

  // Attach live calculation and auto-advance keystrokes
  function attachScoreInputListeners(activeClass) {
    const inputs = document.querySelectorAll('.score-cell-input');
    const rules = activeClass.rules || { ca1Max: 20, ca2Max: 20, examMax: 60 };

    inputs.forEach((inp, index) => {
      // Live calculation on input
      inp.addEventListener('input', (e) => {
        const studentId = inp.getAttribute('data-student-id');
        const field = inp.getAttribute('data-field');
        const val = e.target.value;

        // Validation limits
        const maxVal = field === 'ca1' ? rules.ca1Max : (field === 'ca2' ? rules.ca2Max : rules.examMax);
        if (val !== '' && Number(val) > maxVal) {
          inp.classList.add('invalid-score');
        } else {
          inp.classList.remove('invalid-score');
        }

        updateLiveStudentRow(studentId, activeClass);
        scheduleScoreSave();
      });

      // Rapid mobile/desktop enter key advancement
      inp.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          if (inputs[index + 1]) {
            inputs[index + 1].focus();
            inputs[index + 1].select();
          }
        }
      });
    });

    // Exempt toggle listeners
    document.querySelectorAll('.exempt-toggle').forEach(chk => {
      chk.addEventListener('change', (e) => {
        const studentId = chk.getAttribute('data-student-id');
        const isExempt = e.target.checked;
        const row = document.querySelector(`[data-row-student="${studentId}"]`);

        if (!state.scores[studentId]) state.scores[studentId] = {};
        if (!state.scores[studentId][state.activeSubjectId]) state.scores[studentId][state.activeSubjectId] = {};
        state.scores[studentId][state.activeSubjectId].isExempt = isExempt;

        if (row) {
          row.querySelectorAll('.score-cell-input').forEach(input => {
            if (isExempt) {
              input.classList.add('opacity-30', 'pointer-events-none');
            } else {
              input.classList.remove('opacity-30', 'pointer-events-none');
            }
          });
        }

        updateLiveStudentRow(studentId, activeClass);
        scheduleScoreSave();
      });
    });
  }

  // Update live row DOM without whole table redraw
  function updateLiveStudentRow(studentId, activeClass) {
    const rules = activeClass.rules || { ca1Max: 20, ca2Max: 20, examMax: 60 };
    const row = document.querySelector(`[data-row-student="${studentId}"]`);
    if (!row) return;

    const ca1Input = row.querySelector('[data-field="ca1"]');
    const ca2Input = row.querySelector('[data-field="ca2"]');
    const examInput = row.querySelector('[data-field="exam"]');
    const exemptChk = row.querySelector('[data-field="isExempt"]');

    const ca1 = ca1Input && ca1Input.value !== '' ? Number(ca1Input.value) : null;
    const ca2 = ca2Input && ca2Input.value !== '' ? Number(ca2Input.value) : null;
    const exam = examInput && examInput.value !== '' ? Number(examInput.value) : null;
    const isExempt = exemptChk ? exemptChk.checked : false;

    if (!state.scores[studentId]) state.scores[studentId] = {};
    state.scores[studentId][state.activeSubjectId] = { ca1, ca2, exam, isExempt };

    const calc = window.GradingEngine.calculateSubjectScore({ ca1, ca2, exam, isExempt }, {
      ...rules,
      gradingSystem: activeClass.gradingSystem || 'JSS_BROADSHEET'
    });

    const caTotCell = document.getElementById(`live-catot-${studentId}`);
    const totalCell = document.getElementById(`live-total-${studentId}`);
    const gradeCell = document.getElementById(`live-grade-${studentId}`);

    if (caTotCell) caTotCell.textContent = calc.isExempt ? '-' : (calc.caTotal ?? '-');
    if (totalCell) totalCell.textContent = calc.isExempt ? '-' : (calc.total ?? '-');
    if (gradeCell) {
      gradeCell.innerHTML = `
        <span class="inline-block px-1.5 py-0.5 rounded text-[10px]" style="color: ${calc.color}; background-color: ${calc.bg};">
          ${calc.grade}
        </span>
      `;
    }
  }

  // Debounced auto-save scores
  function scheduleScoreSave() {
    const indicator = document.getElementById('saveStatusIndicator');
    if (indicator) {
      indicator.innerHTML = `<span class="text-amber-600 font-semibold animate-pulse">Saving...</span>`;
    }

    clearTimeout(state.saveDebounceTimer);
    state.saveDebounceTimer = setTimeout(async () => {
      await window.PortalAPI.saveScores({ batch: state.scores });
      if (indicator) {
        indicator.innerHTML = `
          <svg class="w-3.5 h-3.5 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path></svg>
          <span class="text-emerald-600 font-semibold">Auto-saved</span>
        `;
      }
    }, 600);
  }

  // --- TAB 2: BROADSHEET VIEW ---
  function renderBroadsheetTab(activeClass, students) {
    if (!activeClass) {
      el.tabContent.innerHTML = renderNoClassEmptyState();
      return;
    }

    el.tabContent.innerHTML = `<div id="broadsheetMountArea"></div>`;
    window.BroadsheetView.render(
      'broadsheetMountArea',
      activeClass,
      state.subjects,
      students,
      state.scores,
      (studentId) => {
        // Direct transition from broadsheet row to student's report card!
        switchTab('reportcard');
        window.ReportCardView.render('reportCardMountArea', activeClass, state.subjects, students, state.scores, state.school, studentId);
      }
    );
  }

  // --- TAB 3: REPORT CARD VIEW ---
  function renderReportCardTab(activeClass, students) {
    if (!activeClass) {
      el.tabContent.innerHTML = renderNoClassEmptyState();
      return;
    }

    el.tabContent.innerHTML = `<div id="reportCardMountArea"></div>`;
    window.ReportCardView.render(
      'reportCardMountArea',
      activeClass,
      state.subjects,
      students,
      state.scores,
      state.school
    );
  }

  // --- TAB 4: ROSTER & STUDENTS MANAGEMENT ---
  function renderRosterTab(activeClass, students) {
    if (!activeClass) {
      el.tabContent.innerHTML = renderNoClassEmptyState();
      return;
    }

    const isTerm2Or3 = activeClass.term === '2nd Term' || activeClass.term === '3rd Term';
    const isTerm3 = activeClass.term === '3rd Term';

    el.tabContent.innerHTML = `
      <div class="space-y-6">
        <!-- Roster Top Action Bar -->
        <div class="bg-white rounded-xl border border-gray-200 p-4 shadow-sm flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 class="text-sm font-bold text-slate-800">Class Roster: ${activeClass.name}</h2>
            <p class="text-xs text-gray-500">${students.length} students enrolled • ${activeClass.term}</p>
          </div>

          <div class="flex items-center gap-2">
            <button id="btnOpenBulkAddModal" class="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-lg shadow-sm transition">
              <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"></path></svg>
              Bulk Paste Names
            </button>
            <button id="btnOpenAddStudentModal" class="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-900 text-white text-xs font-semibold rounded-lg shadow-sm transition">
              + Add Single Student
            </button>
          </div>
        </div>

        <!-- Student Roster Table -->
        <div class="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <div class="p-3 bg-slate-50 border-b border-gray-200 font-bold text-xs text-slate-700">
            Enrolled Students & Previous Term Carry-Over
          </div>
          <div class="overflow-x-auto">
            <table class="w-full text-xs text-left border-collapse">
              <thead>
                <tr class="bg-slate-100 text-slate-700 border-b border-gray-300 font-bold">
                  <th class="py-2.5 px-3 w-10 text-center">S/N</th>
                  <th class="py-2.5 px-3">Student Name</th>
                  <th class="py-2.5 px-3 w-28">Admission No</th>
                  <th class="py-2.5 px-2 w-20 text-center">Gender</th>
                  ${isTerm2Or3 ? `
                    <th class="py-2.5 px-3 w-32 text-center bg-blue-50/60" title="1st Term Total Carry-over Score">
                      1st Term Total
                    </th>
                  ` : ''}
                  ${isTerm3 ? `
                    <th class="py-2.5 px-3 w-32 text-center bg-sky-50/60" title="2nd Term Total Carry-over Score">
                      2nd Term Total
                    </th>
                  ` : ''}
                  <th class="py-2.5 px-3 w-28 text-center">Actions</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-gray-200">
                ${students.length === 0 ? `
                  <tr>
                    <td colspan="${isTerm3 ? 7 : (isTerm2Or3 ? 6 : 5)}" class="py-8 text-center text-gray-500">
                      No students yet. Click "Bulk Paste Names" to paste names from WhatsApp or Excel!
                    </td>
                  </tr>
                ` : students.map((st, idx) => `
                  <tr class="hover:bg-slate-50">
                    <td class="py-2 px-3 text-center text-gray-500">${idx + 1}</td>
                    <td class="py-2 px-3 font-semibold text-slate-800">${st.name}</td>
                    <td class="py-2 px-3 text-gray-500">${st.admissionNo || '-'}</td>
                    <td class="py-2 px-2 text-center font-medium">${st.gender === 'F' ? 'Female' : 'Male'}</td>
                    ${isTerm2Or3 ? `
                      <td class="py-1 px-3 text-center bg-blue-50/40">
                        <input type="number" data-student-carryover="${st.id}" data-field="term1Total"
                          value="${st.term1Total !== null && st.term1Total !== undefined ? st.term1Total : ''}"
                          placeholder="e.g. 1071" class="w-24 text-center py-1 border border-gray-300 rounded font-semibold text-xs">
                      </td>
                    ` : ''}
                    ${isTerm3 ? `
                      <td class="py-1 px-3 text-center bg-sky-50/40">
                        <input type="number" data-student-carryover="${st.id}" data-field="term2Total"
                          value="${st.term2Total !== null && st.term2Total !== undefined ? st.term2Total : ''}"
                          placeholder="e.g. 1250" class="w-24 text-center py-1 border border-gray-300 rounded font-semibold text-xs">
                      </td>
                    ` : ''}
                    <td class="py-2 px-3 text-center">
                      <button data-delete-student="${st.id}" class="text-red-600 hover:text-red-800 text-[11px] font-semibold">
                        Remove
                      </button>
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>

        <!-- Subjects Configuration for this Class -->
        <div class="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
          <div class="flex items-center justify-between mb-3 border-b border-gray-200 pb-2">
            <div>
              <h3 class="text-xs font-bold text-slate-800 uppercase">Subjects Offered by ${activeClass.name}</h3>
              <p class="text-[11px] text-gray-500">Toggle subjects active for this class or add new custom subjects</p>
            </div>
            <button id="btnOpenAddSubjectModal" class="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-medium rounded border border-slate-300">
              + Custom Subject
            </button>
          </div>

          <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5">
            ${state.subjects.map(subj => {
              const isActive = !activeClass.subjects || activeClass.subjects.includes(subj.id);
              return `
                <label class="flex items-center gap-2 p-2 border rounded-lg text-xs cursor-pointer ${isActive ? 'bg-emerald-50/60 border-emerald-300 text-emerald-950 font-semibold' : 'bg-gray-50 border-gray-200 text-gray-500'}">
                  <input type="checkbox" data-toggle-subject="${subj.id}" ${isActive ? 'checked' : ''} class="rounded text-emerald-600 focus:ring-emerald-500">
                  <span class="truncate">${subj.name}</span>
                </label>
              `;
            }).join('')}
          </div>
        </div>
      </div>
    `;

    // Listeners for Roster
    const btnBulk = document.getElementById('btnOpenBulkAddModal');
    if (btnBulk) btnBulk.addEventListener('click', openBulkAddModal);

    const btnSingle = document.getElementById('btnOpenAddStudentModal');
    if (btnSingle) btnSingle.addEventListener('click', openAddStudentModal);

    const btnAddSubj = document.getElementById('btnOpenAddSubjectModal');
    if (btnAddSubj) btnAddSubj.addEventListener('click', openAddSubjectModal);

    // Carry-over total inputs listener
    document.querySelectorAll('[data-student-carryover]').forEach(input => {
      input.addEventListener('change', async (e) => {
        const studentId = input.getAttribute('data-student-carryover');
        const field = input.getAttribute('data-field');
        const student = state.students.find(s => s.id === studentId);
        if (student) {
          student[field] = e.target.value !== '' ? Number(e.target.value) : null;
          await window.PortalAPI.saveStudents(student);
          showToast(`Updated ${field === 'term1Total' ? '1st' : '2nd'} term total for ${student.name}`, 'success');
        }
      });
    });

    // Delete student listener
    document.querySelectorAll('[data-delete-student]').forEach(btn => {
      btn.addEventListener('click', async () => {
        const studentId = btn.getAttribute('data-delete-student');
        const student = state.students.find(s => s.id === studentId);
        if (confirm(`Remove student "${student ? student.name : ''}" from this class?`)) {
          await window.PortalAPI.deleteStudent(studentId);
          state.students = state.students.filter(s => s.id !== studentId);
          if (state.scores[studentId]) delete state.scores[studentId];
          updateGlobalHeader();
          renderRosterTab(activeClass, getStudentsForActiveClass());
          showToast('Student removed', 'info');
        }
      });
    });

    // Toggle subjects listener
    document.querySelectorAll('[data-toggle-subject]').forEach(chk => {
      chk.addEventListener('change', async (e) => {
        const subjId = chk.getAttribute('data-toggle-subject');
        if (!activeClass.subjects) activeClass.subjects = state.subjects.map(s => s.id);

        if (e.target.checked) {
          if (!activeClass.subjects.includes(subjId)) activeClass.subjects.push(subjId);
        } else {
          activeClass.subjects = activeClass.subjects.filter(id => id !== subjId);
        }

        await window.PortalAPI.saveClass(activeClass);
        renderRosterTab(activeClass, students);
        showToast('Updated active subjects for class', 'success');
      });
    });
  }

  // --- TAB 5: CLASSES & ASSESSMENT RULES SETUP ---
  function renderClassesTab() {
    el.tabContent.innerHTML = `
      <div class="space-y-6">
        <div class="bg-white rounded-xl border border-gray-200 p-4 shadow-sm flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 class="text-sm font-bold text-slate-800">Classes & Assessment Setup</h2>
            <p class="text-xs text-gray-500">Configure class names, school levels, CA & Exam rules, and aggregate terms</p>
          </div>
          <button id="btnCreateNewClass" class="inline-flex items-center gap-1.5 px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-lg shadow-sm transition">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"></path></svg>
            Create New Class
          </button>
        </div>

        <!-- Class Cards Grid -->
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          ${state.classes.map(c => {
            const isSelected = c.id === state.activeClassId;
            const studentCount = state.students.filter(s => s.classId === c.id).length;
            const categoryObj = window.GradingEngine.CATEGORIES[c.category] || window.GradingEngine.CATEGORIES.JSS_1_3;
            const rules = c.rules || { ca1Max: 20, ca2Max: 20, examMax: 60 };

            return `
              <div class="bg-white rounded-xl border ${isSelected ? 'border-2 border-emerald-600 ring-2 ring-emerald-100' : 'border-gray-200'} p-5 shadow-sm flex flex-col justify-between">
                <div>
                  <div class="flex items-center justify-between mb-2">
                    <span class="inline-block px-2 py-0.5 rounded text-[10px] font-bold ${categoryObj.active ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-700'}">
                      ${categoryObj.name}
                    </span>
                    <span class="text-[11px] font-semibold text-slate-500">${c.term || '2nd Term'}</span>
                  </div>

                  <h3 class="text-base font-bold text-slate-900">${c.name}</h3>
                  <p class="text-xs text-gray-500 mt-0.5">Session: ${c.session || '2024/2025'} • Teacher: ${c.teacherName || 'Form Teacher'}</p>

                  <div class="mt-4 pt-3 border-t border-gray-100 grid grid-cols-2 gap-2 text-xs">
                    <div>Students: <strong class="text-slate-800">${studentCount}</strong></div>
                    <div>CA / Exam: <strong class="text-slate-800">${(rules.ca1Max||20)+(rules.ca2Max||20)} / ${rules.examMax||60}</strong></div>
                    <div class="col-span-2 text-[11px] text-gray-500">
                      Aggregation: <span class="font-medium text-slate-700">${c.term === '1st Term' ? '1st Term only' : (c.term === '2nd Term' ? '1st + 2nd Aggregate' : '1st + 2nd + 3rd Aggregate')}</span>
                    </div>
                  </div>
                </div>

                <div class="mt-5 pt-3 border-t border-gray-100 flex items-center justify-between gap-2">
                  <button data-select-class="${c.id}" class="flex-1 py-1.5 px-3 rounded-lg text-xs font-semibold ${isSelected ? 'bg-emerald-700 text-white' : 'bg-slate-100 text-slate-800 hover:bg-slate-200'} transition">
                    ${isSelected ? 'Active Class' : 'Select Class'}
                  </button>
                  <button data-edit-class="${c.id}" class="p-1.5 text-gray-500 hover:text-slate-800 border rounded-lg" title="Edit Class Settings">
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"></path></svg>
                  </button>
                  <button data-delete-class="${c.id}" class="p-1.5 text-red-500 hover:text-red-700 border rounded-lg" title="Delete Class">
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                  </button>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;

    // Listeners for Classes Tab
    const btnNewClass = document.getElementById('btnCreateNewClass');
    if (btnNewClass) btnNewClass.addEventListener('click', () => openClassModal());

    document.querySelectorAll('[data-select-class]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.activeClassId = btn.getAttribute('data-select-class');
        updateGlobalHeader();
        renderClassesTab();
        showToast('Switched active class', 'info');
      });
    });

    document.querySelectorAll('[data-edit-class]').forEach(btn => {
      btn.addEventListener('click', () => {
        const cId = btn.getAttribute('data-edit-class');
        const c = state.classes.find(item => item.id === cId);
        if (c) openClassModal(c);
      });
    });

    document.querySelectorAll('[data-delete-class]').forEach(btn => {
      btn.addEventListener('click', async () => {
        const cId = btn.getAttribute('data-delete-class');
        const c = state.classes.find(item => item.id === cId);
        if (confirm(`Are you sure you want to delete class "${c ? c.name : ''}" and its student records?`)) {
          await window.PortalAPI.deleteClass(cId);
          state.classes = state.classes.filter(item => item.id !== cId);
          if (state.activeClassId === cId) {
            state.activeClassId = state.classes[0] ? state.classes[0].id : null;
          }
          updateGlobalHeader();
          renderClassesTab();
          showToast('Class deleted', 'info');
        }
      });
    });
  }

  // --- TAB 6: SETTINGS & SCHOOL PROFILE ---
  function renderSettingsTab() {
    const school = state.school || {};

    el.tabContent.innerHTML = `
      <div class="max-w-2xl mx-auto space-y-6">
        <div class="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
          <h2 class="text-base font-bold text-slate-800 mb-1">School Profile & Report Card Branding</h2>
          <p class="text-xs text-gray-500 mb-5">These details appear at the top of every generated student report card</p>

          <form id="schoolSettingsForm" class="space-y-4 text-xs">
            <div>
              <label class="block font-semibold text-slate-700 mb-1">School Name:</label>
              <input type="text" id="schoolNameInput" value="${school.name || ''}" class="w-full p-2.5 border rounded-lg font-semibold focus:ring-2 focus:ring-emerald-500">
            </div>
            <div>
              <label class="block font-semibold text-slate-700 mb-1">School Motto:</label>
              <input type="text" id="schoolMottoInput" value="${school.motto || ''}" class="w-full p-2.5 border rounded-lg focus:ring-2 focus:ring-emerald-500">
            </div>
            <div>
              <label class="block font-semibold text-slate-700 mb-1">Address & Location:</label>
              <input type="text" id="schoolAddressInput" value="${school.address || ''}" class="w-full p-2.5 border rounded-lg focus:ring-2 focus:ring-emerald-500">
            </div>
            <div class="grid grid-cols-2 gap-3">
              <div>
                <label class="block font-semibold text-slate-700 mb-1">Phone Number:</label>
                <input type="text" id="schoolPhoneInput" value="${school.phone || ''}" class="w-full p-2.5 border rounded-lg focus:ring-2 focus:ring-emerald-500">
              </div>
              <div>
                <label class="block font-semibold text-slate-700 mb-1">Next Resumption Date:</label>
                <input type="text" id="schoolResumptionInput" value="${school.resumptionDate || ''}" placeholder="e.g. Monday, 28th April, 2025" class="w-full p-2.5 border rounded-lg font-medium focus:ring-2 focus:ring-emerald-500">
              </div>
            </div>

            <div class="pt-3">
              <button type="submit" class="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg shadow-sm transition">
                Save School Profile
              </button>
            </div>
          </form>
        </div>

        <!-- Sample Broadsheet Reload Card -->
        <div class="bg-slate-50 border border-slate-200 rounded-xl p-5 shadow-sm">
          <div class="flex items-center justify-between">
            <div>
              <h3 class="text-xs font-bold text-slate-800">Sample JSS ONE Broadsheet Dataset</h3>
              <p class="text-[11px] text-gray-500 mt-0.5">20 real student records with 17 subjects from Mr. Pat-Igemoh Emmanuel</p>
            </div>
            <button id="btnReloadSampleData" class="px-3 py-1.5 bg-slate-800 hover:bg-slate-900 text-white text-xs font-semibold rounded-lg shadow-sm">
              Reload Sample Data
            </button>
          </div>
        </div>
      </div>
    `;

    // Save school profile
    const form = document.getElementById('schoolSettingsForm');
    if (form) {
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const updated = {
          name: document.getElementById('schoolNameInput').value,
          motto: document.getElementById('schoolMottoInput').value,
          address: document.getElementById('schoolAddressInput').value,
          phone: document.getElementById('schoolPhoneInput').value,
          resumptionDate: document.getElementById('schoolResumptionInput').value
        };
        await window.PortalAPI.saveSchool(updated);
        state.school = { ...state.school, ...updated };
        showToast('School profile saved successfully', 'success');
      });
    }

    // Reload sample data button
    const btnReload = document.getElementById('btnReloadSampleData');
    if (btnReload) {
      btnReload.addEventListener('click', async () => {
        if (confirm('Reload the sample JSS ONE broadsheet dataset? Any custom changes will be overwritten.')) {
          const fresh = await window.PortalAPI.resetToSample();
          state.school = fresh.school;
          state.classes = fresh.classes;
          state.subjects = fresh.subjects;
          state.students = fresh.students;
          state.scores = fresh.scores;
          state.activeClassId = state.classes[0].id;
          state.activeSubjectId = state.subjects[0].id;
          updateGlobalHeader();
          renderSettingsTab();
          showToast('Sample dataset restored successfully!', 'success');
        }
      });
    }
  }

  // --- MODAL: CREATE / EDIT CLASS ---
  function openClassModal(editingClass = null) {
    const isEdit = Boolean(editingClass);
    const catKeys = Object.keys(window.GradingEngine.CATEGORIES);
    const rules = editingClass?.rules || { ca1Max: 20, ca2Max: 20, examMax: 60, aggregateMode: 'template_broadsheet' };

    el.modalContainer.innerHTML = `
      <div class="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
        <div class="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
          <div class="flex items-center justify-between border-b pb-3">
            <h3 class="text-sm font-bold text-slate-800">
              ${isEdit ? 'Edit Class & Assessment Rules' : 'Create New Class'}
            </h3>
            <button id="btnCloseModal" class="text-gray-400 hover:text-gray-600 text-lg">&times;</button>
          </div>

          <form id="classModalForm" class="space-y-4 text-xs">
            <div>
              <label class="block font-semibold text-slate-700 mb-1">Class Name:</label>
              <input type="text" id="modalClassName" required value="${editingClass?.name || ''}" placeholder="e.g. JSS ONE, JSS 2 Diamond, JSS 3 A"
                class="w-full p-2.5 border rounded-lg font-semibold focus:ring-2 focus:ring-emerald-500">
            </div>

            <!-- Category / School Level Engine -->
            <div>
              <label class="block font-semibold text-slate-700 mb-1">School Level & Grading Engine:</label>
              <select id="modalClassCategory" class="w-full p-2.5 border rounded-lg font-medium bg-white focus:ring-2 focus:ring-emerald-500">
                ${catKeys.map(k => {
                  const cat = window.GradingEngine.CATEGORIES[k];
                  const sel = (editingClass?.category === k) || (!editingClass && k === 'JSS_1_3');
                  return `
                    <option value="${cat.id}" ${sel ? 'selected' : ''}>
                      ${cat.name} ${cat.active ? '★ (Active Engine)' : ''}
                    </option>
                  `;
                }).join('')}
              </select>
              <p class="text-[10px] text-gray-500 mt-1">
                JSS 1 - 3 is the active operational broadsheet engine. Other levels provide extensible architectural presets.
              </p>
            </div>

            <div class="grid grid-cols-2 gap-3">
              <div>
                <label class="block font-semibold text-slate-700 mb-1">Academic Session:</label>
                <input type="text" id="modalClassSession" value="${editingClass?.session || '2024/2025'}" placeholder="2024/2025"
                  class="w-full p-2 border rounded-lg focus:ring-2 focus:ring-emerald-500">
              </div>
              <div>
                <label class="block font-semibold text-slate-700 mb-1">Select Term:</label>
                <select id="modalClassTerm" class="w-full p-2 border rounded-lg font-semibold bg-white focus:ring-2 focus:ring-emerald-500">
                  <option value="1st Term" ${editingClass?.term === '1st Term' ? 'selected' : ''}>1st Term (No Aggregate)</option>
                  <option value="2nd Term" ${(editingClass?.term === '2nd Term' || !editingClass) ? 'selected' : ''}>2nd Term (1st & 2nd Aggregate)</option>
                  <option value="3rd Term" ${editingClass?.term === '3rd Term' ? 'selected' : ''}>3rd Term (All 3 Terms Aggregate)</option>
                </select>
              </div>
            </div>

            <div>
              <label class="block font-semibold text-slate-700 mb-1">Class Teacher's Name:</label>
              <input type="text" id="modalTeacherName" value="${editingClass?.teacherName || 'MR. PAT-IGEMOH EMMANUEL'}" placeholder="e.g. MR. PAT-IGEMOH EMMANUEL"
                class="w-full p-2 border rounded-lg font-medium focus:ring-2 focus:ring-emerald-500">
            </div>

            <!-- CA & Exam Rules Breakdown -->
            <div class="p-3 bg-slate-50 border rounded-xl space-y-2">
              <span class="block font-bold text-slate-800 text-[11px] uppercase">CA & Exam Rules (Per Subject)</span>
              <div class="grid grid-cols-3 gap-2">
                <div>
                  <label class="block text-[10px] text-gray-600 mb-0.5">CA 1 Max:</label>
                  <input type="number" id="modalRuleCa1" value="${rules.ca1Max || 20}" class="w-full p-1.5 border rounded text-center font-bold">
                </div>
                <div>
                  <label class="block text-[10px] text-gray-600 mb-0.5">CA 2 Max:</label>
                  <input type="number" id="modalRuleCa2" value="${rules.ca2Max || 20}" class="w-full p-1.5 border rounded text-center font-bold">
                </div>
                <div>
                  <label class="block text-[10px] text-gray-600 mb-0.5">Exam Max:</label>
                  <input type="number" id="modalRuleExam" value="${rules.examMax || 60}" class="w-full p-1.5 border rounded text-center font-bold">
                </div>
              </div>
              <p class="text-[10px] text-gray-500 pt-1">
                Total continuous assessment = <strong id="liveCaTotLabel">${(rules.ca1Max||20) + (rules.ca2Max||20)}</strong> marks. Total subject score = <strong>100</strong> marks.
              </p>
            </div>

            <div class="pt-2 flex items-center justify-end gap-2 border-t">
              <button type="button" id="btnCancelModal" class="px-3 py-2 text-gray-600 hover:text-gray-800 text-xs font-semibold">
                Cancel
              </button>
              <button type="submit" class="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-lg shadow-sm">
                ${isEdit ? 'Save Changes' : 'Create Class'}
              </button>
            </div>
          </form>
        </div>
      </div>
    `;

    const close = () => { el.modalContainer.innerHTML = ''; };
    document.getElementById('btnCloseModal').addEventListener('click', close);
    document.getElementById('btnCancelModal').addEventListener('click', close);

    const ca1Inp = document.getElementById('modalRuleCa1');
    const ca2Inp = document.getElementById('modalRuleCa2');
    const liveTot = document.getElementById('liveCaTotLabel');

    const updateLiveTot = () => {
      const c1 = Number(ca1Inp.value) || 0;
      const c2 = Number(ca2Inp.value) || 0;
      if (liveTot) liveTot.textContent = c1 + c2;
    };
    ca1Inp.addEventListener('input', updateLiveTot);
    ca2Inp.addEventListener('input', updateLiveTot);

    document.getElementById('classModalForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const payload = {
        id: editingClass ? editingClass.id : null,
        name: document.getElementById('modalClassName').value.trim(),
        category: document.getElementById('modalClassCategory').value,
        session: document.getElementById('modalClassSession').value.trim(),
        term: document.getElementById('modalClassTerm').value,
        teacherName: document.getElementById('modalTeacherName').value.trim(),
        rules: {
          ca1Max: Number(ca1Inp.value) || 20,
          ca2Max: Number(ca2Inp.value) || 20,
          examMax: Number(document.getElementById('modalRuleExam').value) || 60,
          aggregateMode: 'template_broadsheet'
        },
        subjects: editingClass?.subjects || state.subjects.map(s => s.id)
      };

      const saved = await window.PortalAPI.saveClass(payload);
      if (!isEdit) {
        state.classes.push(saved);
        state.activeClassId = saved.id;
      } else {
        const idx = state.classes.findIndex(c => c.id === saved.id);
        if (idx !== -1) state.classes[idx] = saved;
      }

      close();
      updateGlobalHeader();
      renderClassesTab();
      showToast(isEdit ? 'Class updated!' : 'Class created successfully!', 'success');
    });
  }

  // --- MODAL: BULK PASTE STUDENTS ---
  function openBulkAddModal() {
    const activeClass = getActiveClass();
    if (!activeClass) return;

    el.modalContainer.innerHTML = `
      <div class="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
        <div class="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4">
          <div class="flex items-center justify-between border-b pb-3">
            <div>
              <h3 class="text-sm font-bold text-slate-800">Bulk Paste Student Names</h3>
              <p class="text-[11px] text-gray-500">Paste your class list directly from WhatsApp or Excel (one name per line)</p>
            </div>
            <button id="btnCloseModal" class="text-gray-400 hover:text-gray-600 text-lg">&times;</button>
          </div>

          <form id="bulkAddForm" class="space-y-3 text-xs">
            <div>
              <textarea id="bulkNamesTextarea" rows="10" required
                placeholder="AGBOLUAYE FATHIA&#10;AJULOOPIN OLUWADARASIMI&#10;AKINTUNDE AYOMIDE HANOT&#10;ALASHE SEKUNMIDAYO&#10;ANTHONY BRIGHT"
                class="w-full p-3 border border-gray-300 rounded-lg font-mono text-xs focus:ring-2 focus:ring-emerald-500"></textarea>
            </div>
            <p class="text-[11px] text-gray-500">
              Tip: Blank lines will be skipped automatically. Student admission numbers will be assigned automatically if omitted.
            </p>

            <div class="pt-2 flex items-center justify-end gap-2 border-t">
              <button type="button" id="btnCancelModal" class="px-3 py-2 text-gray-600 hover:text-gray-800 text-xs font-semibold">
                Cancel
              </button>
              <button type="submit" class="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-lg shadow-sm">
                Import Student Names
              </button>
            </div>
          </form>
        </div>
      </div>
    `;

    const close = () => { el.modalContainer.innerHTML = ''; };
    document.getElementById('btnCloseModal').addEventListener('click', close);
    document.getElementById('btnCancelModal').addEventListener('click', close);

    document.getElementById('bulkAddForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const text = document.getElementById('bulkNamesTextarea').value;
      const lines = text.split('\n').map(l => l.trim()).filter(Boolean);

      if (lines.length === 0) {
        showToast('Please paste at least one student name', 'info');
        return;
      }

      const newStudents = lines.map((name, idx) => ({
        id: 'stu-' + Date.now() + '-' + idx,
        classId: activeClass.id,
        name: name.toUpperCase(),
        gender: 'M',
        admissionNo: `ADM/${new Date().getFullYear().toString().slice(-2)}/${(state.students.length + idx + 1).toString().padStart(3, '0')}`,
        term1Total: null,
        term2Total: null
      }));

      await window.PortalAPI.saveStudents(newStudents);
      state.students.push(...newStudents);

      close();
      updateGlobalHeader();
      renderRosterTab(activeClass, getStudentsForActiveClass());
      showToast(`Imported ${newStudents.length} students into ${activeClass.name}!`, 'success');
    });
  }

  // --- MODAL: ADD SINGLE STUDENT ---
  function openAddStudentModal() {
    const activeClass = getActiveClass();
    if (!activeClass) return;

    el.modalContainer.innerHTML = `
      <div class="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
        <div class="bg-white rounded-2xl max-w-sm w-full p-5 shadow-2xl space-y-4">
          <div class="flex items-center justify-between border-b pb-2">
            <h3 class="text-sm font-bold text-slate-800">Add Single Student</h3>
            <button id="btnCloseModal" class="text-gray-400 hover:text-gray-600 text-lg">&times;</button>
          </div>

          <form id="singleStudentForm" class="space-y-3 text-xs">
            <div>
              <label class="block font-semibold text-slate-700 mb-1">Full Name:</label>
              <input type="text" id="singleStudentName" required placeholder="SURNAME FIRSTNAME" class="w-full p-2 border rounded-lg font-semibold uppercase">
            </div>
            <div>
              <label class="block font-semibold text-slate-700 mb-1">Admission Number (Optional):</label>
              <input type="text" id="singleStudentAdm" placeholder="e.g. LCC/24/025" class="w-full p-2 border rounded-lg">
            </div>
            <div>
              <label class="block font-semibold text-slate-700 mb-1">Gender:</label>
              <select id="singleStudentGender" class="w-full p-2 border rounded-lg bg-white">
                <option value="M">Male</option>
                <option value="F">Female</option>
              </select>
            </div>

            <div class="pt-2 flex items-center justify-end gap-2 border-t">
              <button type="button" id="btnCancelModal" class="px-3 py-1.5 text-gray-600 text-xs">Cancel</button>
              <button type="submit" class="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-lg">
                Add Student
              </button>
            </div>
          </form>
        </div>
      </div>
    `;

    const close = () => { el.modalContainer.innerHTML = ''; };
    document.getElementById('btnCloseModal').addEventListener('click', close);
    document.getElementById('btnCancelModal').addEventListener('click', close);

    document.getElementById('singleStudentForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const newStudent = {
        id: 'stu-' + Date.now(),
        classId: activeClass.id,
        name: document.getElementById('singleStudentName').value.trim().toUpperCase(),
        admissionNo: document.getElementById('singleStudentAdm').value.trim() || `STU-${Date.now().toString().slice(-4)}`,
        gender: document.getElementById('singleStudentGender').value,
        term1Total: null,
        term2Total: null
      };

      await window.PortalAPI.saveStudents(newStudent);
      state.students.push(newStudent);

      close();
      updateGlobalHeader();
      renderRosterTab(activeClass, getStudentsForActiveClass());
      showToast(`Added ${newStudent.name}`, 'success');
    });
  }

  // --- MODAL: ADD CUSTOM SUBJECT ---
  function openAddSubjectModal() {
    el.modalContainer.innerHTML = `
      <div class="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
        <div class="bg-white rounded-2xl max-w-sm w-full p-5 shadow-2xl space-y-4">
          <div class="flex items-center justify-between border-b pb-2">
            <h3 class="text-sm font-bold text-slate-800">Add Custom Subject</h3>
            <button id="btnCloseModal" class="text-gray-400 hover:text-gray-600 text-lg">&times;</button>
          </div>

          <form id="customSubjectForm" class="space-y-3 text-xs">
            <div>
              <label class="block font-semibold text-slate-700 mb-1">Subject Name:</label>
              <input type="text" id="customSubjName" required placeholder="e.g. I.R.S, MUSIC, IGBO" class="w-full p-2 border rounded-lg font-semibold uppercase">
            </div>
            <div>
              <label class="block font-semibold text-slate-700 mb-1">Short Code (3 Letters):</label>
              <input type="text" id="customSubjCode" maxlength="4" placeholder="e.g. IRS" class="w-full p-2 border rounded-lg uppercase">
            </div>

            <div class="pt-2 flex items-center justify-end gap-2 border-t">
              <button type="button" id="btnCancelModal" class="px-3 py-1.5 text-gray-600 text-xs">Cancel</button>
              <button type="submit" class="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-lg">
                Add Subject
              </button>
            </div>
          </form>
        </div>
      </div>
    `;

    const close = () => { el.modalContainer.innerHTML = ''; };
    document.getElementById('btnCloseModal').addEventListener('click', close);
    document.getElementById('btnCancelModal').addEventListener('click', close);

    document.getElementById('customSubjectForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const newSubject = {
        id: 'subj-' + Date.now(),
        name: document.getElementById('customSubjName').value.trim().toUpperCase(),
        code: (document.getElementById('customSubjCode').value.trim() || 'SUB').toUpperCase()
      };

      await window.PortalAPI.saveSubjects(newSubject);
      state.subjects.push(newSubject);

      const activeClass = getActiveClass();
      if (activeClass) {
        if (!activeClass.subjects) activeClass.subjects = state.subjects.map(s => s.id);
        else activeClass.subjects.push(newSubject.id);
        await window.PortalAPI.saveClass(activeClass);
      }

      close();
      renderRosterTab(activeClass, getStudentsForActiveClass());
      showToast(`Added ${newSubject.name}`, 'success');
    });
  }

  // Helpers
  function getActiveClass() {
    return state.classes.find(c => c.id === state.activeClassId) || state.classes[0] || null;
  }

  function getStudentsForActiveClass() {
    const active = getActiveClass();
    if (!active) return [];
    return state.students.filter(s => s.classId === active.id);
  }

  function getActiveSubjects(activeClass) {
    if (!activeClass) return state.subjects;
    if (!activeClass.subjects || activeClass.subjects.length === 0) return state.subjects;
    return state.subjects.filter(s => activeClass.subjects.includes(s.id));
  }

  function renderNoClassEmptyState() {
    return `
      <div class="bg-white rounded-xl border border-gray-200 p-8 text-center text-gray-500 shadow-sm">
        <h3 class="text-base font-bold text-slate-800">No Class Created Yet</h3>
        <p class="text-xs text-gray-500 mt-1">Create your first class or reload the sample JSS ONE dataset.</p>
        <div class="mt-4 flex items-center justify-center gap-3">
          <button onclick="document.querySelector('[data-tab-target=classes]').click()" class="px-4 py-2 bg-emerald-600 text-white text-xs font-semibold rounded-lg hover:bg-emerald-700">
            Create Class
          </button>
        </div>
      </div>
    `;
  }

  function showToast(message, type = 'info') {
    if (!el.toast) return;
    el.toast.textContent = message;
    el.toast.className = `fixed bottom-16 sm:bottom-6 right-6 z-50 px-4 py-2 rounded-lg text-xs font-semibold shadow-lg transition-all duration-300 opacity-100 ${
      type === 'success' ? 'bg-emerald-800 text-white' :
      type === 'error' ? 'bg-red-800 text-white' : 'bg-slate-800 text-white'
    }`;

    setTimeout(() => {
      el.toast.className = 'opacity-0 pointer-events-none transition-all duration-300';
    }, 2500);
  }

  function setupEventListeners() {
    // Top-level keyboard shortcuts, etc.
  }

})();
