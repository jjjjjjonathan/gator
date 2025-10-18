import {
  createFeedFollow,
  deleteFeedFollow,
  getFeedFollowsForUser,
} from 'src/lib/db/queries/feed_follows';

import type { User } from './rss';

export async function handlerFollow(
  cmdName: string,
  user: User,
  ...args: string[]
) {
  if (args.length !== 1) {
    throw new Error(`usage: ${cmdName} <url>`);
  }

  const url = args[0];
  const data = await createFeedFollow(user.id, url);

  console.log(data.userName);
  console.log(data.feedName);
}

export async function handlerFollowing(
  _cmdName: string,
  user: User,
  ..._args: string[]
) {
  const data = await getFeedFollowsForUser(user.id);
  for (const feed of data) {
    console.log(feed.feedName);
  }
}

export async function handlerUnfollow(
  cmdName: string,
  user: User,
  ...args: string[]
) {
  if (args.length !== 1) {
    throw new Error(`usage: ${cmdName} <url>`);
  }

  const url = args[0];

  await deleteFeedFollow(user.id, url);
}
