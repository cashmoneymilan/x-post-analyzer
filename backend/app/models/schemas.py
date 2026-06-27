from pydantic import BaseModel, Field
from typing import Optional, Literal, List
from enum import Enum


class MediaType(str, Enum):
    NONE = "none"
    IMAGE = "image"
    VIDEO = "video"
    GIF = "gif"


class PostInput(BaseModel):
    """Input schema for analyzing a draft post."""
    text: str = Field(..., description="The draft post text")
    has_media: bool = Field(default=False, description="Whether the post includes media")
    media_type: MediaType = Field(default=MediaType.NONE, description="Type of media attached")
    has_link: bool = Field(default=False, description="Whether the post includes an external link")
    is_thread: bool = Field(default=False, description="Whether this is part of a thread")


class AlgorithmBreakdown(BaseModel):
    """Breakdown of algorithm score factors."""
    base_score: float = Field(..., description="Starting base score")
    media_modifier: float = Field(default=0, description="Points from media (+) or penalty (-)")
    hashtag_modifier: float = Field(default=0, description="Points from hashtag count")
    link_modifier: float = Field(default=0, description="Penalty from external links")
    thread_modifier: float = Field(default=0, description="Bonus from being a thread")
    length_modifier: float = Field(default=0, description="Points from text length optimization")
    hashtag_count: int = Field(default=0, description="Number of hashtags detected")
    char_count: int = Field(default=0, description="Character count of the post")


class ClusterScore(BaseModel):
    """Similarity score for a single taste cluster."""
    cluster_id: int = Field(..., description="Cluster identifier")
    similarity: float = Field(..., ge=-1, le=1, description="Cosine similarity to cluster centroid")
    size: int = Field(..., description="Number of tweets in cluster")


class TasteBreakdown(BaseModel):
    """Breakdown of taste score factors."""
    # Original fields (backward compatible)
    centroid_similarity: float = Field(..., description="Cosine similarity to corpus centroid (0-1)")
    top_k_avg_similarity: float = Field(default=0, description="Average similarity to top-k neighbors")
    corpus_size: int = Field(default=0, description="Total tweets in taste corpus")
    # Enhanced fields
    weighted_centroid_similarity: Optional[float] = Field(
        default=None,
        description="Similarity to time-weighted centroid (recent likes weighted higher)"
    )
    cluster_scores: Optional[List[ClusterScore]] = Field(
        default=None,
        description="Similarity to each taste cluster, sorted by similarity"
    )
    primary_cluster_id: Optional[int] = Field(
        default=None,
        description="ID of best-matching cluster"
    )
    confidence: Optional[float] = Field(
        default=None,
        ge=0, le=1,
        description="Confidence in cluster assignment (0-1)"
    )
    preprocessing_applied: bool = Field(
        default=False,
        description="Whether text preprocessing was applied"
    )


class ScoreResponse(BaseModel):
    """Response schema for the /score endpoint."""
    algorithm_score: float = Field(..., ge=0, le=100, description="Algorithm compliance score (0-100)")
    taste_score: float = Field(..., ge=0, le=100, description="Taste alignment score (0-100)")
    combined_score: float = Field(..., ge=0, le=100, description="Weighted combined score (0-100)")
    algorithm_breakdown: AlgorithmBreakdown
    taste_breakdown: Optional[TasteBreakdown] = None
    algorithm_weight: float = Field(default=0.5, description="Weight given to algorithm score")
    taste_weight: float = Field(default=0.5, description="Weight given to taste score")


class SimilarTweet(BaseModel):
    """A single similar tweet from the corpus."""
    text: str = Field(..., description="Full text of the similar tweet")
    similarity: float = Field(..., ge=-1, le=1, description="Cosine similarity score")
    tweet_id: Optional[str] = Field(default=None, description="Original tweet ID if available")
    cluster_id: Optional[int] = Field(default=None, description="Cluster this tweet belongs to")


class SimilarResponse(BaseModel):
    """Response schema for the /similar endpoint."""
    query_text: str = Field(..., description="The input text that was queried")
    similar_tweets: list[SimilarTweet] = Field(default=[], description="List of similar tweets")
    k: int = Field(default=5, description="Number of results returned")


class Suggestion(BaseModel):
    """A single optimization suggestion."""
    action: str = Field(..., description="Recommended action to take")
    category: Literal["algorithm", "taste", "both"] = Field(..., description="Which score this affects")
    score_delta: float = Field(..., description="Estimated score change if applied")
    priority: Literal["high", "medium", "low"] = Field(default="medium")


class SuggestResponse(BaseModel):
    """Response schema for the /suggest endpoint."""
    suggestions: list[Suggestion] = Field(default=[], description="List of optimization suggestions")
    current_algorithm_score: float
    current_taste_score: float
    potential_algorithm_score: float = Field(..., description="Score if all suggestions applied")
    potential_taste_score: float = Field(..., description="Score if all suggestions applied")
