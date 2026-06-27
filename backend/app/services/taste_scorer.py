"""
Taste Scoring Engine - ENHANCED

Scores posts against user's liked tweet corpus using embedding similarity.
Features:
- Text preprocessing for consistent comparison
- Time-weighted centroid scoring
- Multi-cluster taste profiles
- Backward compatible API

Note: Using numpy-based similarity search for Python 3.14 compatibility.
"""

import numpy as np
from typing import Optional
import os
import json

# Module state
_corpus_centroid: Optional[np.ndarray] = None
_weighted_centroid: Optional[np.ndarray] = None
_cluster_centroids: Optional[np.ndarray] = None
_cluster_labels: Optional[np.ndarray] = None
_corpus_embeddings: Optional[np.ndarray] = None
_corpus_tweets: Optional[list] = None
_corpus_metadata: Optional[dict] = None
_embedder = None


def get_embedder():
    """Lazy load the embedding model."""
    global _embedder
    if _embedder is None:
        try:
            from sentence_transformers import SentenceTransformer
            _embedder = SentenceTransformer("digio/Twitter4SSE")
        except Exception as e:
            print(f"Warning: Could not load embedder: {e}")
            _embedder = None
    return _embedder


def get_data_dir() -> str:
    """Get the data directory path."""
    return os.path.join(os.path.dirname(__file__), "..", "..", "data")


def load_corpus_centroid() -> Optional[np.ndarray]:
    """Load pre-computed corpus centroid (simple average)."""
    global _corpus_centroid
    if _corpus_centroid is None:
        centroid_path = os.path.join(get_data_dir(), "centroid.npy")
        if os.path.exists(centroid_path):
            _corpus_centroid = np.load(centroid_path)
    return _corpus_centroid


def load_weighted_centroid() -> Optional[np.ndarray]:
    """Load time-weighted corpus centroid."""
    global _weighted_centroid
    if _weighted_centroid is None:
        path = os.path.join(get_data_dir(), "weighted_centroid.npy")
        if os.path.exists(path):
            _weighted_centroid = np.load(path)
    return _weighted_centroid


def load_cluster_data() -> tuple[Optional[np.ndarray], Optional[np.ndarray]]:
    """Load cluster centroids and labels."""
    global _cluster_centroids, _cluster_labels
    if _cluster_centroids is None:
        centroids_path = os.path.join(get_data_dir(), "cluster_centroids.npy")
        labels_path = os.path.join(get_data_dir(), "cluster_labels.npy")
        if os.path.exists(centroids_path):
            _cluster_centroids = np.load(centroids_path)
        if os.path.exists(labels_path):
            _cluster_labels = np.load(labels_path)
    return _cluster_centroids, _cluster_labels


def load_corpus_metadata() -> Optional[dict]:
    """Load corpus metadata (preprocessing config, cluster info)."""
    global _corpus_metadata
    if _corpus_metadata is None:
        path = os.path.join(get_data_dir(), "corpus_metadata.json")
        if os.path.exists(path):
            with open(path) as f:
                _corpus_metadata = json.load(f)
    return _corpus_metadata


def load_corpus_data() -> tuple[Optional[np.ndarray], Optional[list]]:
    """Load corpus embeddings and tweets for similarity search."""
    global _corpus_embeddings, _corpus_tweets
    if _corpus_embeddings is None:
        embeddings_path = os.path.join(get_data_dir(), "embeddings.npy")
        # Prefer processed_tweets.json if available
        processed_path = os.path.join(get_data_dir(), "processed_tweets.json")
        tweets_path = os.path.join(get_data_dir(), "hydrated_tweets.json")

        if os.path.exists(embeddings_path):
            _corpus_embeddings = np.load(embeddings_path)

        if os.path.exists(processed_path):
            with open(processed_path) as f:
                data = json.load(f)
                _corpus_tweets = data.get('tweets', [])
        elif os.path.exists(tweets_path):
            with open(tweets_path) as f:
                data = json.load(f)
                _corpus_tweets = data.get('tweets', [])

    return _corpus_embeddings, _corpus_tweets


