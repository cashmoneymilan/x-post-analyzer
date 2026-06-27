"""
Algorithm Scoring Engine

Scores posts against X's known algorithm ranking weights based on the open-source
recommendation algorithm analysis.

Algorithm weights from https://github.com/twitter/the-algorithm:
- Video content: 2-4x boost
- Images: ~1.5x boost
- Multiple hashtags (>1): -40% penalty
- External links: -30-50% penalty
- Reply engagement: 27x boost (not applicable to pre-publish scoring)
- Thread format: engagement boost
"""

import re
from app.models.schemas import PostInput, AlgorithmBreakdown, MediaType


# Algorithm constants derived from open-source analysis
ALGORITHM_WEIGHTS = {
    "base_score": 50,
    "video_bonus": 20,        # Video: +40% relative boost
    "image_bonus": 10,        # Image: +20% relative boost
    "gif_bonus": 8,           # GIF: slightly less than image
    "hashtag_penalty": 0.6,   # -40% penalty multiplier for >1 hashtag
    "single_hashtag_bonus": 2,
    "link_penalty": 0.6,      # -40% penalty (average of 30-50% range)
    "thread_bonus": 15,
    "optimal_length_bonus": 5,
    "short_length_penalty": -10,
    "optimal_length_min": 200,
    "optimal_length_max": 280,
    "short_length_threshold": 50,
}


def count_hashtags(text: str) -> int:
    """Count hashtags in text."""
    hashtag_pattern = r'#\w+'
    return len(re.findall(hashtag_pattern, text))


def detect_link(text: str) -> bool:
    """Detect if text contains URLs."""
    url_pattern = r'https?://\S+|www\.\S+'
    return bool(re.search(url_pattern, text))


def clamp(value: float, min_val: float, max_val: float) -> float:
    """Clamp value between min and max."""
    return max(min_val, min(max_val, value))


def calculate_algorithm_score(post: PostInput) -> tuple[float, AlgorithmBreakdown]:
    """
    Calculate algorithm compliance score for a post.

    Returns:
        tuple: (final_score, breakdown)
    """
    weights = ALGORITHM_WEIGHTS
    base_score = weights["base_score"]

    # Track modifiers for breakdown
    media_modifier = 0.0
    hashtag_modifier = 0.0
    link_modifier = 0.0
    thread_modifier = 0.0
    length_modifier = 0.0

    # Count hashtags in text
    hashtag_count = count_hashtags(post.text)

    # Detect links if not explicitly marked
    has_link = post.has_link or detect_link(post.text)

    # Start with base score
    score = base_score

    # Media bonus
    if post.has_media:
        if post.media_type == MediaType.VIDEO:
            media_modifier = weights["video_bonus"]
        elif post.media_type == MediaType.IMAGE:
            media_modifier = weights["image_bonus"]
        elif post.media_type == MediaType.GIF:
            media_modifier = weights["gif_bonus"]
        score += media_modifier

    # Hashtag modifier
    if hashtag_count > 1:
        # Apply penalty as multiplicative factor
        penalty_amount = score * (1 - weights["hashtag_penalty"])
        hashtag_modifier = -penalty_amount
        score = score * weights["hashtag_penalty"]
    elif hashtag_count == 1:
        hashtag_modifier = weights["single_hashtag_bonus"]
        score += hashtag_modifier

    # Link penalty (applied after hashtag to compound correctly)
    if has_link:
        penalty_amount = score * (1 - weights["link_penalty"])
        link_modifier = -penalty_amount
        score = score * weights["link_penalty"]

    # Thread bonus
    if post.is_thread:
        thread_modifier = weights["thread_bonus"]
        score += thread_modifier

    # Length optimization
    char_count = len(post.text)
    if weights["optimal_length_min"] <= char_count <= weights["optimal_length_max"]:
        length_modifier = weights["optimal_length_bonus"]
        score += length_modifier
    elif char_count < weights["short_length_threshold"]:
        length_modifier = weights["short_length_penalty"]
        score += length_modifier

    # Clamp final score
    final_score = clamp(score, 0, 100)

    breakdown = AlgorithmBreakdown(
        base_score=base_score,
        media_modifier=media_modifier,
        hashtag_modifier=hashtag_modifier,
        link_modifier=link_modifier,
        thread_modifier=thread_modifier,
        length_modifier=length_modifier,
        hashtag_count=hashtag_count,
        char_count=char_count,
    )

    return final_score, breakdown


def get_optimization_suggestions(post: PostInput, current_score: float, breakdown: AlgorithmBreakdown) -> list[dict]:
    """
    Generate algorithm optimization suggestions based on current post.

    Returns:
        list of suggestion dicts with action, score_delta, priority
    """
    suggestions = []
    weights = ALGORITHM_WEIGHTS

    # Suggest adding media if none
    if not post.has_media:
        suggestions.append({
            "action": "Add a video to boost visibility significantly",
            "score_delta": weights["video_bonus"],
            "priority": "high",
            "category": "algorithm",
        })
        suggestions.append({
            "action": "Add an image to improve algorithm ranking",
            "score_delta": weights["image_bonus"],
            "priority": "medium",
            "category": "algorithm",
        })

    # Suggest removing hashtags if too many
    if breakdown.hashtag_count > 1:
        # Calculate what score would be without penalty
        potential_gain = abs(breakdown.hashtag_modifier)
        suggestions.append({
            "action": f"Reduce hashtags from {breakdown.hashtag_count} to 1 or fewer",
            "score_delta": potential_gain,
            "priority": "high",
            "category": "algorithm",
        })

    # Suggest removing link or moving to reply
    if breakdown.link_modifier < 0:
        potential_gain = abs(breakdown.link_modifier)
        suggestions.append({
            "action": "Move external link to first reply instead of main post",
            "score_delta": potential_gain,
            "priority": "high",
            "category": "algorithm",
        })

    # Suggest making it a thread if not already
    if not post.is_thread and breakdown.char_count > 200:
        suggestions.append({
            "action": "Consider making this a thread for higher engagement",
            "score_delta": weights["thread_bonus"],
            "priority": "medium",
            "category": "algorithm",
        })

    # Suggest lengthening if too short
    if breakdown.char_count < weights["short_length_threshold"]:
        suggestions.append({
            "action": f"Expand post from {breakdown.char_count} to 50+ characters",
            "score_delta": abs(weights["short_length_penalty"]),
            "priority": "medium",
            "category": "algorithm",
        })

    # Suggest optimizing length if not in sweet spot
    if breakdown.length_modifier == 0 and breakdown.char_count >= weights["short_length_threshold"]:
        if breakdown.char_count < weights["optimal_length_min"]:
            suggestions.append({
                "action": f"Expand post to 200-280 characters (currently {breakdown.char_count})",
                "score_delta": weights["optimal_length_bonus"],
                "priority": "low",
                "category": "algorithm",
            })

    return suggestions
