const { GoogleGenAI } =require("@google/genai");
const {z}=require("zod")
const {zodToJsonSchema}=require('zod-to-json-schema')

const ai = new GoogleGenAI({
    apiKey:process.env.GOOGLE_GENAI_API_KEY
});


const interviewReportSchema = z.object({
    matchScore: z.number().describe("A score between 0 and 100 indicating how well the candidate's profile matches the job describe"),
    technicalQuestions: z.array(z.object({
        question: z.string().describe("The technical question can be asked in the interview"),
        intention: z.string().describe("The intention of interviewer behind asking this question"),
        answer: z.string().describe("How to answer this question, what points to cover, what approach to take etc.")
    })).describe("Technical questions that can be asked in the interview along with their intention and how to answer them"),
    behavioralQuestions: z.array(z.object({
        question: z.string().describe("The behavioral question can be asked in the interview"),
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
async function generateInterviewReport({resume,selfDescription,jobDescription}){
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


const response=await  ai.models.generateContent({
    model:"gemini-3.1-flash-lite",
    contents:prompt,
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
                type: "NUMBER"
            },
            technicalQuestions: {
                type: "ARRAY",
                items: {
                    type: "OBJECT",
                    properties: {
                        question: { type: "STRING" },
                        intention: { type: "STRING" },
                        answer: { type: "STRING" }
                    },
                    required: ["question", "intention", "answer"]
                }
            },
            behavioralQuestions: {
                type: "ARRAY",
                items: {
                    type: "OBJECT",
                    properties: {
                        question: { type: "STRING" },
                        intention: { type: "STRING" },
                        answer: { type: "STRING" }
                    },
                    required: ["question", "intention", "answer"]
                }
            },
            skillGaps: {
                type: "ARRAY",
                items: {
                    type: "OBJECT",
                    properties: {
                        skill: { type: "STRING" },
                        severity: { type: "STRING", enum: ["low", "medium", "high"] }
                    },
                    required: ["skill", "severity"]
                }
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
                            items: { type: "STRING" }
                        }
                    },
                    required: ["day", "focus", "tasks"]
                }
            },
            title: {
                type: "STRING"
            }
        },
        required: [
            "title",
            selfDescription,
            "matchScore",
            "technicalQuestions",
            "behavioralQuestions",
            "skillGaps",
            "preparationPlan",
            
        ]
    }
}
  })

//   console.log("GEMINI RAW RESPONSE:", response);
// console.log("GEMINI RESPONSE TEXT:", response.text);

const report =  interviewReportSchema.parse(JSON.parse(response.text));
console.log(report)
 return JSON.parse(response.text)
}

module.exports=generateInterviewReport





