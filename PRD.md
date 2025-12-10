

# **📘 PRODUCT REQUIREMENTS DOCUMENT (PRD)**

## **STEAK Realtime Voice Notes Assistant**

### *Version 1.0 – Chili’s #605 Operations Tool*

---

# **1. Purpose**

The **STEAK Realtime Voice Notes Assistant** is a voice-driven tool that guides managers through writing complete, consistent shift notes using the S.T.E.A.K. structure:

* **S**ales & Stats
* **T**eam & Talent
* **E**xecution
* **A**ctions Taken
* **K**ey Events

The goal is to reduce time spent on admin, improve accuracy, and standardize shift documentation across leadership.

---

# **2. Problem Statement**

Managers often write shift notes:

* Inconsistently
* In a rush
* Without covering all required operational categories
* With incomplete details
* Or skipping notes entirely on busy days

This leads to gaps in communication between managers, corporate reporting inconsistencies, and reduced accountability.

A guided, voice-driven workflow eliminates these issues.

---

# **3. Product Overview**

The STEAK Assistant:

1. **Speaks a series of structured questions** (one for each STEAK category).
2. **Listens to the manager’s spoken answers** via the Realtime API.
3. **Transcribes and stores each section** as the manager responds.
4. **Asks the next question automatically** until all sections are completed.
5. **Generates a clean, GM-style shift note** combining all responses.
6. **Displays the final note** for copying into Oracle, HotSchedules, or daily log.

This turns a 10–15 minute writing task into a 1–2 minute guided interview.

---

# **4. Users**

### **Primary User:**

* John (GM)
* Jason (Manager)
* Other salaried or hourly leaders responsible for shift documentation

### **Secondary Users:**

* Area Director (reviewing shift logs)
* Corporate Ops Support (troubleshooting patterns)

---

# **5. User Goals**

### Managers want:

* Fast, low-friction note entry
* Clear guidance for what to include
* A consistent structure
* Accurate transcription
* A final formatted output they can copy

### Leadership wants:

* Clean, complete logs
* Standardization
* Less operational drift
* Better visibility into issues and wins

---

# **6. Functional Requirements**

## **6.1. Voice Interaction**

* System must initiate with a spoken first question.
* System must recognize and process user voice in real time.
* System must transition to the next question only after the user is done speaking.

## **6.2. Question Flow**

Questions must be asked **in this exact order**:

1. Sales & Stats
2. Team & Talent
3. Execution
4. Actions Taken
5. Key Events

The system must maintain an internal state (“stage”) to determine which question comes next.

## **6.3. Data Capture**

* Each spoken response must be transcribed to text.
* Text must be stored in a structured object with five fields:

  * `sales`
  * `team`
  * `execution`
  * `actions`
  * `events`

## **6.4. Final Output Generation**

* After the fifth response, the assistant must assemble a formatted shift note:

```
Shift Notes – [date]

Sales & Stats:
[user response]

Team & Talent:
[user response]

Execution:
[user response]

Actions Taken:
[user response]

Key Events:
[user response]
```

* Must display on-screen for copy-paste.
* Optionally provide text-to-speech reading of the final note.

## **6.5. Backend Proxy (Optional but Recommended)**

* Browser should not hold API keys directly.
* A Node/Express backend will securely proxy requests to OpenAI’s Realtime API.
* `.env` file must store sensitive credentials.

---

# **7. Non-Functional Requirements**

### **7.1. Reliability**

* Must handle noisy environments (kitchen, expo, dining room).
* If speech fails, the assistant should reprompt once.
* Progress must not reset if a user hesitates.

### **7.2. Simplicity**

* Single button to start the assistant.
* No menus, no login, no training required.

### **7.3. Performance**

* Responses should process within 200–500ms using Realtime API.
* Final output must generate instantly after the last section.

### **7.4. Security**

* API keys must not be embedded in the frontend.
* HTTPS recommended in production.
* Logs must not store user audio.

### **7.5. Compatibility**

* Should run in:

  * Chrome
  * Edge
  * Mobile Chrome (for Android)
* Should degrade gracefully if microphone permissions are denied.

---

# **8. Technical Architecture**

### **Frontend (HTML/JS)**

* UI with “Start Assistant” button
* Realtime WebSocket connection
* Voice input streaming
* State machine for question flow
* Displays final synthesized notes

### **Backend (Node/Express, optional recommended)**

* Stores API key in `.env`
* Exposes `/realtime` endpoint
* Proxies audio/text messages to OpenAI
* Sends structured responses back to frontend

---

# **9. Success Metrics**

* **90%+ reduction** in time spent writing notes
* **Zero missing shift logs** across 14 days
* **Consistency across all managers’ entries**
* **Higher quality coaching documentation**
* Jason and John both able to produce notes with identical completeness

---

# **10. Future Enhancements**

* Save notes to database for reporting
* Attach photos (equipment issues, temps, expo window snapshots)
* Add AI-powered trend detection across notes
* Add “Turnover Risk Alerts” based on Team/Talent patterns
* Add "KPI Autopopulate" using sales + labor API hookups
* Add voice playback of final notes
* Add multi-language support for BOH

