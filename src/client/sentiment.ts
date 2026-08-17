import Sentiment from 'sentiment';

export type SentimentLabel = 'positive' | 'neutral' | 'negative';

/**
 * Configurable threshold for sentiment classification.
 * Uses the `comparative` score (normalized per word).
 * Adjust after testing against actual Reddit titles.
 */
const SENTIMENT_THRESHOLD = 0.05;

const analyzer = new Sentiment();

export function analyzeSentiment(text: string): SentimentLabel {
  try {
    const result = analyzer.analyze(text);
    if (result.comparative > SENTIMENT_THRESHOLD) return 'positive';
    if (result.comparative < -SENTIMENT_THRESHOLD) return 'negative';
    return 'neutral';
  } catch {
    // If analysis fails for a single title, default to neutral
    return 'neutral';
  }
}

export type OverallVibe =
  | 'Mostly Positive'
  | 'Mostly Neutral'
  | 'Mostly Negative'
  | 'Mixed Vibes';

export function getOverallVibe(
  positive: number,
  neutral: number,
  negative: number
): OverallVibe {
  const total = positive + neutral + negative;
  if (total === 0) return 'Mixed Vibes';

  const posRatio = positive / total;
  const neuRatio = neutral / total;
  const negRatio = negative / total;

  if (posRatio >= neuRatio && posRatio >= negRatio) return 'Mostly Positive';
  if (negRatio >= posRatio && negRatio >= neuRatio) return 'Mostly Negative';
  if (neuRatio >= posRatio && neuRatio >= negRatio) return 'Mostly Neutral';
  return 'Mixed Vibes';
}

export function getVibeEmoji(vibe: OverallVibe): string {
  switch (vibe) {
    case 'Mostly Positive':
      return '😊';
    case 'Mostly Neutral':
      return '😐';
    case 'Mostly Negative':
      return '😞';
    case 'Mixed Vibes':
      return '🤔';
  }
}

export function getSentimentEmoji(label: SentimentLabel): string {
  switch (label) {
    case 'positive':
      return '😊';
    case 'neutral':
      return '😐';
    case 'negative':
      return '😞';
  }
}
