import './index.css';

import { StrictMode, useState, useCallback } from 'react';
import { createRoot } from 'react-dom/client';
import { navigateTo } from '@devvit/web/client';
import type { RedditPostData } from '../shared/types';
import type { VibeCheckError } from '../shared/types';
import {
  analyzeSentiment,
  getOverallVibe,
  getVibeEmoji,
  getSentimentEmoji,
  type SentimentLabel,
  type OverallVibe,
} from './sentiment';

// ─── Types ───────────────────────────────────────────────────────────

type AnalyzedPost = RedditPostData & {
  sentiment: SentimentLabel;
};

type SentimentStats = {
  positive: number;
  neutral: number;
  negative: number;
  total: number;
  vibe: OverallVibe;
};

type AppState =
  | { status: 'idle' }
  | { status: 'loading'; subreddit: string }
  | { status: 'error'; message: string }
  | {
      status: 'success';
      subreddit: string;
      posts: AnalyzedPost[];
      stats: SentimentStats;
    };

// ─── Helpers ─────────────────────────────────────────────────────────

function computeStats(posts: AnalyzedPost[]): SentimentStats {
  let positive = 0;
  let neutral = 0;
  let negative = 0;

  for (const post of posts) {
    if (post.sentiment === 'positive') positive++;
    else if (post.sentiment === 'negative') negative++;
    else neutral++;
  }

  return {
    positive,
    neutral,
    negative,
    total: posts.length,
    vibe: getOverallVibe(positive, neutral, negative),
  };
}

function sanitizeSubreddit(input: string): string {
  return input.trim().replace(/^r\//, '');
}

// ─── Components ──────────────────────────────────────────────────────

function SubredditInput({
  onSubmit,
  loading,
}: {
  onSubmit: (name: string) => void;
  loading: boolean;
}) {
  const [value, setValue] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = () => {
    const cleaned = sanitizeSubreddit(value);
    if (!cleaned) {
      setError('Please enter a subreddit name');
      return;
    }
    if (!/^[a-zA-Z0-9_]{1,21}$/.test(cleaned)) {
      setError('Invalid name — use only letters, numbers, and underscores');
      return;
    }
    setError('');
    onSubmit(cleaned);
  };

  return (
    <div className="input-section">
      <div className="input-wrapper">
        <span className="input-prefix">r/</span>
        <input
          id="subreddit-input"
          type="text"
          placeholder="programming"
          value={value}
          onChange={(e) => {
            setValue(e.target.value);
            if (error) setError('');
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter') handleSubmit();
          }}
          disabled={loading}
          className="subreddit-input"
          autoComplete="off"
          spellCheck={false}
        />
        <button
          id="check-vibe-btn"
          onClick={handleSubmit}
          disabled={loading}
          className="check-btn"
        >
          {loading ? (
            <span className="btn-loading">
              <span className="spinner" />
              Analyzing…
            </span>
          ) : (
            'Check Vibe'
          )}
        </button>
      </div>
      {error && <p className="input-error">{error}</p>}
    </div>
  );
}

function DonutChart({
  positive,
  neutral,
  negative,
  total,
}: {
  positive: number;
  neutral: number;
  negative: number;
  total: number;
}) {
  if (total === 0) return null;

  const size = 180;
  const strokeWidth = 28;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  const posPercent = positive / total;
  const neuPercent = neutral / total;
  const negPercent = negative / total;

  const posLength = posPercent * circumference;
  const neuLength = neuPercent * circumference;
  const negLength = negPercent * circumference;

  const posOffset = 0;
  const neuOffset = -(posLength);
  const negOffset = -(posLength + neuLength);

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      className="donut-chart"
    >
      {/* Background track */}
      <circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        fill="none"
        stroke="rgba(255,255,255,0.06)"
        strokeWidth={strokeWidth}
      />
      {/* Negative segment */}
      {negative > 0 && (
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--color-negative)"
          strokeWidth={strokeWidth}
          strokeDasharray={`${negLength} ${circumference - negLength}`}
          strokeDashoffset={negOffset}
          strokeLinecap="round"
          className="donut-segment"
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      )}
      {/* Neutral segment */}
      {neutral > 0 && (
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--color-neutral)"
          strokeWidth={strokeWidth}
          strokeDasharray={`${neuLength} ${circumference - neuLength}`}
          strokeDashoffset={neuOffset}
          strokeLinecap="round"
          className="donut-segment"
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      )}
      {/* Positive segment */}
      {positive > 0 && (
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--color-positive)"
          strokeWidth={strokeWidth}
          strokeDasharray={`${posLength} ${circumference - posLength}`}
          strokeDashoffset={posOffset}
          strokeLinecap="round"
          className="donut-segment"
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      )}
    </svg>
  );
}

