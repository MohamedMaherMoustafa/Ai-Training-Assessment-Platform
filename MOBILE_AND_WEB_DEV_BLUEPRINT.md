# 📱🌐 Athar Educational Platform — Complete Web & Mobile (Flutter) Engineering Blueprint

> **Comprehensive Technical Reference (Frontend + Backend + Firebase + APIs + Routes)**  
> This document specifies every route, entry point, exit point, REST API endpoint, and Firebase Realtime Database node in the **Athar Educational Platform** to guide unified **Web** and **Mobile (Flutter Android / iOS / Web)** development using the exact same backend and database.

---

## 1. System Entry Points & Exit Flows

```mermaid
flowchart TD
    START(["App / Browser Launch"]) --> CHECK_URL{"Has ?mode=resetPassword&oobCode=...?"}
    CHECK_URL -->|Yes| RESET["/reset-password (ResetPasswordPage)"]
    CHECK_URL -->|No| SPLASH["RobotIntroSplash (Once per session)"]
    SPLASH --> ROOT["/ (RootRedirect)"]
    ROOT -->|Unauthenticated| LOGIN["/login (LoginPage) <-> /register (RegisterPage)"]
    LOGIN -->|Admin: admin@123 via RTDB| ADMIN["/admin/* (AdminDashboard)"]
    LOGIN -->|Instructor via Firebase Auth + RTDB| INST["/instructor/* (InstructorDashboard)"]
    LOGIN -->|Student via Firebase Auth + RTDB| STUD["/student/* (StudentDashboard)"]
    ADMIN & INST & STUD -->|Logout / Session End| LOGIN
```

### 1.1 Code Entry & Exit Points
| Layer | Entry Point | Exit / Output |
|---|---|---|
| **Frontend Web (React)** | `client/index.html` → `client/src/main.jsx` → `client/src/App.jsx` | Production bundle in `client/dist/` & `dist/` (in-memory routing via `MemoryRouter`) |
| **Backend Proxy (Node.js)** | `llm-proxy/server.js` (`app.listen(PORT)`, default `3001`) | JSON / HTML responses via `/health`, `/api/chat`, `/api/quiz`, `/api/assignment`, `/api/feedback`, `/api/auth` |
| **Firebase Client SDK** | `client/src/lib/firebase.js` (`initializeApp(firebaseConfig)`) | `auth`, `rtdb`, `firestore`, `storage`, `analytics`, and `getSecondaryAuth()` |
| **Business Logic Service** | `client/src/services/platformService.js` | CRUD operations, in-memory TTL cache (`cachedRtdbGet`), and real-time coin/cosmetic sync |
| **Flutter Target (Unified)** | `lib/main.dart` → `Firebase.initializeApp()` → `GoRouter` | Unified build targets: `web`, `android` (`.aab`/`.apk`), `ios` (`.ipa`) |

---

## 2. Complete Frontend Routes & Screens Map

### 2.1 Public & Authentication Routes
| Route | React Component | Target Flutter Screen | Behavior & Exit Flow |
|---|---|---|---|
| `/` | `RootRedirect` | `SplashRedirectScreen` | Checks auth state; redirects to `/login` or role home (`/admin`, `/instructor`, `/student`) |
| `/login` | `LoginPage` | `LoginScreen` | Email/Username + Password sign-in (or `admin@123` via RTDB) + `ForgotPasswordModal` trigger |
| `/register` | `RegisterPage` | `RegisterScreen` | Student registration + instructor selection (status starts as `pending` until instructor approval) |
| `/reset-password` | `ResetPasswordPage` | `ResetPasswordScreen` | Reads `oobCode` from reset link, confirms password reset in Firebase Auth, triggers confirmation email |

---

### 2.2 Admin Routes (`/admin/*` — `AdminDashboard`)
Protected by `RoleGuard(allowedRoles: ["admin"])`:

| Route | Component | Core Capabilities |
|---|---|---|
| `/admin` *(index)* | `AdminOverview` | Platform-wide KPIs, event logs, and global notification broadcasting |
| `/admin/instructors` | `InstructorsModule` | Create, edit, activate/deactivate, and delete instructor accounts (uses `getSecondaryAuth` so Admin stays signed in) |
| `/admin/sessions` | `CourseSessionsModule` (`mode="admin"`) | View and manage all course video/live sessions across the platform |
| `/admin/scoreboard` | `ScoreboardModule` (`mode="admin"`) | Global academic leaderboard and Top-3 certificate issuance |
| `/admin/grades` | `GradesModule` (`mode="admin"`) | Platform-wide student quiz and assignment grades |

