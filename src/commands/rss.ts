import { XMLParser } from 'fast-xml-parser';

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

  console.log(xmlFeed);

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
