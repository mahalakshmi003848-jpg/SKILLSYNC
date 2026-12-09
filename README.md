# SkillSync AI – Intelligent Skill Gap Analyzer

An AI-powered web application that helps students and job seekers identify the gap between their existing skills and the skills required for their desired job roles.

<p align="center">
  **Bridging the Gap Between Your Skills and Your Dream Career**
</p>

🌐 **Live Website:** https://skillsync-virid.vercel.app/

---

## 📌 About the Project

SkillSync AI is an intelligent skill gap analysis platform designed to simplify career preparation.

Users can upload their resumes and provide a target job description. The application analyzes the information, extracts relevant skills, and compares the candidate's existing skills with the requirements of the selected job role.

It helps users understand their strengths, identify missing skills, and recognize areas where improvement may be needed.

The project aims to make career preparation more structured, understandable, and accessible through AI-powered analysis.

## 🎯 Problem Statement

Students and job seekers often find it difficult to understand whether their current skills meet the requirements of their desired job roles.

Manually comparing resumes with job descriptions can be time-consuming. Candidates may also struggle to identify missing skills and decide what they should learn next.

SkillSync AI addresses this problem by providing an organized way to analyze resumes and compare skills against job requirements.

## 💡 Proposed Solution

SkillSync AI provides a platform where users can:

- Upload their resumes.
- Enter a target job description.
- Extract relevant skills using AI.
- Compare candidate skills with job requirements.
- Identify matched, partially matched, and missing skills.
- View a skill match percentage.
- Explore learning roadmaps and recommendations as these features are developed and validated.

## ✨ Key Features

### 1. Resume Upload
Allows users to upload their resumes for analysis.

### 2. Job Description Analysis
Accepts a target job description to identify the skills and requirements associated with a role.

### 3. AI-Powered Skill Extraction
Uses Google Gemini to assist in extracting relevant skills from the provided information.

### 4. Skill Gap Analysis
Compares the skills identified in the resume with the requirements of the target job.

### 5. Skill Categorization
Organizes identified skills into three categories:

- **Matched Skills:** Skills present in both the resume and job requirements.
- **Partially Matched Skills:** Skills with some alignment that may require further development.
- **Missing Skills:** Skills required by the job that are not identified in the resume.

### 6. Skill Match Percentage
Provides an overall indication of how closely the candidate's skills align with the target role.

### 7. Learning Roadmap and Recommendations
Provides a foundation for guiding users towards relevant learning activities and resources. These features require further validation of generated content.

## ⚙️ Technology Stack

| Category | Technologies |
|---|---|
| Frontend | React, TypeScript, Vite |
| Styling | Tailwind CSS |
| Backend | Node.js, Express.js |
| Artificial Intelligence | Google Gemini API, Google GenAI SDK |
| Database | Supabase, PostgreSQL |
| Authentication | Supabase Auth |
| Document Processing | Mammoth |
| File Handling | Multer |
| Icons | Lucide React |
| Animations | Motion |
| Development | Google AI Studio |
| Version Control | Git, GitHub |
| Deployment | Vercel |

## 🔄 Application Workflow

```text
          USER
            |
            v
      Upload Resume
            |
            v
   Enter Job Description
            |
            v
    Document Processing
            |
            v
     AI Skill Extraction
            |
            v
      Skill Comparison
            |
            v
      Skill Gap Analysis
            |
            v
    Match Percentage
            |
            v
       Analysis Results
            |
            v
 Learning Guidance and Recommendations
```

## 🏗️ System Architecture

SkillSync AI follows a layered application architecture.

1. **Frontend Layer:** React and TypeScript provide the user interface and handle user interactions.
2. **Backend Layer:** Node.js and Express.js handle server-side processing and API communication.
3. **AI Layer:** Google Gemini supports intelligent skill extraction and comparison.
4. **Database Layer:** Supabase and PostgreSQL support data storage and authentication.
5. **Deployment Layer:** Vercel hosts the deployed web application.

## 🚀 Getting Started

Follow these steps to run the project locally.

### Prerequisites

Make sure you have the following installed:

- Node.js
- npm
- Git
- A code editor such as Visual Studio Code

You will also need the required Google Gemini API and Supabase configuration.

### 1. Clone the Repository

```bash
git clone https://github.com/mahalakshmi003848-jpg/SKILLSYNC.git
```

### 2. Navigate to the Project Directory

```bash
cd SKILLSYNC
```

### 3. Install Dependencies

```bash
npm install
```

If the frontend and backend have separate package files, install dependencies in their respective directories as well.

### 4. Configure Environment Variables

Create the appropriate `.env` file or files required by the application.

Add the configuration values used by your source code, such as:

```env
GEMINI_API_KEY=your_gemini_api_key
SUPABASE_URL=your_supabase_project_url
SUPABASE_ANON_KEY=your_supabase_anon_key
```

**Important:** These are illustrative variable names. Use the exact names expected by your application code. Never commit API keys, database secrets, or other credentials to GitHub.

### 5. Run the Application

Use the development scripts defined in the respective `package.json` files.

For a Vite frontend with the standard development script:

```bash
npm run dev
```

If the backend runs separately, start it using its configured development script in another terminal.

### 6. Open the Application

Open the local URL displayed in your terminal, usually:

```text
http://localhost:5173
```

## 📊 Project Outcomes

SkillSync AI provides a foundation for:

- Understanding job-specific skill requirements.
- Identifying existing and missing skills.
- Comparing candidate profiles with target roles.
- Supporting more focused career preparation.
- Exploring personalized learning directions.

The deployed application provides an interface for demonstrating the project's resume and job-description analysis concept.

## 🔮 Future Enhancements

Potential improvements include:

- More detailed and personalized learning roadmaps.
- Relevant course and learning resource recommendations.
- Project suggestions based on missing skills.
- Support for additional job roles and skill categories.
- Enhanced analysis reports and progress tracking.
- Improved personalization of career guidance.

These are proposed enhancements and should not be interpreted as fully implemented features.

## 👥 Project Team

| Name | Registration Number |
|---|---|
| Harshitha R. | R25EA089 |
| Dontu Saranya Mani Bala | R25EA071 |
| Malloju Balaji | R25EA127 |
| Mahalakshmi G. | R25EA124 |
| Deepak Sharma | R25EA065 |

## 🎓 Academic Project

**Project:** SkillSync AI – Intelligent Skill Gap Analyzer  
**University:** Reva University  
**Department:** Computer Science and Engineering (AI & ML)

---

## 📄 License

This project was developed as an academic project. Licensing and reuse permissions can be specified by the project team.

---

<p align="center">
  **SkillSync AI**
  
  *Transforming Skill Uncertainty into a Clearer Path Towards Career Readiness.*
</p>