function VibeHero({ stats }: { stats: SentimentStats }) {
  const emoji = getVibeEmoji(stats.vibe);

  return (
    <div className="vibe-hero">
      <div className="vibe-hero-chart">
        <DonutChart
          positive={stats.positive}
          neutral={stats.neutral}
          negative={stats.negative}
          total={stats.total}
        />
        <div className="vibe-hero-center">
          <span className="vibe-emoji">{emoji}</span>
        </div>
      </div>
      <div className="vibe-hero-info">
        <h2 className="vibe-label">{stats.vibe}</h2>
        <p className="vibe-subtext">
          Based on {stats.total} hot post{stats.total !== 1 ? 's' : ''}
        </p>
      </div>
    </div>
  );
}

function SentimentBreakdown({ stats }: { stats: SentimentStats }) {
  return (
    <div className="breakdown-row">
      <div className="breakdown-item">
        <span className="breakdown-dot breakdown-dot--positive" />
        <span className="breakdown-label">Positive</span>
        <span className="breakdown-count">{stats.positive}</span>
      </div>
      <div className="breakdown-item">
        <span className="breakdown-dot breakdown-dot--neutral" />
        <span className="breakdown-label">Neutral</span>
        <span className="breakdown-count">{stats.neutral}</span>
      </div>
      <div className="breakdown-item">
        <span className="breakdown-dot breakdown-dot--negative" />
        <span className="breakdown-label">Negative</span>
        <span className="breakdown-count">{stats.negative}</span>
      </div>
    </div>
  );
}

function PostList({ posts }: { posts: AnalyzedPost[] }) {
  return (
    <div className="post-list-section">
      <h3 className="post-list-title">Analyzed Posts</h3>
      <div className="post-list">
        {posts.map((post, i) => (
          <div key={i} className="post-row">
            <button
              className="post-title"
              onClick={() =>
                navigateTo(`https://reddit.com${post.permalink}`)
              }
              title="Open on Reddit"
            >
              {post.title}
            </button>
            <div className="post-meta">
              <span
                className={`sentiment-badge sentiment-badge--${post.sentiment}`}
              >
                {getSentimentEmoji(post.sentiment)}{' '}
                {post.sentiment}
              </span>
              <span className="post-score">▲ {post.score.toLocaleString()}</span>
              <span className="post-comments">
                💬 {post.numberOfComments.toLocaleString()}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function LoadingState({ subreddit }: { subreddit: string }) {
  return (
    <div className="loading-state">
      <div className="loading-spinner" />
      <p className="loading-text">
        Analyzing <strong>r/{subreddit}</strong>…
      </p>
      <p className="loading-subtext">Fetching hot posts & running sentiment analysis</p>
    </div>
  );
}

function ErrorState({ message }: { message: string }) {
  return (
    <div className="error-state">
      <span className="error-emoji">😕</span>
      <p className="error-text">{message}</p>
    </div>
  );
}

// ─── Main App ────────────────────────────────────────────────────────

export const App = () => {
  const [state, setState] = useState<AppState>({ status: 'idle' });

  const handleCheck = useCallback(async (subreddit: string) => {
    setState({ status: 'loading', subreddit });

    try {
      const res = await fetch(
        `/api/vibe?subreddit=${encodeURIComponent(subreddit)}`
      );
      const data = await res.json();

      if (!res.ok || 'error' in data) {
        const errorData = data as VibeCheckError;
        setState({ status: 'error', message: errorData.error });
        return;
      }

      const analyzed: AnalyzedPost[] = data.posts.map(
        (post: RedditPostData) => ({
          ...post,
          sentiment: analyzeSentiment(post.title),
        })
      );

      const stats = computeStats(analyzed);

      setState({
        status: 'success',
        subreddit: data.subredditName,
        posts: analyzed,
        stats,
      });
    } catch {
      setState({
        status: 'error',
        message: 'Network error. Please check your connection and try again.',
      });
    }
  }, []);

  return (
    <div className="app">
      <header className="app-header">
        <h1 className="app-title">
          <span className="app-title-emoji">🎭</span>
          The Subreddit Vibe Check
        </h1>
        <p className="app-subtitle">
          Sentiment analysis for Reddit's hot posts
        </p>
      </header>

      <SubredditInput
        onSubmit={handleCheck}
        loading={state.status === 'loading'}
      />

      {state.status === 'loading' && (
        <LoadingState subreddit={state.subreddit} />
      )}

      {state.status === 'error' && <ErrorState message={state.message} />}

      {state.status === 'success' && (
        <div className="results">
          <div className="results-header">
            <h2 className="results-subreddit">r/{state.subreddit}</h2>
          </div>
          <VibeHero stats={state.stats} />
          <SentimentBreakdown stats={state.stats} />
          <PostList posts={state.posts} />
        </div>
      )}

      {state.status === 'idle' && (
        <div className="idle-state">
          <p className="idle-text">
            Enter a subreddit above to check its vibe ✨
          </p>
        </div>
      )}
    </div>
  );
};

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
