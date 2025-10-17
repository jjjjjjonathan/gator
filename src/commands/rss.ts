import { XMLParser } from 'fast-xml-parser';
import { getConfigUser } from 'src/config';
import { getUser } from 'src/lib/db/queries/users';
import { feeds, users } from 'src/lib/db/schema';
import { addFeed, getFeeds } from 'src/lib/db/queries/feeds';
import { createFeedFollow } from 'src/lib/db/queries/feed_follows';

type RSSFeed = {
  channel: {
    title: string;
    link: string;
    description: string;
    item: RSSItem[];
  };
};

type RSSItem = {
  title: string;
  link: string;
  description: string;
  pubDate: string;
};

export async function handlerFetchFeed(cmdName: string, ..._args: string[]) {
  const feedURL = 'https://www.wagslane.dev/index.xml';
  const data = await fetchFeed(feedURL);

  console.log(data);
}

export async function handlerAddFeed(cmdName: string, ...args: string[]) {
  if (args.length < 2) {
    throw new Error(`usage: ${cmdName} <name>, <url>`);
  }

  const username = getConfigUser();

  if (!username) {
    throw new Error('No user is logged in');
  }

  const user = await getUser(username);

  if (!user.id) {
    throw new Error('User does not exist');
  }

  const [name, url] = args;
  const feed = await addFeed(name, url, user.id);
  await createFeedFollow(feed.userId, feed.url);
  printFeed(feed, user);
}

export async function handlerGetFeeds(_cmdName: string, ..._args: string[]) {
  const feeds = await getFeeds();
  for (const feed of feeds) {
    console.log(feed.name);
    console.log(feed.url);
    console.log(feed.username);
  }
}

async function fetchFeed(feedURL: string): Promise<RSSItem[]> {
  const res = await fetch(feedURL, {
    method: 'GET',
    headers: {
      'User-Agent': 'gator',
    },
  });
  const data = await res.text();

  const xmlParser = new XMLParser();
  const xmlFeed: { rss: RSSFeed } = xmlParser.parse(data);

  if (xmlFeed.rss.channel === undefined) {
    throw new Error('Not an XML feed');
  }

  if (!xmlFeed.rss.channel.title) {
    throw new Error('Missing title');
  }

  if (!xmlFeed.rss.channel.link) {
    throw new Error('Missing link');
  }

  if (!xmlFeed.rss.channel.description) {
    throw new Error('Missing description');
  }

  const feed: RSSFeed = {
    channel: {
      ...xmlFeed.rss.channel,
      item: [],
    },
  };

  if (!Array.isArray(xmlFeed.rss.channel.item)) {
    xmlFeed.rss.channel.item = [];
  }

  for (const item of xmlFeed.rss.channel.item) {
    if (item.title && item.description && item.link && item.pubDate) {
      feed.channel.item.push(item);
    }
  }

  return feed.channel.item;
}

export type Feed = typeof feeds.$inferSelect; // feeds is the table object in schema.ts
export type User = typeof users.$inferSelect;

function printFeed(feed: Feed, user: User) {
  console.log(feed);
  console.log(user);
}
