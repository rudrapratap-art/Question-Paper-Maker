# Question Paper Maker

Standalone web application for building compact and professional question papers.

## Features in this starter release
- Add/edit/delete/reorder MCQ and subjective questions
- Rich-text editing toolbar (bold, italic, underline, lists, alignment)
- Question bank saved in browser localStorage
- Import CSV and JSON; export JSON and CSV
- Paper details: institution, exam, class, subject, duration, maximum marks
- Compact / professional layouts, one/two columns, font size, spacing, A4/A5, portrait/landscape
- Live print preview and browser Print / Save as PDF
- Separate answer key printout

## Run locally
```bash
npm install
npm start
```
Open http://localhost:3000

## CSV format
Headers:
`type,question,optionA,optionB,optionC,optionD,answer,marks,explanation,section`
- `type`: mcq, short, long, very-short, numerical, fill, true-false
- For MCQ, `answer` may be A/B/C/D or the exact option text.
- For subjective questions, leave option columns and answer blank.

## Notes
This is a self-contained first version. Data is stored in the current browser profile. Use Export JSON regularly for backup. Cloud sync, login, collaborative editing, advanced equation editor, and image upload are planned extensions.