---

### 2.3 Instructor Routes (`/instructor/*` — `InstructorDashboard`)
Protected by `RoleGuard(allowedRoles: ["instructor"])`:

| Route | Component | Core Capabilities |
|---|---|---|
| `/instructor` *(index)* | `InstructorAnalyticsDashboard` | Student performance analytics, pass rates, and pending grading overview |
| `/instructor/students` | `StudentsModule` | Approve/reject pending student join requests and manage enrolled students |
| `/instructor/courses` | `CoursesModule` (`mode="instructor"`) | Create, edit, and delete bilingual courses and lessons (`EN`/`AR`) |
| `/instructor/lesson-pdfs` | `LessonLibraryModule` (`mode="instructor"`) | Upload lesson PDFs with automatic text extraction for AI features |
| `/instructor/sessions` | `CourseSessionsModule` (`mode="instructor"`) | Upload/manage course sessions and track student attendance views |
| `/instructor/chat` | `DirectChatModule` (`mode="instructor"`) | Real-time 1-on-1 student messaging with unread counters |
| `/instructor/assignments` | `AssignmentsModule` (`mode="instructor"`) | Publish PDF assignments; grade manually with dual-layer canvas ink or via AI (`/api/assignment/grade-pdf`) |
| `/instructor/quizzes` | `QuizzesModule` (`mode="instructor"`) | Create manual or AI-generated quizzes (`10`/`15`/`20` questions) + approve/reject retake requests |
| `/instructor/scoreboard` | `ScoreboardModule` (`mode="instructor"`) | Instructor course leaderboard and luxury Top-3 PDF certificates |
| `/instructor/progress-tracker` | `StudentProgressTrackerModule` | Per-student progress tracking and actionable alerts |
| `/instructor/grades` | `GradesModule` (`mode="instructor"`) | Gradebook for instructor's students |

---

### 2.4 Student Routes (`/student/*` — `StudentDashboard`)
Protected by `RoleGuard(allowedRoles: ["student"])`; academic routes require an active instructor selected (`RequireInstructorSelected`):

| Route | Component | Core Capabilities |
|---|---|---|
| `/student` *(index)* | `StudentInstructorSelector` | Select/switch active instructor workspace or request an additional instructor |
| `/student/courses` | `CoursesModule` (`mode="student"`) | Browse and enroll in courses |
| `/student/lesson-pdfs` | `LessonLibraryModule` (`mode="student"`) | Multi-page PDF reader with private freehand ink annotations and study notes |
| `/student/sessions` | `CourseSessionsModule` (`mode="student"`) | Watch course sessions with automatic attendance logging |
| `/student/chat` | `DirectChatModule` (`mode="student"`) | Chat with instructor + send/accept course-bound classmate friend requests and 1-on-1 peer chat |
| `/student/assignments` | `AssignmentsModule` (`mode="student"`) | Download watermarked PDFs + dual solving modes: Live Annotation or Upload Solved PDF/Image (`UploadSolvedAssignmentModal`) |
| `/student/quizzes` | `QuizzesModule` (`mode="student"`) | Pre-quiz Webcam Gate, timed exam runner, AI camera/anti-cheat proctoring, and retake requests |
| `/student/duels` | `LiveQuizDuelModule` | Real-time 1v1 live quiz duels using room codes and dual race tracks |
| `/student/scoreboard` | `ScoreboardModule` (`mode="student"`) | Course academic leaderboard with equipped avatar frames and titles |
| `/student/grades` | `GradesModule` (`mode="student"`) | Quiz and assignment grades with detailed AI/teacher feedback |
| `/student/puzzles` | `IQPuzzlesModule` | 50 progressive cognitive IQ puzzles, real-time coin sync, Reset Levels to Level 1, and `ProactiveMotivationWidget` |
| `/student/store` | `StudentStoreModule` | Gamified Rewards Store (spend Coins only on skins, hats, glasses, shoes, frames, and name tags; academic points remain untouched) |
| `/student/weekly-reports` | `WeeklyReportsModule` (`mode="student"`) | Automated 7-day weekly progress reports |

---

### 2.5 Global Persistent Components
- `AppLayout`: Navigation sidebar + top header (live Coins pill, notifications feed, `EN`/`AR` language switcher, Dark/Light theme toggle, profile settings modal).
- `PlatformChatbotWidget`: Floating multimodal AI assistant (text, images, PDFs, voice audio, inline English-to-Arabic translation, lesson summarizer) featuring the customizable Cyber Pet mascot.

