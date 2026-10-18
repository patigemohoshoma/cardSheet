# Teacher Result Portal 🇳🇬
### Zero-Bloat Nigerian School Broadsheet & Report Card Compiler

A fast, intuitive, mobile-first web application designed specifically for Nigerian primary and secondary school teachers to compile continuous assessments, generate termly broadsheets, and print executive student report cards.

---

## 🌟 Key Features

### 1. 📱 Mobile-First Fast Score Entry
- **3-Touch Navigation**: Choose Class → Choose Subject → Enter continuous assessments and exam scores.
- **Live Keystroke Calculation**: CA1 (20) + CA2 (20) auto-sums CA Total (40), and Exam (60) auto-computes Subject Total (100), Grade, and Remarks in real time.
- **Rapid Keyboard / Mobile Advancement**: Press **Enter** to jump immediately to the next input or student.
- **Religious Exemption Handling**: Students exempt from C.R.S or optional subjects (e.g., Muslim students) are marked with 1 click; the engine calculates percentages fairly by dividing by offered subjects rather than penalizing their score.

### 2. 📊 Template-Accurate Master Broadsheet (JSS 1 - 3)
- Replicates the exact broadsheet format from **Mr. Pat-Igemoh Emmanuel's JSS ONE 2024/2025 Session**.
- **17 Subjects with Sub-Columns**: CA1 (20), CA2 (20), CA Total (40), Exam (60), Subject Total (100).
- **Summary Analytics**: Term Total, 1st Term Carry-Over, Cumulative Average, Percentage (%), Grade (A–F), Class Position (1st, 2nd, 3rd, ...), and Qualitative Remark.
- **Sticky Roster Column**: Student names stay fixed while scrolling horizontally across all 17 subjects on mobile or desktop.
- **1-Click Export CSV**: Compatible with Microsoft Excel.
- **Landscape Print Layout**: Formatted for A4/A3 landscape master records.

### 3. 🎓 Agency-Grade A4 Printable Student Report Cards
- Select any student by name or navigate with Previous/Next controls.
- **Institutional Header**: School Crest/Seal, School Motto, Address, Phone Number, and Student Passport photo box.
- **Full Cognitive Record**: Complete subject breakdown with continuous assessment and terminal examination scores.
- **Terminal Summary Box**: Total Marks, Class Average, Cumulative Average, Class Position, and Overall Grade.
- **Affective & Psychomotor Domains**: 1–5 rating scale for Punctuality, Attentiveness, Neatness, Politeness, Handwriting, Sports, etc.
- **Attendance & Signatures**: Attendance tally, Class Teacher's remark, Principal's remark, digital seal placeholder, and next term resumption date.
- **1-Page A4 Print Stylesheet**: Precision `@media print` rules prevent table breaks or blank second pages.
- **💬 1-Click WhatsApp Direct Dispatch**: Generates a pre-filled `wa.me` message with the student's marks and teacher's remark to send directly to parents with zero friction.

### 4. 🏫 School Level Categories & Term Aggregation
- **School Levels**:
  - `JSS 1 - 3 (Junior Secondary)` — **Active Operational Engine**
  - `Nursery / Early Years` (Extensible Architecture)
  - `Basic 1 - 3 (Lower Primary)`
  - `Basic 4 - 5 (Upper Primary)`
  - `SS 1 - 3 (Science)`
  - `SS 1 - 3 (Arts & Humanities)`
  - `SS 1 - 3 (Commercial)`
- **Term Aggregation Rules**:
  - **1st Term**: No aggregate (pure 1st term marks).
  - **2nd Term**: Aggregate of 1st and 2nd terms (displays 2nd Term Total, 1st Term Carry-Over, and Cumulative Average).
  - **3rd Term**: Aggregate of 1st, 2nd, and 3rd terms (3-term cumulative average and promotion ranking).

---

## 🚀 Quick Start Guide

### 1. Prerequisites
- Node.js (v18 or higher)
- Any modern web browser (Chrome, Edge, Safari, Firefox)

### 2. Start the Server
Open your terminal in this directory (`c:\Users\HP\Desktop\Web Dev\TeacherResultPortal`) and run:

```bash
npm start
```

### 3. Open in Browser
Visit:
```
http://localhost:3000
```

### 4. Mobile Access on the Same Wi-Fi Network
To use on a smartphone or tablet:
1. Find your computer's local IP address (run `ipconfig` in Command Prompt).
2. Open your mobile browser and enter: `http://<YOUR_IP_ADDRESS>:3000` (e.g. `http://192.168.1.15:3000`).
3. You can also save the page to your mobile home screen as a standalone web app!

---

## 📂 Project Structure

```
TeacherResultPortal/
├── server.js               # Express server with REST API & static file serving
├── package.json            # Dependencies (express, cors)
├── testEngine.js           # Verification test comparing output to official broadsheet
├── testApi.js              # REST API endpoint tests
├── data/
│   └── database.json       # JSON database storage
└── public/
    ├── index.html          # Mobile-first single page UI
    ├── css/
    │   └── styles.css      # Print stylesheet for A4 report card & landscape broadsheet
    └── js/
        ├── gradingEngine.js# Calculation rules, rankings, and category definitions
        ├── sampleData.js   # 20 real student records from Mr. Pat-Igemoh's class
        ├── api.js          # API client with localStorage offline fallback
        ├── broadsheet.js   # Master broadsheet renderer & CSV exporter
        ├── reportCard.js   # A4 report card renderer & WhatsApp generator
        └── app.js          # Main application controller
```

---

## 📋 Verified Sample Broadsheet Test Results

All 20 students from the attached broadsheet were tested against the engine (`node testEngine.js`):

| POS | STUDENT NAME | SUBJS | 2ND TERM | 1ST TERM | CUM. AVG | % | GRADE | REMARK |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| **1st** | YUSUF HASSAN | 16 | 1492 | 1433 | 1463 | 93.25% | A | EXCELLENT |
| **2nd** | DAUDA RASHIDAT | 16 | 1399 | 1283 | 1341 | 87.44% | B | VERY GOOD |
| **3rd** | TEMITOPE PEACE | 17 | 1460 | 1399 | 1430 | 85.88% | B | VERY GOOD |
| **4th** | OMIYALE ESTHER | 17 | 1454 | 1415 | 1435 | 85.53% | B | VERY GOOD |
| **5th** | ONYEMA JULIET | 17 | 1429 | 1372 | 1401 | 84.06% | B | VERY GOOD |
| ... | ... | ... | ... | ... | ... | ... | ... | ... |
| **18th**| AGBOLUAYE FATHIA | 16 | 1080 | 1071 | 1076 | 67.50% | C | GOOD |
| **19th**| AKINTUNDE AYOMIDE | 16 | 974 | 818 | 896 | 60.88% | C | GOOD |
| **20th**| OYEBADE OLUWADARASIMI| 17 | 871 | 905 | 888 | 51.24% | C | GOOD |
