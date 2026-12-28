const { GoogleGenAI } = require("@google/genai");
const { z } = require("zod");
const { zodToJsonSchema } = require("zod-to-json-schema");
const puppeteer = require("puppeteer");

const ai = new GoogleGenAI({
  apiKey: process.env.GOOGLE_GENAI_API_KEY,
});

const interviewReportSchema = z.object({
    matchScore: z.number().describe("A score between 0 and 100 indicating how well the candidate's profile matches the job describe"),
    technicalQuestions: z.array(z.object({
        question: z.string().describe("The technical question can be asked in the interview"),
        intention: z.string().describe("The intention of interviewer behind asking this question"),
        answer: z.string().describe("How to answer this question, what points to cover, what approach to take etc.")
    })).describe("Technical questions that can be asked in the interview along with their intention and how to answer them"),
    behavioralQuestions: z.array(z.object({
        question: z.string().describe("The technical question can be asked in the interview"),
        intention: z.string().describe("The intention of interviewer behind asking this question"),
        answer: z.string().describe("How to answer this question, what points to cover, what approach to take etc.")
    })).describe("Behavioral questions that can be asked in the interview along with their intention and how to answer them"),
    skillGaps: z.array(z.object({
        skill: z.string().describe("The skill which the candidate is lacking"),
        severity: z.enum([ "low", "medium", "high" ]).describe("The severity of this skill gap, i.e. how important is this skill for the job and how much it can impact the candidate's chances")
    })).describe("List of skill gaps in the candidate's profile along with their severity"),
    preparationPlan: z.array(z.object({
        day: z.number().describe("The day number in the preparation plan, starting from 1"),
        focus: z.string().describe("The main focus of this day in the preparation plan, e.g. data structures, system design, mock interviews etc."),
        tasks: z.array(z.string()).describe("List of tasks to be done on this day to follow the preparation plan, e.g. read a specific book or article, solve a set of problems, watch a video etc.")
    })).describe("A day-wise preparation plan for the candidate to follow in order to prepare for the interview effectively"),
    title: z.string().describe("The title of the job for which the interview report is generated"),
})
async function generateInterviewReport({
  resume,
  selfDescription,
  jobDescription,
}) {
  const prompt = `
Analyze the candidate's resume, self-description, and job description.

Resume: ${resume}

Self Description: ${selfDescription}

Job Description: ${jobDescription}

STRICT OUTPUT REQUIREMENTS:

1. Return matchScore as a number between 0 and 100.

2. Return technicalQuestions as an array of exactly 10 objects.
Each object must contain:
question, intention, answer.

3. Return behavioralQuestions as an array of exactly 10 objects.
Each object must contain:
question, intention, answer.

4. Return skillGaps as an array of objects.
Each object must contain:
skill, severity.
Severity must be low, medium, or high.

5. Return preparationPlan as an array of exactly 3 objects.
Each object must contain:
day, focus, tasks.
Tasks must be an array of strings.

6. Return title as a string containing the job title.

IMPORTANT:
- Use EXACTLY these property names.
- Use camelCase, not snake_case.
- Do not create separate arrays for questions, intentions, and answers.
- Keep question, intention, and answer together inside the same object.
- Do not return preparation plan entries as strings.
- Do not omit any required property.
- Do not add extra properties.
- Answers must be personalized and suitable for a fresher.
`;

  const response = await ai.models.generateContent({
    model: "gemini-3.1-flash-lite",
    contents: prompt,
    // config:{
    //     responseMimeType:"application/json",
    //     responseSchema:zodToJsonSchema(interviewReportSchema)
    // }
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: "OBJECT",
        properties: {
          matchScore: {
            type: "NUMBER",
          },
          technicalQuestions: {
            type: "ARRAY",
            items: {
              type: "OBJECT",
              properties: {
                question: { type: "STRING" },
                intention: { type: "STRING" },
                answer: { type: "STRING" },
              },
              required: ["question", "intention", "answer"],
            },
          },
          behavioralQuestions: {
            type: "ARRAY",
            items: {
              type: "OBJECT",
              properties: {
                question: { type: "STRING" },
                intention: { type: "STRING" },
                answer: { type: "STRING" },
              },
              required: ["question", "intention", "answer"],
            },
          },
          skillGaps: {
            type: "ARRAY",
            items: {
              type: "OBJECT",
              properties: {
                skill: { type: "STRING" },
                severity: { type: "STRING", enum: ["low", "medium", "high"] },
              },
              required: ["skill", "severity"],
            },
          },
          preparationPlan: {
            type: "ARRAY",
            items: {
              type: "OBJECT",
              properties: {
                day: { type: "NUMBER" },
                focus: { type: "STRING" },
                tasks: {
                  type: "ARRAY",
                  items: { type: "STRING" },
                },
              },
              required: ["day", "focus", "tasks"],
            },
          },
          title: {
            type: "STRING",
          },
        },
        required: [
          "title",
          "matchScore",
          "technicalQuestions",
          "behavioralQuestions",
          "skillGaps",
          "preparationPlan",
        ],
      },
    },
  });

  //   console.log("GEMINI RAW RESPONSE:", response);
  // console.log("GEMINI RESPONSE TEXT:", response.text);

  const report = interviewReportSchema.parse(JSON.parse(response.text));
  console.log(report);
  return JSON.parse(response.text);
}

