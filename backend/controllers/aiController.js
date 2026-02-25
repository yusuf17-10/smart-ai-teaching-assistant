const { GoogleGenerativeAI } = require('@google/generative-ai');
const History = require('../models/History');

const hasGeminiKey = !!process.env.GEMINI_API_KEY;
let genAI = null;
let model = null;

if (hasGeminiKey) {
  genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
}

const saveHistory = async (userId, type, input, output) => {
  try {
    await History.create({
      user: userId,
      type,
      input,
      output,
    });
  } catch (error) {
    console.error('Failed to save history:', error.message);
  }
};

const callGemini = async (prompt) => {
  if (!hasGeminiKey || !model) {
    return null;
  }

  const result = await model.generateContent(prompt);
  const response = result.response;
  return response.text();
};

exports.generatePlan = async (req, res) => {
  const { subject, grade, topic, duration } = req.body;

  if (!subject || !grade || !topic || !duration) {
    return res.status(400).json({ message: 'Missing required fields' });
  }

  try {
    let structured;

    if (hasGeminiKey) {
      const prompt = `
You are an expert teacher assistant. Create a detailed teaching plan.
Subject: ${subject}
Grade: ${grade}
Topic: ${topic}
Duration: ${duration} minutes

Return JSON only in the following format:
{
  "output": {
    "overview": "string",
    "timeBreakdown": [
      { "segment": "string", "minutes": number, "details": "string" }
    ],
    "activity": "string",
    "assessment": "string"
  }
}`;

      const text = await callGemini(prompt);
      try {
        structured = JSON.parse(text);
      } catch {
        structured = {
          output: {
            overview: `Lesson on ${topic} for ${grade} students in ${subject}.`,
            timeBreakdown: [
              {
                segment: 'Introduction',
                minutes: Math.max(5, Math.round(Number(duration) * 0.2)),
                details: `Activate prior knowledge about ${topic}.`,
              },
              {
                segment: 'Guided Practice',
                minutes: Math.max(10, Math.round(Number(duration) * 0.5)),
                details: `Model and practice key ideas in ${topic}.`,
              },
              {
                segment: 'Independent Work',
                minutes: Math.max(5, Math.round(Number(duration) * 0.2)),
                details: 'Students work individually or in pairs.',
              },
              {
                segment: 'Wrap-up',
                minutes: Math.max(5, Math.round(Number(duration) * 0.1)),
                details: 'Review learning and address questions.',
              },
            ],
            activity: `Interactive activity where students apply ${topic} to a real-world scenario.`,
            assessment: `Quick exit ticket checking understanding of ${topic}.`,
          },
        };
      }
    } else {
      structured = {
        output: {
          overview: `Dummy plan: Teach ${topic} in ${subject} for grade ${grade} over ${duration} minutes.`,
          timeBreakdown: [
            {
              segment: 'Warm-up',
              minutes: 10,
              details: `Quick review related to ${topic}.`,
            },
            {
              segment: 'Teach & Explore',
              minutes: 25,
              details: `Explain core ideas of ${topic} with examples.`,
            },
            {
              segment: 'Practice',
              minutes: 15,
              details: 'Students practice with guided questions.',
            },
            {
              segment: 'Reflection',
              minutes: 10,
              details: 'Students reflect and share takeaways.',
            },
          ],
          activity: `Group activity: students collaborate on a small project using ${topic}.`,
          assessment: `Short quiz or exit ticket focused on key outcomes around ${topic}.`,
        },
      };
    }

    await saveHistory(req.user._id, 'plan', { subject, grade, topic, duration }, structured.output);

    res.json(structured);
  } catch (error) {
    console.error('AI plan error:', error.message);
    res.status(500).json({ message: 'Failed to generate teaching plan' });
  }
};

exports.generateActivity = async (req, res) => {
  const { subject, grade, topic, time } = req.body;

  if (!subject || !grade || !topic || !time) {
    return res.status(400).json({ message: 'Missing required fields' });
  }

  try {
    let structured;

    if (hasGeminiKey) {
      const prompt = `
You are an expert teacher assistant. Create an engaging classroom activity.
Subject: ${subject}
Grade: ${grade}
Topic: ${topic}
Available time: ${time} minutes

Return JSON only in the following format:
{
  "output": {
    "title": "string",
    "overview": "string",
    "steps": ["string"],
    "timeBreakdown": "string"
  }
}`;

      const text = await callGemini(prompt);
      try {
        structured = JSON.parse(text);
      } catch {
        structured = {
          output: {
            title: `Exploring ${topic} Activity`,
            overview: `Students explore ${topic} through a hands-on mini project.`,
            steps: [
              'Introduce the activity and expectations.',
              'Model one example for the class.',
              'Students work individually or in groups.',
              'Have students share their work or thinking.',
              'Wrap up with a brief reflection.',
            ],
            timeBreakdown: `Approx. ${time} minutes including introduction, work time, and share-out.`,
          },
        };
      }
    } else {
      structured = {
        output: {
          title: `Dummy activity: ${topic} in action`,
          overview: `A simple activity where students apply ${topic} in a quick, engaging way.`,
          steps: [
            `Briefly review the main idea of ${topic}.`,
            'Explain the task with a concrete example.',
            'Students complete the task individually or in pairs.',
            'Circulate to support and check understanding.',
            'Invite a few students to share.',
          ],
          timeBreakdown: `~${time} minutes: 5 intro, ${Math.max(
            5,
            Number(time) - 10
          )} work time, 5 share.`,
        },
      };
    }

    await saveHistory(req.user._id, 'activity', { subject, grade, topic, time }, structured.output);

    res.json(structured);
  } catch (error) {
    console.error('AI activity error:', error.message);
    res.status(500).json({ message: 'Failed to generate activity' });
  }
};

exports.generateExplanation = async (req, res) => {
  const { topic } = req.body;

  if (!topic) {
    return res.status(400).json({ message: 'Missing topic' });
  }

  try {
    let structured;

    if (hasGeminiKey) {
      const prompt = `
You are an expert teacher assistant. Explain a concept simply for a student.
Topic: ${topic}

Return JSON only in the following format:
{
  "output": {
    "simpleExplanation": "string",
    "example": "string",
    "story": "string"
  }
}`;

      const text = await callGemini(prompt);
      try {
        structured = JSON.parse(text);
      } catch {
        structured = {
          output: {
            simpleExplanation: `An easy-to-understand explanation of ${topic}.`,
            example: `A concrete example that shows how ${topic} works in practice.`,
            story: `A short story that uses ${topic} in a relatable situation for students.`,
          },
        };
      }
    } else {
      structured = {
        output: {
          simpleExplanation: `Dummy explanation: ${topic} is explained in simple, student-friendly language here.`,
          example: `Imagine a situation where ${topic} appears in everyday life. This dummy example explains it.`,
          story: `A short, fun story about a student learning ${topic}, showing why it matters and how it works.`,
        },
      };
    }

    await saveHistory(req.user._id, 'explain', { topic }, structured.output);

    res.json(structured);
  } catch (error) {
    console.error('AI explain error:', error.message);
    res.status(500).json({ message: 'Failed to generate explanation' });
  }
};