---

## 3. Complete Backend REST APIs (`llm-proxy`)

- **Entry Point:** `llm-proxy/server.js` (local default `http://localhost:3001`).
- **Express Configuration:** `express.json({ limit: "50mb" })`, `keepAliveTimeout = 65000`, `headersTimeout = 66000`.

### 3.1 All Backend Endpoints
| # | Endpoint | Method | Router File | Request Payload | Response Payload | Provider Fallback Chain |
|---|---|---|---|---|---|---|
| 1 | `/health` | `GET` | `server.js` | — | `{ status, hasGemini, geminiModel, ollamaUrl, model }` | Immediate |
| 2 | `/api/chat` | `POST` | `routes/chat.js` | `{ role, lang, mode: "qa"\|"summarize", message, attachments[], history[], contextSummary, lessonTitle, lessonText }` | `{ model, provider, reply, hasAttachments, cached? }` | 10m Cache → Gemini → Ollama → Grounded Fallback |
| 3 | `/api/chat/translate` | `POST` | `routes/chat.js` | `{ text, from: "en", to: "ar" }` | `{ translatedText, provider }` | Gemini → Ollama → MyMemory API |
| 4 | `/api/translate` | `POST` | `server.js` → `chat.js` | Same as `/api/chat/translate` | Same as `/api/chat/translate` | Alias to `/api/chat/translate` |
| 5 | `/api/quiz/generate` | `POST` | `routes/quiz.js` | JSON or `multipart/form-data` (`file` PDF ≤ 15MB, `text`, `lang`, `count`, `includeTheoretical`, `difficulty`) | `{ model, provider, difficulty, estimatedTimeMinutes, questions[] }` | Gemini → Ollama → Grounded Local Generator |
| 6 | `/api/quiz/evaluate-answers` | `POST` | `routes/quiz.js` | `{ lang, answers, questions }` | `{ status: "ok", evaluations }` | Gemini → Semantic Local Evaluator |
| 7 | `/api/quiz/estimate-time` | `POST` | `routes/quiz.js` | `{ questions, difficulty }` | `{ difficulty, estimatedTimeMinutes }` | Deterministic calculation |
| 8 | `/api/feedback` | `POST` | `routes/feedback.js` | `{ lang, score, totalQuestions, wrongAnswers[] }` | `{ model, feedback }` | Ollama → Grounded Feedback |
| 9 | `/api/assignment/grade` | `POST` | `routes/assignment.js` | `{ questions[], lang }` | `{ success, provider, gradedQuestions[], totalScore, maxTotalMarks, overallFeedback }` | Gemini → Semantic Grading |
| 10 | `/api/assignment/grade-pdf` | `POST` | `routes/assignment.js` | `{ assignmentTitle, pdfText, instructions, studentAnswerText, studentPages[], maxMarks, lang }` | `{ success, provider, score, maxMarks, summary, whatWentWrong[], whatWentRight[], detailedMistakes[], feedback }` | Gemini Multimodal → Semantic PDF Fallback |
| 11 | `/api/auth/send-reset-email` | `POST` | `routes/auth.js` | `{ email, lang }` | Sends HTML password reset email | Firebase Auth Reset Link + Nodemailer SMTP |
| 12 | `/api/auth/send-reset-confirmation` | `POST` | `routes/auth.js` | `{ email, lang }` | Sends HTML password changed confirmation email | Nodemailer SMTP |
| 13 | `/api/auth/email-preview` | `GET` | `routes/auth.js` | Query: `type`, `lang` | Rendered HTML email template | Direct preview |

### 3.2 Backend Environment Variables (`llm-proxy/.env`)
```env
PORT=3001
CLIENT_URL=http://localhost:5173
OLLAMA_BASE_URL=http://localhost:11434
OLLAMA_MODEL=academy-tutor
GEMINI_API_KEY=...
GEMINI_MODEL=gemini-flash-lite-latest
# SMTP settings for password reset emails
SMTP_HOST=...
SMTP_PORT=587
SMTP_USER=...
SMTP_PASS=...
SMTP_FROM=...
```

---

## 4. Firebase Connections & RTDB Schema (`athar-platform-1337f`)

