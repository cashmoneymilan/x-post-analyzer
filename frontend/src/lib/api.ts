/**
 * API client for the X Post Analyzer backend
 */

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'

export type MediaType = 'none' | 'image' | 'video' | 'gif'

export interface PostInput {
  text: string
  has_media: boolean
  media_type: MediaType
  has_link: boolean
  is_thread: boolean
}

export interface AlgorithmBreakdown {
  base_score: number
  media_modifier: number
  hashtag_modifier: number
  link_modifier: number
  thread_modifier: number
  length_modifier: number
  hashtag_count: number
  char_count: number
}

export interface ClusterScore {
  cluster_id: number
  similarity: number
  size: number
}

export interface TasteBreakdown {
  centroid_similarity: number
  top_k_avg_similarity: number
  corpus_size: number
  weighted_centroid_similarity?: number
  primary_cluster_id?: number
  confidence?: number
  cluster_scores?: ClusterScore[]
  preprocessing_applied?: boolean
}

export interface ScoreResponse {
  algorithm_score: number
  taste_score: number
  combined_score: number
  algorithm_breakdown: AlgorithmBreakdown
  taste_breakdown: TasteBreakdown | null
  algorithm_weight: number
  taste_weight: number
}

export interface SimilarTweet {
  text: string
  similarity: number
  tweet_id: string | null
}

export interface SimilarResponse {
  query_text: string
  similar_tweets: SimilarTweet[]
  k: number
}

export interface Suggestion {
  action: string
  category: 'algorithm' | 'taste' | 'both'
  score_delta: number
  priority: 'high' | 'medium' | 'low'
}

export interface SuggestResponse {
  suggestions: Suggestion[]
  current_algorithm_score: number
  current_taste_score: number
  potential_algorithm_score: number
  potential_taste_score: number
}

export interface HealthResponse {
  status: string
  corpus_loaded: boolean
  embedder_available: boolean
}

class ApiClient {
  private baseUrl: string

  constructor(baseUrl: string = API_BASE) {
    this.baseUrl = baseUrl
  }

  private async fetch<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${this.baseUrl}${endpoint}`

    console.log(`[API] ${options.method || 'GET'} ${url}`)

    try {
      const response = await fetch(url, {
        ...options,
        headers: {
          'Content-Type': 'application/json',
          ...options.headers,
        },
      })

      if (!response.ok) {
        console.error(`[API] Error: ${response.status} ${response.statusText}`)
        throw new Error(`API error: ${response.status} ${response.statusText}`)
      }

      const data = await response.json()
      console.log(`[API] Success:`, data)
      return data
    } catch (error) {
      console.error(`[API] Request failed:`, error)
      throw error
    }
  }

  async health(): Promise<HealthResponse> {
    return this.fetch<HealthResponse>('/api/health')
  }

  async scorePost(
    post: PostInput,
    algorithmWeight: number = 0.5
  ): Promise<ScoreResponse> {
    return this.fetch<ScoreResponse>(
      `/api/score?algorithm_weight=${algorithmWeight}`,
      {
        method: 'POST',
        body: JSON.stringify(post),
      }
    )
  }

  async getSimilarTweets(text: string, k: number = 5): Promise<SimilarResponse> {
    return this.fetch<SimilarResponse>(`/api/similar?k=${k}`, {
      method: 'POST',
      body: JSON.stringify({ text }),
    })
  }

  async getSuggestions(post: PostInput): Promise<SuggestResponse> {
    return this.fetch<SuggestResponse>('/api/suggest', {
      method: 'POST',
      body: JSON.stringify(post),
    })
  }
}

export const api = new ApiClient()

// Mock data for development when backend is not available
export const mockScoreResponse: ScoreResponse = {
  algorithm_score: 72,
  taste_score: 65,
  combined_score: 68.5,
  algorithm_breakdown: {
    base_score: 50,
    media_modifier: 10,
    hashtag_modifier: 2,
    link_modifier: 0,
    thread_modifier: 0,
    length_modifier: 5,
    hashtag_count: 1,
    char_count: 245,
  },
  taste_breakdown: {
    centroid_similarity: 0.65,
    top_k_avg_similarity: 0.72,
    corpus_size: 1247,
    weighted_centroid_similarity: 0.68,
    primary_cluster_id: 2,
    confidence: 0.78,
    cluster_scores: [
      { cluster_id: 0, similarity: 0.45, size: 312 },
      { cluster_id: 1, similarity: 0.52, size: 289 },
      { cluster_id: 2, similarity: 0.78, size: 356 },
      { cluster_id: 3, similarity: 0.38, size: 290 },
    ],
  },
  algorithm_weight: 0.5,
  taste_weight: 0.5,
}

export const mockSimilarTweets: SimilarTweet[] = [
  {
    text: "Just shipped a new feature that combines ML with traditional finance models. The hybrid approach is where the magic happens.",
    similarity: 0.87,
    tweet_id: "123456789",
  },
  {
    text: "Building in public: Day 47. Finally got the backtesting engine working. Numbers looking promising.",
    similarity: 0.82,
    tweet_id: "123456790",
  },
  {
    text: "The intersection of quantitative analysis and qualitative judgment is underrated. You need both.",
    similarity: 0.79,
    tweet_id: "123456791",
  },
]

export const mockSuggestions: Suggestion[] = [
  {
    action: "Add a video to boost visibility significantly",
    category: "algorithm",
    score_delta: 20,
    priority: "high",
  },
  {
    action: "Make this a thread for higher engagement",
    category: "algorithm",
    score_delta: 15,
    priority: "medium",
  },
  {
    action: "Expand post to 200-280 characters for optimal length",
    category: "algorithm",
    score_delta: 5,
    priority: "low",
  },
]

export const mockSuggestResponse: SuggestResponse = {
  suggestions: mockSuggestions,
  current_algorithm_score: 72,
  current_taste_score: 65,
  potential_algorithm_score: 92,
  potential_taste_score: 65,
}