async function generatePdfFromHtml(htmlContent) {
  const browser = await puppeteer.launch();
  const page = await browser.newPage();
  await page.setContent(htmlContent, { waitUntil: "networkidle0" });

  const pdfBuffer = await page.pdf({
    format: "A4",
    margin: {
      top: "6 mm",
      bottom: "8 mm",
      left: "11 mm",
      right: "11 mm",
    }
  });

  await browser.close();

  return pdfBuffer;
}

async function generateResumePdf({ resume, selfDescription, jobDescription }) {
  const resumePdfSchema = z.object({
    html: z.string().describe("The HTML content of the resume which can be converted to PDF using any library like puppeteer",),
  });

  const prompt = `Generate resume for a candidate with the following details:
                        Resume: ${resume}
                        Self Description: ${selfDescription}
                        Job Description: ${jobDescription}

                       
  Generate a professional, ATS-friendly resume in HTML based on the candidate's provided resume PDF and the given job description.

// **Output format:** Return only a valid JSON object with exactly one field "html" containing the complete HTML and CSS required to convert the resume into a PDF using Puppeteer. No explanations or Markdown.

 the response should be a JSON object with a single field "html" which contains the HTML content of the resume which can be converted to PDF using any library like puppeteer.
                        The resume should be tailored for the given job description and should highlight the candidate's strengths and relevant experience. The HTML content should be well-formatted and structured, making it easy to read and visually appealing.
                        The content of resume should be not sound like it's generated by AI and should be as close as possible to a real human-written resume.
                        you can highlight the content using some colors or different font styles but the overall design should be simple and professional.
                        The content should be ATS friendly, i.e. it should be easily parsable by ATS systems without losing important information.
                        The resume should not be so lengthy, it should ideally be 1-2 pages long when converted to PDF. Focus on quality rather than quantity and make sure to include all the relevant information that can increase the candidate's chances of getting an interview call for the given job description.

**Layout and formatting:**
- Maintain the original PDF's overall structure and professional style.
- Use a clean, compact, single-column, ATS-friendly layout.
- Keep these sections in order wherever applicable: Professional Summary/Career Objective, Technical Skills, Projects, Education Qualifications, Extracurricular Activities/Experience.
- **Technical Skills:** Display each category on a separate line, one below another. Bold the category name and keep its skills on the same line. Never display categories side by side.
- **Education:** Display every qualification as a separate entry. Institution name on the left and location on the right; degree/class on the next line and year/CGPA aligned appropriately. Keep related details grouped together with a small, consistent gap between different entries.
- Keep project titles and their bullet points grouped together.
- Maintain consistent bullet indentation and spacing throughout.

**Spacing and PDF appearance:**
- The final PDF must look properly filled, balanced, and professional—not excessively blank or overcrowded.
- Avoid excessive page margins, padding, blank gaps, and unnecessary containers.
- Follow the original resume's compact spacing and proportions. Use an A4 page size of approximately 794 × 1123px at 96 DPI. Set left and right margins to 40px, top margin to 22px, and bottom margin to 34px. Maintain line height around 1.1–1.2, section spacing of 14–18px, heading-to-content spacing of 5–7px, and bullet spacing of 2–4px. Keep education entries separated by 8–12px. Avoid excessive padding, margins, and blank spaces. Preserve the original compact single-column appearance.
- Explicitly control margins and padding for headings, paragraphs, lists, and list items.
- Dynamically adjust spacing, font sizes, and content density according to the available resume content.
- Do not add artificial content or make fonts unreasonably small just to fill the page.
- Aim for one A4 page whenever possible without compromising readability.

**Design and technical requirements:**
- Use professional fonts, subtle colors, and selective bold formatting.
- Avoid tables, multiple columns, icons, graphics, images, and complex layouts that can affect ATS parsing.
- Include all CSS inside a <style> tag.
- Use valid HTML, box-sizing: border-box, and print-friendly A4 styling.
- Ensure the rendered PDF has no clipping, overlapping text, unexpected page breaks, or excessive whitespace.
- Optimize the actual PDF layout for Puppeteer rendering.

 **Final objective:** Create a compact, visually balanced, human-written, ATS-friendly resume that closely follows the original PDF, preserves all factual information, and highlights the candidate's strongest relevant qualifications for the target job. 
  Return only: {"html": "complete HTML content here"}

                       
                    `;

  const response = await ai.models.generateContent({
    model: "gemini-3.1-flash-lite",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: zodToJsonSchema(resumePdfSchema),
    }
  });

  const jsonContent = JSON.parse(response.text);

  const pdfBuffer = await generatePdfFromHtml(jsonContent.html);

  return pdfBuffer;
}

module.exports = { generateInterviewReport, generateResumePdf };



