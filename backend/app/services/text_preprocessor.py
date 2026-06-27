"""
Text Preprocessing for Tweet Embeddings

Normalizes tweet text for consistent embedding generation:
- URL replacement with [URL] token
- @mention normalization to [USER] token
- Hashtag normalization (lowercase)
- Language filtering
- Time weight calculation for recency bias
"""

import re
import math
from datetime import datetime, timezone
from typing import Optional


# Regex patterns
URL_PATTERN = re.compile(r'https?://\S+|www\.\S+|t\.co/\S+')
MENTION_PATTERN = re.compile(r'@\w+')
HASHTAG_PATTERN = re.compile(r'#(\w+)')


def preprocess_tweet(
    text: str,
    replace_urls: bool = True,
    replace_mentions: bool = True,
    normalize_hashtags: bool = True,
) -> str:
    """
    Preprocess tweet text for embedding generation.

    Args:
        text: Raw tweet text
        replace_urls: Replace URLs with [URL] token
        replace_mentions: Replace @mentions with [USER] token
        normalize_hashtags: Lowercase hashtag text

    Returns:
        Preprocessed text string
    """
    if not text:
        return ""

    result = text

    # Replace URLs
    if replace_urls:
        result = URL_PATTERN.sub('[URL]', result)

    # Replace @mentions
    if replace_mentions:
        result = MENTION_PATTERN.sub('[USER]', result)

    # Normalize hashtags (lowercase, keep # symbol)
    if normalize_hashtags:
        result = HASHTAG_PATTERN.sub(lambda m: f'#{m.group(1).lower()}', result)

    # Clean up whitespace
    result = ' '.join(result.split())

    return result


def is_valid_for_corpus(
    tweet: dict,
    require_english: bool = True,
    min_text_length: int = 10,
) -> bool:
    """
    Check if a tweet should be included in the corpus.

    Args:
        tweet: Tweet dict with 'text' and 'lang' fields
        require_english: Only include English tweets
        min_text_length: Minimum text length after preprocessing

    Returns:
        True if tweet should be included
    """
    text = tweet.get('text', '').strip()
    lang = tweet.get('lang')

    # Skip empty text
    if not text:
        return False

    # Language filter
    if require_english:
        # 'en' = English, 'und' = undetermined (often English)
        # None = no language detected (include these)
        if lang is not None and lang not in ('en', 'und'):
            return False

    # Length check (on preprocessed text)
    preprocessed = preprocess_tweet(text)
    if len(preprocessed) < min_text_length:
        return False

    return True


def parse_tweet_date(created_at: Optional[str]) -> Optional[datetime]:
    """Parse ISO 8601 date string from tweet."""
    if not created_at:
        return None
    try:
        # Format: 2025-12-18T01:03:19.000Z
        return datetime.fromisoformat(created_at.replace('Z', '+00:00'))
    except (ValueError, TypeError):
        return None


def calculate_time_weight(
    created_at: Optional[str],
    reference_date: Optional[datetime] = None,
    half_life_days: float = 90.0,
) -> float:
    """
    Calculate time decay weight for a tweet.

    Uses exponential decay: weight = exp(-lambda * days_old)
    where lambda = ln(2) / half_life_days

    Args:
        created_at: ISO 8601 date string
        reference_date: Date to calculate age from (default: now)
        half_life_days: Days until weight is halved (default: 90)

    Returns:
        Weight between 0 and 1 (1.0 for newest tweets)
    """
    tweet_date = parse_tweet_date(created_at)
    if tweet_date is None:
        # Unknown date gets medium weight
        return 0.5

    if reference_date is None:
        reference_date = datetime.now(timezone.utc)

    days_old = (reference_date - tweet_date).total_seconds() / (24 * 3600)

    # Exponential decay: weight = e^(-lambda * t)
    # half_life: 0.5 = e^(-lambda * half_life) => lambda = ln(2) / half_life
    decay_constant = math.log(2) / half_life_days
    weight = math.exp(-decay_constant * max(0, days_old))

    return weight
