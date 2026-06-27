"""
Generate Embeddings - Create embeddings for the liked tweets corpus

ENHANCED to include:
- Text preprocessing (URL/mention/hashtag normalization)
- Language filtering (English only)
- Time-weighted centroid computation
- K-means clustering for taste profiles

Usage:
    python generate_embeddings.py [--clusters K] [--half-life DAYS] [--no-preprocess]

Input:
    data/hydrated_tweets.json - From hydrate_tweets.py

Output:
    data/embeddings.npy - Raw embeddings array
    data/centroid.npy - Simple average centroid (backward compat)
    data/weighted_centroid.npy - Time-weighted centroid
    data/cluster_centroids.npy - K cluster centroids
    data/cluster_labels.npy - Cluster assignment for each embedding
    data/corpus_metadata.json - Preprocessing stats and config
    data/processed_tweets.json - Tweets with preprocessing applied
"""

import json
import sys
import argparse
from pathlib import Path
from datetime import datetime, timezone
import numpy as np

# Add parent to path for imports
sys.path.insert(0, str(Path(__file__).parent.parent))

from app.services.text_preprocessor import (
    preprocess_tweet,
    is_valid_for_corpus,
    calculate_time_weight,
)


def main():
    parser = argparse.ArgumentParser(description='Generate tweet embeddings with clustering')
    parser.add_argument('--clusters', type=int, default=4, help='Number of taste clusters (K)')
    parser.add_argument('--half-life', type=float, default=90.0, help='Half-life for time decay (days)')
    parser.add_argument('--no-preprocess', action='store_true', help='Skip text preprocessing')
    args = parser.parse_args()

    data_dir = Path(__file__).parent.parent / 'data'
    input_file = data_dir / 'hydrated_tweets.json'

    # Output files
    embeddings_file = data_dir / 'embeddings.npy'
    centroid_file = data_dir / 'centroid.npy'
    weighted_centroid_file = data_dir / 'weighted_centroid.npy'
    cluster_centroids_file = data_dir / 'cluster_centroids.npy'
    cluster_labels_file = data_dir / 'cluster_labels.npy'
    metadata_file = data_dir / 'corpus_metadata.json'
    processed_tweets_file = data_dir / 'processed_tweets.json'

    if not input_file.exists():
        print("Error: hydrated_tweets.json not found")
        print("Run hydrate_tweets.py first to fetch tweet text")
        sys.exit(1)

    # Load tweets
    print("Loading hydrated tweets...")
    with open(input_file) as f:
        data = json.load(f)
        raw_tweets = data['tweets']
    print(f"Loaded {len(raw_tweets)} tweets")

    # Filter and preprocess
    print("\nFiltering and preprocessing...")
    reference_date = datetime.now(timezone.utc)

    valid_tweets = []
    preprocessed_texts = []
    weights = []

    stats = {
        'total_input': len(raw_tweets),
        'filtered_non_english': 0,
        'filtered_empty': 0,
        'filtered_short': 0,
        'valid_tweets': 0,
    }

    for tweet in raw_tweets:
        text = tweet.get('text', '').strip()
        lang = tweet.get('lang')

        # Check validity
        if not text:
            stats['filtered_empty'] += 1
            continue

        if not is_valid_for_corpus(tweet, require_english=True, min_text_length=10):
            if lang is not None and lang not in ('en', 'und'):
                stats['filtered_non_english'] += 1
            else:
                stats['filtered_short'] += 1
            continue

        # Preprocess text
        if not args.no_preprocess:
            processed_text = preprocess_tweet(text)
        else:
            processed_text = text

        # Calculate time weight
        weight = calculate_time_weight(
            tweet.get('created_at'),
            reference_date=reference_date,
            half_life_days=args.half_life
        )

        valid_tweets.append(tweet)
        preprocessed_texts.append(processed_text)
        weights.append(weight)

    stats['valid_tweets'] = len(valid_tweets)
    weights = np.array(weights)

    print(f"  Filtered non-English: {stats['filtered_non_english']}")
    print(f"  Filtered empty: {stats['filtered_empty']}")
    print(f"  Filtered short: {stats['filtered_short']}")
    print(f"  Valid tweets: {stats['valid_tweets']}")

    if len(valid_tweets) == 0:
        print("Error: No valid tweets after filtering")
        sys.exit(1)

    # Load embedding model
    print("\nLoading embedding model (Twitter4SSE)...")
    print("This may take a minute on first run...")

    try:
        from sentence_transformers import SentenceTransformer
        model = SentenceTransformer('digio/Twitter4SSE')
    except Exception as e:
        print(f"Error loading model: {e}")
        print("\nTry installing sentence-transformers:")
        print("  pip install sentence-transformers")
        sys.exit(1)

    # Generate embeddings
    print("\nGenerating embeddings...")
    batch_size = 256
    all_embeddings = []

    for i in range(0, len(preprocessed_texts), batch_size):
        batch = preprocessed_texts[i:i + batch_size]
        print(f"Processing batch {i//batch_size + 1}/{(len(preprocessed_texts) + batch_size - 1)//batch_size}")
        embeddings = model.encode(batch, show_progress_bar=True, convert_to_numpy=True)
        all_embeddings.append(embeddings)

    embeddings_array = np.vstack(all_embeddings)
    print(f"\nGenerated embeddings shape: {embeddings_array.shape}")

    # Compute centroids
    print("\nComputing centroids...")

    # Simple centroid (backward compatible)
    simple_centroid = np.mean(embeddings_array, axis=0)
    np.save(centroid_file, simple_centroid)
    print(f"  Saved simple centroid to {centroid_file}")

    # Time-weighted centroid
    normalized_weights = weights / weights.sum()
    weighted_centroid = np.average(embeddings_array, axis=0, weights=normalized_weights)
    np.save(weighted_centroid_file, weighted_centroid)
    print(f"  Saved weighted centroid to {weighted_centroid_file}")

    # Save embeddings
    np.save(embeddings_file, embeddings_array)
    print(f"  Saved embeddings to {embeddings_file}")

    # K-means clustering
    print(f"\nRunning K-means clustering (K={args.clusters})...")

    try:
        from sklearn.cluster import KMeans

        kmeans = KMeans(
            n_clusters=args.clusters,
            random_state=42,
            n_init=10,
            max_iter=300,
        )
        cluster_labels = kmeans.fit_predict(embeddings_array)
        cluster_centroids = kmeans.cluster_centers_

        np.save(cluster_centroids_file, cluster_centroids)
        np.save(cluster_labels_file, cluster_labels)
        print(f"  Saved {args.clusters} cluster centroids to {cluster_centroids_file}")

        # Cluster statistics
        cluster_sizes = np.bincount(cluster_labels).tolist()
        print("\nCluster sizes:")
        for i, size in enumerate(cluster_sizes):
            pct = size / len(cluster_labels) * 100
            print(f"  Cluster {i}: {size} tweets ({pct:.1f}%)")

    except ImportError:
        print("Warning: scikit-learn not installed, skipping clustering")
        print("  pip install scikit-learn")
        cluster_sizes = []
        cluster_labels = np.zeros(len(valid_tweets), dtype=int)

    # Update tweets with preprocessed text and metadata
    print("\nUpdating tweet data...")
    for i, tweet in enumerate(valid_tweets):
        tweet['preprocessed_text'] = preprocessed_texts[i]
        tweet['time_weight'] = float(weights[i])
        tweet['cluster_id'] = int(cluster_labels[i])

    # Save processed tweets
    processed_data = {
        'count': len(valid_tweets),
        'tweets': valid_tweets,
    }
    with open(processed_tweets_file, 'w') as f:
        json.dump(processed_data, f)
    print(f"  Saved processed tweets to {processed_tweets_file}")

    # Save metadata
    metadata = {
        'generated_at': datetime.now(timezone.utc).isoformat(),
        'preprocessing': {
            'applied': not args.no_preprocess,
            'url_replacement': '[URL]',
            'mention_replacement': '[USER]',
            'hashtag_normalization': 'lowercase',
        },
        'filtering': {
            'require_english': True,
            'min_text_length': 10,
        },
        'time_weighting': {
            'half_life_days': args.half_life,
            'reference_date': reference_date.isoformat(),
        },
        'clustering': {
            'n_clusters': args.clusters,
            'algorithm': 'kmeans',
            'cluster_sizes': cluster_sizes,
        },
        'stats': stats,
        'model': 'digio/Twitter4SSE',
        'embedding_dim': int(embeddings_array.shape[1]),
    }

    with open(metadata_file, 'w') as f:
        json.dump(metadata, f, indent=2)
    print(f"  Saved metadata to {metadata_file}")

    print("\n" + "=" * 50)
    print("Embedding generation complete!")
    print(f"  - Embeddings: {embeddings_file}")
    print(f"  - Simple centroid: {centroid_file}")
    print(f"  - Weighted centroid: {weighted_centroid_file}")
    print(f"  - Cluster centroids: {cluster_centroids_file}")
    print(f"  - Processed tweets: {processed_tweets_file}")
    print(f"  - Metadata: {metadata_file}")
    print("\nThe backend API will now use your enhanced taste corpus for scoring.")
    print("Restart the backend to load the new embeddings.")


if __name__ == '__main__':
    main()
