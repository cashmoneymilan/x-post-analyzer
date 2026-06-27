"""
Suggest endpoint - Returns optimization suggestions for a draft post.
"""

from fastapi import APIRouter
from app.models.schemas import (
    PostInput,
    SuggestResponse,
    Suggestion,
)
from app.services.algorithm_scorer import (
    calculate_algorithm_score,
    get_optimization_suggestions,
)
from app.services.taste_scorer import calculate_taste_score

router = APIRouter(prefix="/api", tags=["suggestions"])


@router.post("/suggest", response_model=SuggestResponse)
async def get_suggestions(post: PostInput):
    """
    Get optimization suggestions for improving a draft post's scores.

    Returns actionable recommendations with estimated score improvements.
    """
    # Calculate current scores
    algo_score, algo_breakdown = calculate_algorithm_score(post)
    taste_score, _ = calculate_taste_score(post.text)

    # Get algorithm suggestions
    algo_suggestions = get_optimization_suggestions(post, algo_score, algo_breakdown)

    # Convert to Suggestion models
    suggestions = [
        Suggestion(
            action=s["action"],
            category=s["category"],
            score_delta=round(s["score_delta"], 1),
            priority=s["priority"],
        )
        for s in algo_suggestions
    ]

    # Sort by priority and score delta
    priority_order = {"high": 0, "medium": 1, "low": 2}
    suggestions.sort(key=lambda x: (priority_order[x.priority], -x.score_delta))

    # Calculate potential scores if all suggestions applied
    potential_algo = algo_score + sum(s.score_delta for s in suggestions if s.category in ["algorithm", "both"])
    potential_algo = min(100, potential_algo)  # Cap at 100

    return SuggestResponse(
        suggestions=suggestions,
        current_algorithm_score=round(algo_score, 1),
        current_taste_score=round(taste_score, 1),
        potential_algorithm_score=round(potential_algo, 1),
        potential_taste_score=round(taste_score, 1),  # Taste suggestions TBD
    )
