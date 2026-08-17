export type RedditPostData = {
  title: string;
  score: number;
  numberOfComments: number;
  permalink: string;
};

export type VibeCheckResponse = {
  subredditName: string;
  posts: RedditPostData[];
};

export type VibeCheckError = {
  error: string;
};
