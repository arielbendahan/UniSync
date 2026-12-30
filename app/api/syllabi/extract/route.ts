import { extractedSyllabusSchema } from "@/lib/events";

const maxPdfBytes = 12 * 1024 * 1024;
const geminiResponseSchema = {
  type: "OBJECT",
  properties: {
    courseName: { type: "STRING" },
    courseCode: { type: "STRING" },
    term: { type: "STRING" },
    finalExamDatePending: { type: "BOOLEAN" },
    finalExamSourceQuote: { type: "STRING" },
    finalExamSourcePage: { type: "INTEGER", nullable: true },
    events: {
      type: "ARRAY",
      items: {
        type: "OBJECT",
        properties: {
          title: { type: "STRING" },
          date: { type: "STRING" },
          time: { type: "STRING", nullable: true },
          type: {
            type: "STRING",
            enum: ["assignment", "exam", "quiz", "class", "holiday", "other"],
          },
          sourceQuote: { type: "STRING" },
          sourcePage: { type: "INTEGER", nullable: true },
        },
        required: ["title", "date", "time", "type", "sourceQuote", "sourcePage"],
        propertyOrdering: ["title", "date", "time", "type", "sourceQuote", "sourcePage"],
      },
    },
  },
  required: [
    "courseName",
    "courseCode",
    "term",
    "finalExamDatePending",
    "finalExamSourceQuote",
    "finalExamSourcePage",
    "events",
  ],
  propertyOrdering: [
    "courseName",
    "courseCode",
    "term",
    "finalExamDatePending",
    "finalExamSourceQuote",
    "finalExamSourcePage",
    "events",
  ],
};

export async function POST(request: Request) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return Response.json(
      { error: "Gemini is not configured yet. Add GEMINI_API_KEY to .env.local and restart the app." },
      { status: 503 },
    );
  }

  const formData = await request.formData();
  const file = formData.get("syllabus");
  if (!(file instanceof File)) {
    return Response.json({ error: "Choose a PDF syllabus to continue." }, { status: 400 });
  }
  if (file.size > maxPdfBytes) {
    return Response.json(
      { error: "The PDF must be smaller than 12 MB." },
      { status: 413 },
    );
  }
  if (file.size === 0) {
    return Response.json({ error: "The selected PDF is empty." }, { status: 400 });
  }

  const bytes = Buffer.from(await file.arrayBuffer());
  if (bytes.subarray(0, 5).toString("ascii") !== "%PDF-") {
    return Response.json({ error: "That file does not appear to be a valid PDF." }, { status: 400 });
  }

  const prompt = `Read this course syllabus and extract only important course dates that are explicitly stated: assignment or project deadlines, exams, quizzes, and class-related dates or holidays.

Rules:
- Return dates as YYYY-MM-DD. Resolve years only from an explicitly stated term or date context; do not guess a year. If a date cannot be resolved confidently, omit that item.
- Return times as 24-hour HH:mm or null when the syllabus does not specify a time.
- For each event, include a short exact quotation from the syllabus and its 1-based PDF page number. If either cannot be identified, use an empty quotation or null page rather than guessing.
- Set finalExamDatePending to true only when the syllabus explicitly says the final exam date will be assigned, scheduled, or published later by an exam department, registrar, or similar office. Do not set it merely because no final exam date appears.
- When finalExamDatePending is true, include the exact wording that explains the date is pending in finalExamSourceQuote and its 1-based PDF page in finalExamSourcePage. If you cannot identify a supporting quotation, return an empty quote and null page.
- If the syllabus gives a specific final exam date, include it as a normal exam event and set finalExamDatePending to false. Never infer or invent an exam date.
- Do not infer dates from a generic week, unit, or topic. Do not invent course details.
- Use an empty string for course name, code, or term if the document does not state it.
- Include all clearly dated items, without duplicates.`;

  let providerResponse: Response;
  try {
    providerResponse = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey,
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                { text: prompt },
                {
                  inlineData: {
                    mimeType: "application/pdf",
                    data: bytes.toString("base64"),
                  },
                },
              ],
            },
          ],
          generationConfig: {
            responseMimeType: "application/json",
            responseSchema: geminiResponseSchema,
            temperature: 0.1,
          },
        }),
        signal: AbortSignal.timeout(105_000),
      },
    );
  } catch (error) {
    console.error("Could not complete the Gemini syllabus extraction request.", error);
    return Response.json(
      { error: "Could not connect to Gemini. Check your connection and try again." },
      { status: 502 },
    );
  }

  if (!providerResponse.ok) {
    console.error("Gemini syllabus extraction failed with status", providerResponse.status);
    return Response.json(
      { error: "Gemini could not read this syllabus. Check your API key and try again." },
      { status: 502 },
    );
  }

  const providerPayload: unknown = await providerResponse.json();
  if (
    typeof providerPayload !== "object" ||
    providerPayload === null ||
    !("candidates" in providerPayload) ||
    !Array.isArray(providerPayload.candidates)
  ) {
    console.error("Gemini syllabus extraction returned an unexpected response.");
    return Response.json({ error: "Gemini returned an unreadable response. Please try again." }, { status: 502 });
  }

  const firstCandidate: unknown = providerPayload.candidates[0];
  if (
    typeof firstCandidate !== "object" ||
    firstCandidate === null ||
    !("content" in firstCandidate) ||
    typeof firstCandidate.content !== "object" ||
    firstCandidate.content === null ||
    !("parts" in firstCandidate.content) ||
    !Array.isArray(firstCandidate.content.parts)
  ) {
    return Response.json(
      { error: "Gemini did not return any syllabus details. Try a text-based PDF or enter the course manually." },
      { status: 422 },
    );
  }

  const textPart = firstCandidate.content.parts.find(
    (part: unknown): part is { text: string } =>
      typeof part === "object" &&
      part !== null &&
      "text" in part &&
      typeof part.text === "string",
  );
  if (!textPart) {
    return Response.json(
      { error: "Gemini did not return any syllabus details. Try a text-based PDF or enter the course manually." },
      { status: 422 },
    );
  }

  let parsedJson: unknown;
  try {
    parsedJson = JSON.parse(textPart.text);
  } catch {
    console.error("Gemini syllabus extraction returned invalid JSON.");
    return Response.json({ error: "Gemini returned an unreadable response. Please try again." }, { status: 502 });
  }

  const parsedResult = extractedSyllabusSchema.safeParse(parsedJson);
  if (!parsedResult.success) {
    console.error("Gemini syllabus extraction did not match the expected event format.");
    return Response.json(
      { error: "Some extracted details were incomplete. Try again or enter the course manually." },
      { status: 502 },
    );
  }

  return Response.json(parsedResult.data);
}
