import { getConfigUser } from 'src/config';
import {
  createFeedFollow,
  getFeedFollowsForUser,
} from 'src/lib/db/queries/feed_follows';
import { getUser } from 'src/lib/db/queries/users';
import type { User } from './rss';

export async function handlerFollow(
  cmdName: string,
  user: User,
  ...args: string[]
) {
  if (args.length !== 1) {
    throw new Error(`usage: ${cmdName} <url>`);
  }

  // const username = getConfigUser();
  // if (!username) {
  //   throw new Error('No user is logged in');
  // }

  // const user = await getUser(username);
  // if (!user.id) {
  //   throw new Error('User does not exist');
  // }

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
  // const username = getConfigUser();
  // if (!username) {
  //   throw new Error('No user is logged in');
  // }

  // const user = await getUser(username);
  // if (!user.id) {
  //   throw new Error('User does not exist');
  // }

  const data = await getFeedFollowsForUser(user.id);
  for (const feed of data) {
    console.log(feed.feedName);
  }
}
