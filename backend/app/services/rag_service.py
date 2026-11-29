import io
import math
import re
import os
from typing import List, Dict, Any, Optional
from pypdf import PdfReader
from qdrant_client import QdrantClient
from qdrant_client.models import Distance, VectorParams, PointStruct
from ..config.logger import logger
from .ai_service import generate_quiz_questions

VECTOR_SIZE = 64

def get_qdrant_client() -> QdrantClient:
    qdrant_url = os.getenv("QDRANT_URL")
    qdrant_key = os.getenv("QDRANT_API_KEY")
    try:
        if qdrant_url:
            return QdrantClient(url=qdrant_url, api_key=qdrant_key)
        return QdrantClient(":memory:")
    except Exception as e:
        logger.error(f"Failed to connect to Qdrant, falling back to memory: {e}")
        return QdrantClient(":memory:")

def extract_text_from_pdf(pdf_bytes: bytes) -> str:
    """Extract plain text from uploaded PDF bytes using pypdf."""
    reader = PdfReader(io.BytesIO(pdf_bytes))
    extracted = []
    for idx, page in enumerate(reader.pages):
        text = page.extract_text()
        if text:
            extracted.append(text.strip())
    return "\n\n".join(extracted)

def chunk_text(text: str, chunk_size: int = 600, overlap: int = 100) -> List[str]:
    """Split text into overlapping chunks of approx chunk_size characters."""
    paragraphs = [p.strip() for p in text.split("\n\n") if p.strip()]
    chunks = []
    current_chunk = ""

    for para in paragraphs:
        if len(current_chunk) + len(para) <= chunk_size:
            current_chunk += ("\n\n" if current_chunk else "") + para
        else:
            if current_chunk:
                chunks.append(current_chunk)
            # If paragraph itself is huge, slice it
            while len(para) > chunk_size:
                chunks.append(para[:chunk_size])
                para = para[chunk_size - overlap:]
            current_chunk = para

    if current_chunk:
        chunks.append(current_chunk)

    return chunks if chunks else [text[:chunk_size]]

def generate_simple_vector(text: str, dim: int = VECTOR_SIZE) -> List[float]:
    """
    Deterministic normalized word-hash feature vector representation
    for semantic retrieval in Qdrant when external embeddings API is offline.
    """
    words = re.findall(r'\b\w+\b', text.lower())
    vec = [0.0] * dim
    for w in words:
        h = hash(w) % dim
        vec[h] += 1.0

    # L2 normalize
    norm = math.sqrt(sum(v * v for v in vec))
    if norm > 0:
        vec = [v / norm for v in vec]
    return vec

async def process_pdf_and_generate_quiz(
    pdf_bytes: bytes,
    filename: str,
    topic: Optional[str] = None,
    num_questions: int = 5,
    difficulty: str = "Medium",
    question_type: str = "Single"
) -> Dict[str, Any]:
    """
    Extracts text from PDF, indexes chunks into Qdrant vector database,
    retrieves the most relevant context, and invokes Gemini 2.5 Flash to generate questions.
    """
    # 1. Text extraction
    full_text = extract_text_from_pdf(pdf_bytes)
    if not full_text or len(full_text.strip()) < 50:
        return {
            "success": False,
            "message": "The uploaded PDF appears to be empty or contains insufficient extractable text."
        }

    # 2. Chunking
    chunks = chunk_text(full_text)
    logger.info(f"Extracted {len(chunks)} chunks from PDF '{filename}'")

    # 3. Index in Qdrant
    qdrant = get_qdrant_client()
    collection_name = f"doc_{abs(hash(filename))}"
    
    try:
        qdrant.recreate_collection(
            collection_name=collection_name,
            vectors_config=VectorParams(size=VECTOR_SIZE, distance=Distance.COSINE),
        )

        points = []
        for i, chunk in enumerate(chunks):
            v = generate_simple_vector(chunk, dim=VECTOR_SIZE)
            points.append(
                PointStruct(
                    id=i,
                    vector=v,
                    payload={"text": chunk, "chunk_index": i, "filename": filename}
                )
            )

        qdrant.upsert(collection_name=collection_name, points=points)

        # 4. Query Qdrant for top relevant context
        query_text = topic if topic and topic.strip() else filename
        query_vec = generate_simple_vector(query_text, dim=VECTOR_SIZE)

        search_result = qdrant.query_points(
            collection_name=collection_name,
            query=query_vec,
            limit=min(5, len(chunks))
        )

        retrieved_texts = [p.payload["text"] for p in search_result.points if p.payload]
        context = "\n---\n".join(retrieved_texts)

    except Exception as e:
        logger.error(f"Qdrant indexing error: {e}, using first chunks directly.")
        context = "\n---\n".join(chunks[:4])

    effective_topic = topic if topic and topic.strip() else f"Document: {filename}"

    # 5. Generate questions with Gemini 2.5 Flash
    questions = await generate_quiz_questions(
        topic=effective_topic,
        num_questions=num_questions,
        difficulty=difficulty,
        question_type=question_type,
        context=context
    )

    return {
        "success": True,
        "topic": effective_topic,
        "questions": questions,
        "chunks_indexed": len(chunks),
        "message": f"Successfully generated {len(questions)} questions from {filename}"
    }
