"""
Parse X Archive - Extract tweet IDs from like.js

This script parses the X data archive's like.js file to extract
tweet IDs that need to be hydrated.

Usage:
    python parse_archive.py /path/to/like.js

Output:
    data/tweet_ids.json - List of tweet IDs to hydrate
"""

import json
import re
import sys
from pathlib import Path


def parse_likes_js(file_path: str) -> list[dict]:
    """
    Parse the like.js file from X data archive.

    The file format is:
    window.YTD.like.part0 = [ { "like": { "tweetId": "...", ... } }, ... ]

    Returns:
        List of like objects with tweetId and other metadata
    """
    with open(file_path, 'r', encoding='utf-8') as f:
        content = f.read()

    # Remove the JavaScript wrapper: window.YTD.like.part0 =
    # Find the start of the JSON array
    match = re.search(r'=\s*(\[.*\])\s*$', content, re.DOTALL)
    if not match:
        raise ValueError("Could not find JSON array in like.js file")

    json_str = match.group(1)
    data = json.loads(json_str)

    return data


def extract_tweet_ids(likes_data: list[dict]) -> list[str]:
    """Extract tweet IDs from parsed likes data."""
    tweet_ids = []
    for item in likes_data:
        if 'like' in item:
            tweet_id = item['like'].get('tweetId')
            if tweet_id:
                tweet_ids.append(tweet_id)
    return tweet_ids


def main():
    if len(sys.argv) < 2:
        print("Usage: python parse_archive.py /path/to/like.js")
        print("\nThe like.js file is found in your X data archive under:")
        print("  data/like.js or data/likes.js")
        sys.exit(1)

    likes_file = Path(sys.argv[1])
    if not likes_file.exists():
        print(f"Error: File not found: {likes_file}")
        sys.exit(1)

    print(f"Parsing {likes_file}...")

    try:
        likes_data = parse_likes_js(str(likes_file))
        print(f"Found {len(likes_data)} like entries")

        tweet_ids = extract_tweet_ids(likes_data)
        print(f"Extracted {len(tweet_ids)} tweet IDs")

        # Save tweet IDs
        output_dir = Path(__file__).parent.parent / 'data'
        output_dir.mkdir(exist_ok=True)

        output_file = output_dir / 'tweet_ids.json'
        with open(output_file, 'w') as f:
            json.dump({
                'count': len(tweet_ids),
                'tweet_ids': tweet_ids
            }, f, indent=2)

        print(f"Saved tweet IDs to {output_file}")
        print(f"\nNext step: Run hydrate_tweets.py to fetch full tweet text")

    except Exception as e:
        print(f"Error parsing file: {e}")
        sys.exit(1)


if __name__ == '__main__':
    main()
