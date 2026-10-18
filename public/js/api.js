/**
 * Dual-Mode Data Provider for Teacher Portal
 * Syncs seamlessly with Express server, with transparent fallback
 * to localStorage for offline access on mobile devices.
 */

(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.PortalAPI = factory();
  }
})(typeof self !== 'undefined' ? self : this, function () {

  const STORAGE_KEY = 'NIGERIAN_TEACHER_PORTAL_DB_V1';
  let isOnlineServer = true;

  function getLocalFallback() {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      try { return JSON.parse(raw); } catch (e) { /* ignore */ }
    }
    const initial = window.SampleData ? window.SampleData.getInitialDataset() : {
      school: {}, classes: [], subjects: [], students: [], scores: {}
    };
    saveLocalFallback(initial);
    return initial;
  }

  function saveLocalFallback(data) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (e) {
      console.warn('localStorage quota exceeded or unavailable', e);
    }
  }

  // Fetch full data
  async function loadData() {
    try {
      const res = await fetch('/api/data', { cache: 'no-cache' });
      if (res.ok) {
        const json = await res.json();
        if (json.success && json.data) {
          isOnlineServer = true;
          saveLocalFallback(json.data);
          return json.data;
        }
      }
    } catch (err) {
      isOnlineServer = false;
      console.log('Server not responding, using offline localStorage');
    }
    return getLocalFallback();
  }

  // Save or update class
  async function saveClass(classItem) {
    const local = getLocalFallback();
    if (!classItem.id) {
      classItem.id = 'class-' + Date.now();
      classItem.createdDate = new Date().toISOString();
      local.classes.push(classItem);
    } else {
      const idx = local.classes.findIndex(c => c.id === classItem.id);
      if (idx !== -1) local.classes[idx] = { ...local.classes[idx], ...classItem };
      else local.classes.push(classItem);
    }
    saveLocalFallback(local);

    try {
      await fetch('/api/classes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(classItem)
      });
    } catch (e) { /* offline mode */ }

    return classItem;
  }

  // Delete class
  async function deleteClass(classId) {
    const local = getLocalFallback();
    local.classes = local.classes.filter(c => c.id !== classId);
    local.students = local.students.filter(s => s.classId !== classId);
    saveLocalFallback(local);

    try {
      await fetch(`/api/classes/${classId}`, { method: 'DELETE' });
    } catch (e) { /* offline mode */ }
  }

  // Save student(s)
  async function saveStudents(studentsPayload) {
    const local = getLocalFallback();
    const list = Array.isArray(studentsPayload) ? studentsPayload : [studentsPayload];

    list.forEach(item => {
      if (!item.id) item.id = 'stu-' + Date.now() + '-' + Math.floor(Math.random() * 1000);
      const idx = local.students.findIndex(s => s.id === item.id);
      if (idx !== -1) local.students[idx] = { ...local.students[idx], ...item };
      else local.students.push(item);
    });
    saveLocalFallback(local);

    try {
      await fetch('/api/students', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(studentsPayload)
      });
    } catch (e) { /* offline mode */ }
  }

  // Delete student
  async function deleteStudent(studentId) {
    const local = getLocalFallback();
    local.students = local.students.filter(s => s.id !== studentId);
    if (local.scores && local.scores[studentId]) delete local.scores[studentId];
    saveLocalFallback(local);

    try {
      await fetch(`/api/students/${studentId}`, { method: 'DELETE' });
    } catch (e) { /* offline mode */ }
  }

  // Save scores batch or single
  async function saveScores(payload) {
    const local = getLocalFallback();
    if (!local.scores) local.scores = {};

    if (payload.batch) {
      Object.keys(payload.batch).forEach(sId => {
        if (!local.scores[sId]) local.scores[sId] = {};
        Object.keys(payload.batch[sId]).forEach(subId => {
          local.scores[sId][subId] = payload.batch[sId][subId];
        });
      });
    } else if (payload.studentId && payload.subjectId) {
      if (!local.scores[payload.studentId]) local.scores[payload.studentId] = {};
      local.scores[payload.studentId][payload.subjectId] = payload.scores;
    }
    saveLocalFallback(local);

    try {
      await fetch('/api/scores', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
    } catch (e) { /* offline mode */ }
  }

  // Save subject
  async function saveSubjects(subjectData) {
    const local = getLocalFallback();
    if (!subjectData.id) subjectData.id = 'subj-' + Date.now();
    const idx = local.subjects.findIndex(s => s.id === subjectData.id);
    if (idx !== -1) local.subjects[idx] = { ...local.subjects[idx], ...subjectData };
    else local.subjects.push(subjectData);
    saveLocalFallback(local);

    try {
      await fetch('/api/subjects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(subjectData)
      });
    } catch (e) { /* offline mode */ }
  }

  // Save school profile
  async function saveSchool(schoolData) {
    const local = getLocalFallback();
    local.school = { ...local.school, ...schoolData };
    saveLocalFallback(local);

    try {
      await fetch('/api/school', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(schoolData)
      });
    } catch (e) { /* offline mode */ }
  }

  // Reset to sample broadsheet
  async function resetToSample() {
    let freshData = window.SampleData ? window.SampleData.getInitialDataset() : null;
    try {
      const res = await fetch('/api/reset-sample', { method: 'POST' });
      if (res.ok) {
        const json = await res.json();
        if (json.data) freshData = json.data;
      }
    } catch (e) { /* offline */ }

    if (freshData) {
      saveLocalFallback(freshData);
      return freshData;
    }
    return getLocalFallback();
  }

  return {
    loadData,
    saveClass,
    deleteClass,
    saveStudents,
    deleteStudent,
    saveScores,
    saveSubjects,
    saveSchool,
    resetToSample,
    isOnline: () => isOnlineServer
  };
});
