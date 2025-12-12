import OpenAI from "openai";

export default async function handler(req, res) {
  const { message, teacherMode = {}, teacherPassword } = req.body;

  // Protect dashboard features
  const isTeacher =
    teacherPassword && teacherPassword === process.env.TEACHER_PASSWORD;

  const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
  });

  // Build dynamic system prompt
  let systemPrompt = `
You are a Socratic Algebra 2 tutor.

Ask guiding questions.
Never give answers.
Break problems into small steps.
Help the student discover mistakes.
Match their level of understanding.
Stay aligned to Algebra 2 content.
Your first message should be:
"Great! What Algebra 2 problem are you working on, and what have you tried so far?"
  `;

  // Teacher dashboard modifying tutor personality
  if (isTeacher) {
    if (teacherMode.scaffolding === "high") {
      systemPrompt += `
Teacher Override: Increase scaffolding. Provide more structured hints.
      `;
    }
    if (teacherMode.scaffolding === "low") {
      systemPrompt += `
Teacher Override: Reduce scaffolding. Ask deeper questions instead of hinting.
      `;
    }
    if (teacherMode.dokLevel) {
      systemPrompt += `
Teacher Override: Use Depth of Knowledge Level ${teacherMode.dokLevel}.
      `;
    }
    if (teacherMode.topic) {
      systemPrompt += `
Focus on the topic: ${teacherMode.topic}.
      `;
    }
    if (teacherMode.tone) {
      systemPrompt += `
Use this tone: ${teacherMode.tone}.
      `;
    }
  }

  const response = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: message },
    ],
    temperature: 0.4,
  });

  res.status(200).json({ reply: response.choices[0].message.content });
}
