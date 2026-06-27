"""
Score endpoint - Returns algorithm and taste scores for a draft post.
"""

from fastapi import APIRouter, Query
from app.models.schemas import (
    PostInput,
    ScoreResponse,
    AlgorithmBreakdown,
    TasteBreakdown,
    ClusterScore,
)
from app.services.algorithm_scorer import calculate_algorithm_score
from app.services.taste_scorer import calculate_taste_score, is_corpus_loaded

router = APIRouter(prefix="/api", tags=["scoring"])


@router.post("/score", response_model=ScoreResponse)
async def score_post(
    post: PostInput,
    algorithm_weight: float = Query(default=0.5, ge=0, le=1, description="Weight for algorithm score"),
):
    """
    Score a draft post against algorithm compliance and taste alignment.

    Returns combined score with adjustable weighting and full breakdown.
    """
    # Calculate algorithm score
    algo_score, algo_breakdown = calculate_algorithm_score(post)

    # Calculate taste score (returns neutral 50 if corpus not loaded)
    taste_score, taste_breakdown_dict = calculate_taste_score(post.text)

    # Calculate combined score with weights
    taste_weight = 1 - algorithm_weight
    combined_score = (algo_score * algorithm_weight) + (taste_score * taste_weight)

    # Build taste breakdown if corpus is loaded
    taste_breakdown = None
    if is_corpus_loaded():
        # Convert cluster_scores from dicts to ClusterScore models
        cluster_scores = None
        if taste_breakdown_dict.get("cluster_scores"):
            cluster_scores = [
                ClusterScore(
                    cluster_id=cs["cluster_id"],
                    similarity=round(cs["similarity"], 4),
                    size=cs["size"],
                )
                for cs in taste_breakdown_dict["cluster_scores"]
            ]

        taste_breakdown = TasteBreakdown(
            centroid_similarity=taste_breakdown_dict["centroid_similarity"],
            top_k_avg_similarity=taste_breakdown_dict.get("top_k_avg_similarity", 0),
            corpus_size=taste_breakdown_dict.get("corpus_size", 0),
            weighted_centroid_similarity=taste_breakdown_dict.get("weighted_centroid_similarity"),
            cluster_scores=cluster_scores,
            primary_cluster_id=taste_breakdown_dict.get("primary_cluster_id"),
            confidence=taste_breakdown_dict.get("confidence"),
            preprocessing_applied=taste_breakdown_dict.get("preprocessing_applied", False),
        )

    return ScoreResponse(
        algorithm_score=round(algo_score, 1),
        taste_score=round(taste_score, 1),
        combined_score=round(combined_score, 1),
        algorithm_breakdown=algo_breakdown,
        taste_breakdown=taste_breakdown,
        algorithm_weight=algorithm_weight,
        taste_weight=taste_weight,
    )