### 4.1 Project Configuration
- **Project ID:** `athar-platform-1337f`
- **RTDB URL:** `https://athar-platform-1337f-default-rtdb.firebaseio.com`
- **Auth Domain:** `athar-platform-1337f.firebaseapp.com`
- **Storage Bucket:** `athar-platform-1337f.firebasestorage.app`

### 4.2 Realtime Database (16 Root Nodes)
| RTDB Path | Access Pattern | Stored Data & Purpose |
|---|---|---|
| `users/{uid}` | Read/Write + Cache (8s) | User profiles (`admin`, `instructor`, `student`), `active`, `approvalStatus`, `enrolledCourseIds`, `coins`, `iqStats`, `customization` |
| `usernames/{normalizedKey}` | Read/Write | Username/email index mapping to `{ uid, email, authEmail }` before calling `signInWithEmailAndPassword` |
| `admins/admin_123` | Read/Write | Primary administrator credentials & profile metadata (`admin@123`) |
| `courses/{courseId}` | Read/Write + Cache (8s) | Course metadata (`title`, `description`, `instructorId`, `enrolledStudents[]`, `lessons/{lessonId}`) |
| `courseSessions/{sessionId}` | Read/Write | Video/live sessions and student view logs (`views/{studentId}`) |
| `lessonMaterials/{materialId}` | Read/Write | Uploaded lesson PDFs, extracted text, and private student annotations (`annotations/{studentId}`) |
| `assignments/{assignmentId}` | Read/Write + Cache (8s) | Assignment worksheets, due dates, max marks, and student submissions (`submissions/{studentId}`) |
| `quizzes/{quizId}` | Read/Write + Cache (8s) | Draft/published quizzes, MCQ & theoretical questions, duration |
| `quizAccess/{quizId}/{studentId}` | Read/Write | Single-attempt lock state, cheating violation logs, and retake approvals |
| `results/{resultId}` | Read/Write + Cache (6s) | Quiz scores, points, student answers, and AI theoretical evaluations |
| `directChats/{chatId}` | Real-time Stream (`onValue`) | 1-on-1 messages and unread counters (`unreadByInstructor`, `unreadByStudent`) |
| `friendships/{uid}` | Read/Write | Course-bound student friend requests, pending approvals, and accepted classmate contacts |
| `liveQuizDuels/{roomCode}` | Real-time Stream (`onValue`) | 1v1 live quiz duel rooms, dual race tracks, and match states |
| `notifications/{uid}` | Real-time Stream (`onValue`) | Per-user real-time notifications and read state |
| `weeklyReportsSent/{key}` | Read/Write | Automated 7-day weekly progress report delivery flags |
| `_health/lastPing` | Read/Write | Connectivity health-check timestamp used in Admin Settings |

---

## 5. Flutter Conversion Blueprint (Web + Android + iOS)

### 5.1 Required Backend Adjustments for Production Mobile & Web
1. **Deploy `llm-proxy` over HTTPS:** Mobile clients cannot reach `localhost:3001` in production (host on Render, Railway, Cloud Run, or VPS with SSL).
2. **Multi-Origin CORS (`llm-proxy/server.js`):** Support comma-separated `CLIENT_URLS` for web origins and allow requests without an `Origin` header for native mobile clients.
3. **Firebase ID Token Verification:** Attach `Authorization: Bearer <Firebase_ID_Token>` from Flutter `Dio` requests and verify it in `llm-proxy` using `firebase-admin` to protect Gemini API quota.
4. **Harden RTDB Security Rules (`database.rules.json`):** Replace open time-bounded rules with `auth != null` and role-based read/write rules.
5. **Optimize Large Base64 Payloads:** Currently `lessonMaterials` (~21.4 MB) and `courseSessions` (~9.8 MB) store large Base64 blobs in RTDB. Mobile clients should query specific IDs rather than downloading entire collections at once, and new uploads should progressively move to **Firebase Storage** (storing only `downloadUrl` in RTDB).