def cosine_similarity(a: np.ndarray, b: np.ndarray) -> float:
    """Compute cosine similarity between two vectors."""
    norm_a = np.linalg.norm(a)
    norm_b = np.linalg.norm(b)
    if norm_a == 0 or norm_b == 0:
        return 0.0
    return float(np.dot(a, b) / (norm_a * norm_b))


def cosine_similarity_batch(query: np.ndarray, corpus: np.ndarray) -> np.ndarray:
    """Compute cosine similarity between query and all corpus vectors."""
    query_norm = query / (np.linalg.norm(query) + 1e-8)
    corpus_norms = np.linalg.norm(corpus, axis=1, keepdims=True) + 1e-8
    corpus_normalized = corpus / corpus_norms
    similarities = np.dot(corpus_normalized, query_norm)
    return similarities


def preprocess_for_scoring(text: str) -> str:
    """
    Preprocess input text to match corpus preprocessing.

    Imports from text_preprocessor module if available,
    otherwise applies basic preprocessing.
    """
    try:
        from app.services.text_preprocessor import preprocess_tweet
        return preprocess_tweet(text)
    except ImportError:
        # Fallback: basic preprocessing
        import re
        result = re.sub(r'https?://\S+|t\.co/\S+', '[URL]', text)
        result = re.sub(r'@\w+', '[USER]', result)
        result = re.sub(r'#(\w+)', lambda m: f'#{m.group(1).lower()}', result)
        return ' '.join(result.split())


def embed_text(text: str, preprocess: bool = True) -> Optional[np.ndarray]:
    """
    Generate embedding for input text.

    Args:
        text: Input text to embed
        preprocess: Apply preprocessing to match corpus (default: True)
    """
    embedder = get_embedder()
    if embedder is None:
        return None

    try:
        if preprocess:
            text = preprocess_for_scoring(text)
        embedding = embedder.encode(text, convert_to_numpy=True)
        return embedding
    except Exception as e:
        print(f"Error embedding text: {e}")
        return None


def calculate_cluster_scores(
    text_embedding: np.ndarray,
    cluster_centroids: np.ndarray,
    cluster_labels: np.ndarray,
) -> list[dict]:
    """
    Calculate similarity scores for each cluster.

    Returns list of dicts with cluster_id, similarity, size.
    """
    scores = []
    for i, centroid in enumerate(cluster_centroids):
        sim = cosine_similarity(text_embedding, centroid)
        size = int(np.sum(cluster_labels == i))
        scores.append({
            'cluster_id': i,
            'similarity': sim,
            'size': size,
        })
    return sorted(scores, key=lambda x: -x['similarity'])


