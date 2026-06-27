"""
Hydrate Tweets - Fetch full tweet text from X's syndication API

This script fetches the full text of tweets using the public syndication
endpoint that doesn't require API authentication.

Usage:
    python hydrate_tweets.py

Input:
    data/tweet_ids.json - From parse_archive.py

Output:
    data/hydrated_tweets.json - Full tweet data with text
"""

import asyncio
import json
import random
import sys
from pathlib import Path
from typing import Optional
import httpx


# X Syndication API endpoint (no auth required)
SYNDICATION_URL = "https://cdn.syndication.twimg.com/tweet-result"

# Rate limiting
REQUESTS_PER_SECOND = 5
BATCH_SIZE = 100
MAX_RETRIES = 3


async def fetch_tweet(client: httpx.AsyncClient, tweet_id: str) -> Optional[dict]:
    """
    Fetch a single tweet from the syndication API.

    Returns:
        Tweet data dict or None if failed
    """
    # Random token (required but not validated)
    token = random.randint(100000000, 999999999)
    url = f"{SYNDICATION_URL}?id={tweet_id}&token={token}"

    for attempt in range(MAX_RETRIES):
        try:
            response = await client.get(url)

            if response.status_code == 200:
                data = response.json()
                return {
                    'tweet_id': tweet_id,
                    'text': data.get('text', ''),
                    'created_at': data.get('created_at'),
                    'user': {
                        'name': data.get('user', {}).get('name'),
                        'screen_name': data.get('user', {}).get('screen_name'),
                    },
                    'media': data.get('mediaDetails', []),
                    'is_quote_status': data.get('isQuoteStatus', False),
                    'lang': data.get('lang'),
                }

            elif response.status_code == 404:
                # Tweet deleted or private
                return None

            elif response.status_code == 429:
                # Rate limited - wait and retry
                wait_time = 60 * (attempt + 1)
                print(f"Rate limited, waiting {wait_time}s...")
                await asyncio.sleep(wait_time)

        except Exception as e:
            print(f"Error fetching {tweet_id}: {e}")
            await asyncio.sleep(1)

    return None


async def hydrate_batch(
    client: httpx.AsyncClient,
    tweet_ids: list[str],
    progress_callback: callable = None
) -> list[dict]:
    """Hydrate a batch of tweets with rate limiting."""
    results = []
    semaphore = asyncio.Semaphore(REQUESTS_PER_SECOND)

    async def fetch_with_semaphore(tweet_id: str) -> Optional[dict]:
        async with semaphore:
            result = await fetch_tweet(client, tweet_id)
            await asyncio.sleep(1 / REQUESTS_PER_SECOND)  # Rate limit
            return result

    tasks = [fetch_with_semaphore(tid) for tid in tweet_ids]

    for i, coro in enumerate(asyncio.as_completed(tasks)):
        result = await coro
        if result:
            results.append(result)
        if progress_callback:
            progress_callback(i + 1, len(tweet_ids))

    return results


async def main():
    data_dir = Path(__file__).parent.parent / 'data'
    input_file = data_dir / 'tweet_ids.json'
    output_file = data_dir / 'hydrated_tweets.json'
    checkpoint_file = data_dir / 'hydration_checkpoint.json'

    if not input_file.exists():
        print("Error: tweet_ids.json not found")
        print("Run parse_archive.py first to extract tweet IDs")
        sys.exit(1)

    # Load tweet IDs
    with open(input_file) as f:
        data = json.load(f)
        tweet_ids = data['tweet_ids']

    print(f"Found {len(tweet_ids)} tweets to hydrate")

    # Check for existing checkpoint
    hydrated_tweets = []
    processed_ids = set()

    if checkpoint_file.exists():
        print("Found checkpoint file, resuming...")
        with open(checkpoint_file) as f:
            checkpoint = json.load(f)
            hydrated_tweets = checkpoint.get('tweets', [])
            processed_ids = set(checkpoint.get('processed_ids', []))
        print(f"Resuming from {len(processed_ids)} processed tweets")

    # Filter out already processed IDs
    remaining_ids = [tid for tid in tweet_ids if tid not in processed_ids]
    print(f"{len(remaining_ids)} tweets remaining")

    if not remaining_ids:
        print("All tweets already hydrated!")
        return

    def progress(current, total):
        if current % 100 == 0 or current == total:
            print(f"Progress: {current}/{total} ({current/total*100:.1f}%)")

    async with httpx.AsyncClient(timeout=30.0) as client:
        # Process in batches
        for i in range(0, len(remaining_ids), BATCH_SIZE):
            batch = remaining_ids[i:i + BATCH_SIZE]
            print(f"\nProcessing batch {i//BATCH_SIZE + 1}/{(len(remaining_ids) + BATCH_SIZE - 1)//BATCH_SIZE}")

            batch_results = await hydrate_batch(client, batch, progress)
            hydrated_tweets.extend(batch_results)
            processed_ids.update(batch)

            # Save checkpoint after each batch
            with open(checkpoint_file, 'w') as f:
                json.dump({
                    'tweets': hydrated_tweets,
                    'processed_ids': list(processed_ids)
                }, f)
            print(f"Checkpoint saved: {len(hydrated_tweets)} tweets hydrated")

    # Save final results
    with open(output_file, 'w') as f:
        json.dump({
            'count': len(hydrated_tweets),
            'tweets': hydrated_tweets
        }, f, indent=2)

    # Clean up checkpoint
    if checkpoint_file.exists():
        checkpoint_file.unlink()

    print(f"\nHydration complete!")
    print(f"Successfully hydrated: {len(hydrated_tweets)}/{len(tweet_ids)} tweets")
    print(f"Output saved to: {output_file}")
    print(f"\nNext step: Run generate_embeddings.py to create embeddings")


if __name__ == '__main__':
    asyncio.run(main())
