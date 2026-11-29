import os
import json
import re
from typing import List, Dict, Any, Optional
from dotenv import load_dotenv
from ..config.logger import logger

load_dotenv()

# Google Gemini Model
GEMINI_MODEL = "gemini-2.5-flash"

def get_gemini_client():
    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key:
        return None
    try:
        from google import genai
        return genai.Client(api_key=api_key)
    except Exception as e:
        logger.error(f"Failed to initialize Google GenAI Client: {e}")
        return None

def clean_json_text(text: str) -> str:
    """Strip markdown backticks and clean json string."""
    text = text.strip()
    if text.startswith("```json"):
        text = text[7:]
    elif text.startswith("```"):
        text = text[3:]
    if text.endswith("```"):
        text = text[:-3]
    return text.strip()

def fallback_generate_questions(topic: str, num_questions: int, difficulty: str, question_type: str, context: Optional[str] = None) -> List[Dict[str, Any]]:
    """Smart structured question fallback generator when Gemini API key is not configured."""
    questions = []
    
    # Extract keywords from topic or context
    seed_topic = topic.strip() if topic else "General Knowledge"
    
    context_snippets = []
    if context:
        lines = [line.strip() for line in context.split('\n') if len(line.strip()) > 30]
        context_snippets = lines[:num_questions]

    templates = [
        {
            "q": f"What is the primary concept behind {seed_topic} in computer science and software development?",
            "opts": [
                f"Core structural methodology for {seed_topic}",
                f"Deprecated protocol superseded by modern frameworks",
                f"An asynchronous event loop mechanism",
                f"Hardware-level CPU caching routine"
            ],
            "correct": [f"Core structural methodology for {seed_topic}"],
            "type": "Single",
            "exp": f"{seed_topic} revolves around primary structural and operational paradigms."
        },
        {
            "q": f"Which of the following are key characteristics or components of {seed_topic}?",
            "opts": [
                "Scalability and modularity",
                "Strict type safety and high performance",
                "Guaranteed linear time complexity in all cases",
                "Zero memory overhead"
            ],
            "correct": ["Scalability and modularity", "Strict type safety and high performance"],
            "type": "Multiple" if question_type in ["Multiple", "Mixed"] else "Single",
            "exp": f"Scalability, modularity, and high performance are standard principles in {seed_topic}."
        },
        {
            "q": f"When implementing {seed_topic}, which factor should be prioritized during architecture design?",
            "opts": [
                "Reliability and fault tolerance",
                "Hardcoding configuration parameters",
                "Bypassing validation layers for speed",
                "Ignoring concurrency locks"
            ],
            "correct": ["Reliability and fault tolerance"],
            "type": "Single",
            "exp": "Reliability and fault tolerance ensure resilience under heavy workloads."
        },
        {
            "q": f"Which time complexity is typically associated with optimal lookups in {seed_topic} structures?",
            "opts": ["O(1) average time", "O(N!) factorial time", "O(N^3) cubic time", "Undefined"],
            "correct": ["O(1) average time"],
            "type": "Single",
            "exp": "Efficient lookups generally aim for constant O(1) or logarithmic O(log N) performance."
        },
        {
            "q": f"What best practice is strongly recommended when deploying solutions involving {seed_topic}?",
            "opts": [
                "Comprehensive unit and integration testing",
                "Disabling logging in production",
                "Storing plain-text credentials in version control",
                "Skipping input sanitization"
            ],
            "correct": ["Comprehensive unit and integration testing"],
            "type": "Single",
            "exp": "Automated testing guarantees stability and prevents regressions."
        }
    ]

    for i in range(num_questions):
        idx = i % len(templates)
        tmpl = templates[idx]
        
        # If context snippet available, integrate into question
        q_text = tmpl["q"]
        if i < len(context_snippets):
            snippet = context_snippets[i][:100]
            q_text = f"Based on the source document: '{snippet}...', what is the key implication for {seed_topic}?"

        q_type = tmpl["type"]
        if question_type == "Single":
            q_type = "Single"
            correct = [tmpl["correct"][0]]
        elif question_type == "Multiple":
            q_type = "Multiple"
            correct = tmpl["correct"] if len(tmpl["correct"]) > 1 else [tmpl["opts"][0], tmpl["opts"][1]]
        else:
            correct = tmpl["correct"]

        questions.append({
            "question": f"{q_text} (Q{i+1})",
            "option": tmpl["opts"],
            "correct_option": correct,
            "question_type": q_type,
            "explanation": tmpl["exp"]
        })

    return questions

