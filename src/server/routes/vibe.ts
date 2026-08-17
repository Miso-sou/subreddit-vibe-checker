import { Hono } from 'hono';
import { reddit } from '@devvit/web/server';
import type { VibeCheckResponse, VibeCheckError } from '../../shared/types.js';

export const vibeRouter = new Hono();

vibeRouter.get('/', async (c) => {
  const raw = c.req.query('subreddit');

  if (!raw || raw.trim() === '') {
    return c.json<VibeCheckError>(
      { error: 'Please enter a subreddit name.' },
      400
    );
  }

  // Strip "r/" prefix if user included it
  const subredditName = raw.trim().replace(/^r\//, '');

  if (!/^[a-zA-Z0-9_]{1,21}$/.test(subredditName)) {
    return c.json<VibeCheckError>(
      { error: 'Invalid subreddit name. Use only letters, numbers, and underscores.' },
      400
    );
  }

  try {
    const listing = reddit.getHotPosts({
      subredditName,
      limit: 50,
      pageSize: 50,
    });

    const posts = await listing.all();

    if (posts.length === 0) {
      return c.json<VibeCheckError>(
        { error: `No hot posts found in r/${subredditName}. The subreddit may be empty or private.` },
        404
      );
    }

    const slimPosts = posts.map((post) => ({
      title: post.title,
      score: post.score,
      numberOfComments: post.numberOfComments,
      permalink: post.permalink,
    }));

    return c.json<VibeCheckResponse>({
      subredditName,
      posts: slimPosts,
    });
  } catch (error) {
    console.error(`Vibe check error for r/${subredditName}:`, error);

    const message =
      error instanceof Error && error.message.includes('404')
        ? `Couldn't find r/${subredditName}. Check the name and try again.`
        : `Something went wrong while fetching r/${subredditName}. Please try again.`;

    return c.json<VibeCheckError>({ error: message }, 400);
  }
});