def calculate_taste_score(text: str) -> tuple[float, dict]:
    """
    Calculate taste alignment score for a post.

    Returns:
        tuple: (score 0-100, breakdown dict)
    """
    # Load all data
    simple_centroid = load_corpus_centroid()
    weighted_centroid = load_weighted_centroid()
    cluster_centroids, cluster_labels = load_cluster_data()
    embeddings, tweets = load_corpus_data()
    metadata = load_corpus_metadata()

    # Check if preprocessing was applied to corpus
    preprocessing_applied = False
    if metadata:
        preprocessing_applied = metadata.get('preprocessing', {}).get('applied', False)

    # Initialize breakdown (backward compatible)
    breakdown = {
        "centroid_similarity": 0.0,
        "top_k_avg_similarity": 0.0,
        "corpus_size": len(tweets) if tweets else 0,
        # New fields
        "weighted_centroid_similarity": None,
        "cluster_scores": None,
        "primary_cluster_id": None,
        "confidence": None,
        "preprocessing_applied": preprocessing_applied,
    }

    # Return neutral if no corpus
    if simple_centroid is None:
        return 50.0, breakdown

    # Get embedding for input text (with preprocessing if corpus was preprocessed)
    text_embedding = embed_text(text, preprocess=preprocessing_applied)
    if text_embedding is None:
        return 50.0, breakdown

    # Simple centroid similarity (backward compatible)
    centroid_sim = cosine_similarity(text_embedding, simple_centroid)
    breakdown["centroid_similarity"] = centroid_sim

    # Time-weighted centroid similarity
    if weighted_centroid is not None:
        weighted_sim = cosine_similarity(text_embedding, weighted_centroid)
        breakdown["weighted_centroid_similarity"] = weighted_sim

    # Cluster scores
    if cluster_centroids is not None and cluster_labels is not None:
        cluster_scores = calculate_cluster_scores(
            text_embedding, cluster_centroids, cluster_labels
        )
        breakdown["cluster_scores"] = cluster_scores
        breakdown["primary_cluster_id"] = cluster_scores[0]['cluster_id']

        # Confidence = difference between top 2 clusters (scaled)
        if len(cluster_scores) >= 2:
            confidence = cluster_scores[0]['similarity'] - cluster_scores[1]['similarity']
            breakdown["confidence"] = max(0, min(1, confidence * 2))  # Scale to 0-1

    # Top-k average similarity
    if embeddings is not None and len(embeddings) > 0:
        similarities = cosine_similarity_batch(text_embedding, embeddings)
        top_k = min(5, len(similarities))
        top_k_indices = np.argsort(similarities)[-top_k:]
        breakdown["top_k_avg_similarity"] = float(np.mean(similarities[top_k_indices]))

    # Calculate final score
    # Strategy: Use weighted centroid if available, otherwise simple centroid
    # Boost slightly if strongly matches a specific cluster
    if weighted_centroid is not None:
        base_score = breakdown["weighted_centroid_similarity"]
    else:
        base_score = centroid_sim

    # Apply cluster boost if high confidence match
    if breakdown["cluster_scores"] and breakdown["confidence"]:
        primary_sim = breakdown["cluster_scores"][0]['similarity']
        if breakdown["confidence"] > 0.3:  # Clear cluster match
            # Blend: 70% weighted centroid, 30% primary cluster
            base_score = 0.7 * base_score + 0.3 * primary_sim

    # Normalize to 0-100 scale
    normalized_score = max(0, min(100, base_score * 100))

    return normalized_score, breakdown


def find_similar_tweets(text: str, k: int = 5) -> list[dict]:
    """
    Find k most similar tweets from the corpus.

    Returns:
        list of dicts with text, similarity, tweet_id, cluster_id
    """
    embeddings, tweets = load_corpus_data()

    if embeddings is None or tweets is None or len(embeddings) == 0:
        return []

    # Check if preprocessing should be applied
    metadata = load_corpus_metadata()
    preprocess = metadata.get('preprocessing', {}).get('applied', False) if metadata else False

    text_embedding = embed_text(text, preprocess=preprocess)
    if text_embedding is None:
        return []

    try:
        similarities = cosine_similarity_batch(text_embedding, embeddings)
        k = min(k, len(similarities))
        top_k_indices = np.argsort(similarities)[-k:][::-1]

        similar_tweets = []
        for idx in top_k_indices:
            tweet = tweets[idx]
            similar_tweets.append({
                "text": tweet.get('text', ''),
                "similarity": float(similarities[idx]),
                "tweet_id": tweet.get('tweet_id'),
                "cluster_id": tweet.get('cluster_id'),
            })

        return similar_tweets
    except Exception as e:
        print(f"Error finding similar tweets: {e}")
        return []


def is_corpus_loaded() -> bool:
    """Check if the corpus is loaded and ready."""
    centroid = load_corpus_centroid()
    return centroid is not None


def get_cluster_info() -> Optional[dict]:
    """
    Get information about the taste clusters.

    Returns dict with cluster sizes, centroids availability, etc.
    """
    cluster_centroids, cluster_labels = load_cluster_data()
    metadata = load_corpus_metadata()

    if cluster_centroids is None:
        return None

    return {
        "n_clusters": len(cluster_centroids),
        "cluster_sizes": [int(np.sum(cluster_labels == i)) for i in range(len(cluster_centroids))],
        "metadata": metadata.get('clustering', {}) if metadata else {},
    }