### 5.2 Technology & Package Mapping (React → Flutter)
| Capability | Current React Implementation | Flutter Equivalent (Web + Mobile) |
|---|---|---|
| Firebase Integration | `firebase` JS SDK | `firebase_core`, `firebase_auth`, `firebase_database`, `firebase_storage`, `firebase_analytics` + `flutterfire configure` |
| Routing & Role Guards | `react-router-dom` (`MemoryRouter` + `RoleGuard`) | `go_router` with `redirect` guards and deep-link handling for `/reset-password` |
| State & Caching | `AuthContext` + `cachedRtdbGet` | `flutter_riverpod` + `RtdbCacheService` (in-memory TTL cache + in-flight deduplication) |
| HTTP & Multipart Upload | `fetch` | `dio` + `AuthInterceptor` + `flutter_image_compress` before Base64/multipart upload |
| Localization (`EN` / `AR` RTL) | `i18next` (`ar.json`, `en.json`) | `easy_localization` reusing the exact `ar.json` & `en.json` bundles |
| Glassmorphism UI | Tailwind CSS `glass-card` | `BackdropFilter` + `ImageFilter.blur` + unified Dark/Light `ThemeData` |
| PDF Viewer & Live Annotation | `pdfjs-dist` + HTML5 Canvas | `syncfusion_flutter_pdfviewer` (or `pdfx`) + `CustomPainter` stroke overlay |
| PDF Certificates & Watermarks | `jspdf` + `html2canvas` | `pdf` + `printing` + `share_plus` |
| Webcam & AI Phone Detection | WebRTC + `@tensorflow/tfjs` + COCO-SSD | `camera` + `tflite_flutter` (Mobile) / `tfjs` JS interop (Web) + frame luminance blackout check |
| Anti-Cheating Shield | `blur`/`visibilitychange` + Clipboard clear | `no_screenshot` (Android/iOS) + `WidgetsBindingObserver` (`AppLifecycleState.paused`) |
| Virtual Pet & Mascot | `RobotMascotSvg` + CSS | `flutter_svg` + `lottie` / `rive` driven by `storeData` |
| Voice Recording for AI Chat | MediaRecorder API | `record` (supports Web, Android, and iOS) |

### 5.3 Target Flutter Project Structure (`athar_flutter_app/`)
```text
athar_flutter_app/
├── lib/
│   ├── main.dart
│   ├── firebase_options.dart
│   ├── core/
│   │   ├── config/
│   │   │   ├── api_endpoints.dart         # All /api/* endpoints from Section 3
│   │   │   └── rtdb_paths.dart            # All 16 RTDB root nodes from Section 4
│   │   ├── network/
│   │   │   ├── dio_client.dart
│   │   │   └── rtdb_cache_service.dart
│   │   ├── router/
│   │   │   └── app_router.dart            # /login, /admin/*, /instructor/*, /student/*
│   │   ├── theme/
│   │   │   └── athar_theme.dart
│   │   └── widgets/
│   │       ├── glass_card.dart
│   │       ├── app_shell_layout.dart
│   │       └── robot_mascot_widget.dart
│   ├── features/
│   │   ├── auth/                          # Login, Register, ForgotPassword, ResetPassword
│   │   ├── admin/                         # Overview, Instructors, Sessions, Scoreboard, Grades
│   │   ├── instructor/                    # Analytics, Students, Courses, Materials, Sessions, Chat, Assignments, Quizzes, Progress, Grades
│   │   ├── student/                       # Selector, Courses, Materials, Sessions, Chat+Friends, Assignments, Quizzes+Proctoring, Duels, Scoreboard, Grades, Puzzles, Store, Reports
│   │   └── chatbot/                       # PlatformChatbotWidget + Multimodal Attachments + Translate
│   └── main_app.dart
├── assets/
│   ├── translations/                      # ar.json & en.json
│   ├── images/                            # Logo.png, cert_template_1/2/3.jpg
│   └── ml/                                # coco_ssd.tflite
└── pubspec.yaml
```

---

## 6. Technical Acceptance Gates

- **Authentication & Role Parity:**
  - Admin (`admin@123`), Instructors, and all 14 migrated user accounts sign in seamlessly on `athar-platform-1337f`.
  - Password reset deep links (`/reset-password?oobCode=...`) work on both Web and Mobile.
- **Cross-Platform Real-Time Data Parity:**
  - Courses, assignments, quizzes, chat messages, friend requests, 1v1 duels, and coin balances (`coins = academicPoints * 10 + iqCoins + bonusCoins - spentCoins`) sync instantaneously between React Web and Flutter Web/Mobile.
- **Production AI Proxy Verification:**
  - `GET /health` returns `200 OK` over HTTPS from both Web and Mobile.
  - All 13 endpoints (`/api/chat`, `/api/chat/translate`, `/api/quiz/*`, `/api/feedback`, `/api/assignment/*`, `/api/auth/*`) pass end-to-end tests.
- **Release Build Artifacts:**
  - Web: `flutter build web --release`
  - Android: `flutter build appbundle --release`
  - iOS: `flutter build ipa --release`