async def generate_quiz_questions(
    topic: str,
    num_questions: int = 5,
    difficulty: str = "Medium",
    question_type: str = "Single",
    context: Optional[str] = None
) -> List[Dict[str, Any]]:
    """
    Generate quiz questions using Google Gemini 2.5 Flash (`gemini-2.5-flash`).
    Falls back gracefully if API key is not configured.
    """
    client = get_gemini_client()
    if not client:
        logger.warning("GEMINI_API_KEY not set. Using smart structured question generator.")
        return fallback_generate_questions(topic, num_questions, difficulty, question_type, context)

    prompt = f"""You are an expert quiz creator and educator.
Generate exactly {num_questions} high-quality quiz questions about: '{topic}'.
Difficulty Level: {difficulty}
Desired Question Type: {question_type} (Options: Single for 1 correct answer, Multiple for 2+ correct answers, Mixed for a combination).

"""
    if context:
        prompt += f"""Context information extracted from reference documents:
\"\"\"
{context[:4000]}
\"\"\"
Ensure the questions directly test key insights, concepts, and factual details from the context above.

"""

    prompt += """Format your response strictly as a JSON array of objects with the following schema:
[
  {
    "question": "Clear and engaging question text (at least 15 characters)",
    "option": ["Option A", "Option B", "Option C", "Option D"],
    "correct_option": ["Option A"],
    "question_type": "Single",
    "explanation": "Brief explanation why this is correct"
  }
]

CRITICAL RULES:
1. Provide exactly 4 options in the "option" array for each question.
2. "correct_option" MUST be an array containing the exact text of 1 or more options from the "option" array.
3. For "Single" question_type, "correct_option" must contain exactly 1 element.
4. For "Multiple" question_type, "correct_option" must contain 2 or 3 elements.
5. Return ONLY valid JSON, no markdown formatting or commentary outside the JSON array.
"""

    try:
        response = client.models.generate_content(
            model=GEMINI_MODEL,
            contents=prompt,
        )
        raw_text = response.text or ""
        cleaned_json = clean_json_text(raw_text)
        data = json.loads(cleaned_json)

        if isinstance(data, list) and len(data) > 0:
            validated = []
            for item in data:
                opts = item.get("option", [])
                while len(opts) < 4:
                    opts.append(f"Option {len(opts)+1}")
                opts = opts[:4]

                corr = item.get("correct_option", [])
                if not isinstance(corr, list):
                    corr = [corr]
                # Filter to only options that exist in opts
                valid_corr = [c for c in corr if c in opts]
                if not valid_corr:
                    valid_corr = [opts[0]]

                q_type = item.get("question_type", "Single")
                if q_type not in ["Single", "Multiple"]:
                    q_type = "Single"

                validated.append({
                    "question": item.get("question", f"Question about {topic}"),
                    "option": opts,
                    "correct_option": valid_corr,
                    "question_type": q_type,
                    "explanation": item.get("explanation", "")
                })

            return validated

        logger.warning("Gemini returned invalid structure, using fallback.")
        return fallback_generate_questions(topic, num_questions, difficulty, question_type, context)

    except Exception as e:
        logger.error(f"Error calling Gemini 2.5 Flash: {e}")
        return fallback_generate_questions(topic, num_questions, difficulty, question_type, context)
