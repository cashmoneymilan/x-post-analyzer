"""
Similar endpoint - Returns similar tweets from the liked corpus.
"""

from fastapi import APIRouter, Query
from pydantic import BaseModel
from app.models.schemas import SimilarResponse, SimilarTweet
from app.services.taste_scorer import find_similar_tweets, is_corpus_loaded

router = APIRouter(prefix="/api", tags=["similar"])


class SimilarRequest(BaseModel):
    text: str


@router.post("/similar", response_model=SimilarResponse)
async def get_similar_tweets(
    request: SimilarRequest,
    k: int = Query(default=5, ge=1, le=10, description="Number of similar tweets to return"),
):
    """
    Find the most similar tweets from the user's liked corpus.

    Returns k nearest neighbors based on embedding similarity.
    """
    if not is_corpus_loaded():
        return SimilarResponse(
            query_text=request.text,
            similar_tweets=[],
            k=k,
        )

    similar = find_similar_tweets(request.text, k=k)

    similar_tweets = [
        SimilarTweet(
            text=t["text"],
            similarity=round(t["similarity"], 3),
            tweet_id=t.get("tweet_id"),
            cluster_id=t.get("cluster_id"),
        )
        for t in similar
    ]

    return SimilarResponse(
        query_text=request.text,
        similar_tweets=similar_tweets,
        k=k,
    )
