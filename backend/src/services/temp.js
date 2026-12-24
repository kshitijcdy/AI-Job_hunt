
// 1. Dummy Resume
function resume() {
  return `
    Rahul Sharma
    Email: rahul.sharma@example.com
    Phone: +91 9876543210
    Location: Indore, Madhya Pradesh

    Career Objective:
    Motivated Computer Science graduate seeking an entry-level
    Software Developer role to apply programming skills and
    contribute to real-world projects.

    Education:
    B.Tech in Computer Science
    ABC Institute of Technology (2022-2026)
    CGPA: 7.5

    Technical Skills:
    - JavaScript
    - React.js
    - Node.js
    - Express.js
    - MongoDB
    - HTML, CSS
    - Git and GitHub

    Projects:
    1. Job Portal Application
       - Built a responsive job portal using MERN stack.
       - Implemented user authentication.
       - Added job search and application features.

    2. Todo Application
       - Created a task management application using React.
       - Implemented CRUD operations.

    Certifications:
    - JavaScript Fundamentals
    - Full Stack Web Development

    Strengths:
    - Quick Learner
    - Problem Solving
    - Team Collaboration
  `;
}


// 2. Self Description
function selfDescription() {
  return `
    My name is Rahul Sharma, and I recently completed
    my B.Tech in Computer Science.

    I have knowledge of JavaScript, React.js, Node.js,
    Express.js, and MongoDB.

    I enjoy learning new technologies and building
    web applications.

    I have worked on projects like a Job Portal and
    a Todo Application to improve my development skills.

    As a fresher, I am looking for an opportunity where
    I can improve my technical skills, learn from
    experienced developers, and contribute to the team.

    I consider myself a quick learner and a responsible person.
  `;
}


// 3. Job Description
function jobDescription() {
  return `
    Job Title: Junior MERN Stack Developer

    Company: Tech Solutions Pvt. Ltd.
    Experience: Fresher (0-1 Years)
    Location: Indore, India
    Employment Type: Full-Time
 
    Job Overview:
    We are looking for an enthusiastic Junior MERN Stack
    Developer who is interested in building modern
    and scalable web applications.

    Required Skills:
    - Basic knowledge of JavaScript.
    - Understanding of React.js.
    - Knowledge of Node.js and Express.js.
    - Basic understanding of MongoDB.
    - Understanding of REST APIs.
    - Knowledge of HTML and CSS.
    - Familiarity with Git and GitHub.

    Responsibilities:
    - Develop and maintain web applications.
    - Build reusable React components.
    - Integrate frontend applications with backend APIs.
    - Work with databases.
    - Debug and fix application issues.
    - Collaborate with team members.

    Eligibility:
    - B.Tech / BCA / MCA / Computer Science graduate.
    - Freshers are welcome. 
    - Good problem-solving skills.
    - Willingness to learn new technologies. 
  `; 
}


// Export all three functions
module.exports = {
  resume,
  selfDescription,
  jobDescription
};
