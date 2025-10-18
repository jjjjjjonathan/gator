import { db } from '..';
import { feedFollows, feeds, users } from '../schema';
import { eq, and } from 'drizzle-orm';

export async function createFeedFollow(userId: string, feedURL: string) {
  const [feed] = await db
    .select({ id: feeds.id })
    .from(feeds)
    .where(eq(feeds.url, feedURL));

  if (!feed.id) {
    throw new Error('Feed is not registered');
  }

  const [feedFollow] = await db
    .insert(feedFollows)
    .values({ userId, feedId: feed.id })
    .returning();

  const [info] = await db
    .select({
      feedName: feeds.name,
      userName: users.name,
    })
    .from(feedFollows)
    .innerJoin(feeds, eq(feedFollows.feedId, feeds.id))
    .innerJoin(users, eq(feedFollows.userId, users.id))
    .where(eq(feedFollows.id, feedFollow.id));

  return {
    ...feedFollow,
    ...info,
  };
}

export async function getFeedFollowsForUser(userId: string) {
  const data = await db
    .select({
      userName: users.name,
      feedName: feeds.name,
    })
    .from(feedFollows)
    .innerJoin(feeds, eq(feedFollows.feedId, feeds.id))
    .innerJoin(users, eq(feedFollows.userId, users.id))
    .where(eq(users.id, userId));

  return data;
}

export async function deleteFeedFollow(userId: string, feedURL: string) {
  const [feed] = await db
    .select({ id: feeds.id })
    .from(feeds)
    .where(eq(feeds.url, feedURL));
  if (!feed.id) {
    throw new Error('Feed is not registered');
  }

  await db
    .delete(feedFollows)
    .where(
      and(eq(feedFollows.userId, userId), eq(feedFollows.feedId, feed.id))
    );
}
