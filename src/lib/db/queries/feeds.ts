import { eq, sql } from 'drizzle-orm';
import { db } from '..';
import { feeds, users } from '../schema';

export async function addFeed(name: string, url: string, userId: string) {
  const [feed] = await db
    .insert(feeds)
    .values({ name, url, userId })
    .returning();
  return feed;
}

export async function getFeeds() {
  const feedsList = await db
    .select({
      name: feeds.name,
      url: feeds.url,
      username: users.name,
    })
    .from(feeds)
    .innerJoin(users, eq(feeds.userId, users.id));

  return feedsList;
}

export async function markFeedFetched(feedId: string) {
  const [feed] = await db
    .update(feeds)
    .set({ lastFetchedAt: new Date() })
    .where(eq(feeds.id, feedId))
    .returning();

  return feed;
}

export async function getNextFeedToFetch() {
  const [feed] = await db
    .select()
    .from(feeds)
    .orderBy(sql`${feeds.lastFetchedAt} DESC NULLS FIRST`)
    .limit(1);
  return feed;
}
